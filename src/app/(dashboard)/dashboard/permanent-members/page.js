"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Inter } from "next/font/google";
import {
    doc,
    getDoc,
    onSnapshot,
    serverTimestamp,
    setDoc,
    updateDoc,
} from "firebase/firestore";
import {
    AlertCircle,
    AlertTriangle,
    ArrowDown,
    ArrowUp,
    Award,
    CheckCircle2,
    ExternalLink,
    Pencil,
    Plus,
    RefreshCw,
    Trash2,
    X,
} from "lucide-react";
import { db } from "@/lib/firebase";

const inter = Inter({ subsets: ["latin"], display: "swap" });

const COLLECTION_NAME = "permanentMembers";
const DOC_ID = "main";

// Users can pick large camera photos; browser shrinks them before ImageKit upload
const MAX_RAW_FILE_SIZE_MB = 15;
const MAX_UPLOAD_SIZE_MB = 5;
const MAX_IMAGE_DIMENSION = 900;
const IMAGE_QUALITY = 0.82;

const inputClass = `${inter.className} w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 caret-[#0d4a85] [color-scheme:light] placeholder:font-normal placeholder:text-slate-400 transition-colors focus:border-[#0d4a85] focus:outline-none focus:ring-2 focus:ring-[#0d4a85]/20 disabled:cursor-not-allowed disabled:bg-slate-50`;

function formatFileSize(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
    if (bytes < 1024 * 1024) {
        return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getSavedPercent(originalSize, finalSize) {
    if (!originalSize || finalSize >= originalSize) return 0;
    return Math.round(((originalSize - finalSize) / originalSize) * 100);
}

function replaceExtension(filename, newExt) {
    const base = String(filename || "photo")
        .replace(/\.[^/.]+$/, "")
        .trim();
    return `${base || "photo"}.${newExt}`;
}

function loadImageElement(file) {
    return new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new window.Image();
        img.onload = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(img);
        };
        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error("Could not read this image file."));
        };
        img.src = objectUrl;
    });
}

function canvasToBlob(canvas, type, quality) {
    return new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), type, quality);
    });
}

async function compressImageForUpload(
    file,
    { maxDimension = MAX_IMAGE_DIMENSION, quality = IMAGE_QUALITY } = {}
) {
    // Keep vector (SVG) and animated (GIF) files untouched
    if (file.type === "image/svg+xml" || file.type === "image/gif") {
        return file;
    }

    const img = await loadImageElement(file);
    const srcWidth = img.naturalWidth || img.width;
    const srcHeight = img.naturalHeight || img.height;

    if (!srcWidth || !srcHeight) {
        throw new Error("Invalid image dimensions.");
    }

    const scale = Math.min(1, maxDimension / Math.max(srcWidth, srcHeight));
    const targetWidth = Math.max(1, Math.round(srcWidth * scale));
    const targetHeight = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
        throw new Error("Your browser could not optimize this image.");
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    let blob = await canvasToBlob(canvas, "image/webp", quality);
    let outputType = "image/webp";
    let outputExt = "webp";

    if (!blob || blob.type !== "image/webp") {
        ctx.globalCompositeOperation = "destination-over";
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.globalCompositeOperation = "source-over";
        blob = await canvasToBlob(canvas, "image/jpeg", quality);
        outputType = "image/jpeg";
        outputExt = "jpg";
    }

    if (!blob) {
        throw new Error("Failed to compress image before upload.");
    }

    if (scale >= 1 && blob.size >= file.size) {
        return file;
    }

    return new File([blob], replaceExtension(file.name, outputExt), {
        type: outputType,
        lastModified: Date.now(),
    });
}

function generateMemberId() {
    if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
    ) {
        return crypto.randomUUID();
    }
    return `pm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Same initial logic as your PermanentMembers card
function getInitial(name = "") {
    const word = name
        .trim()
        .split(/\s+/)
        .find(
            (w) => w && !/^(dr|mr|ms|mrs|miss|prof|professor|engr)\.?$/i.test(w)
        );

    return word ? word[0].toUpperCase() : "";
}

function normalizeProfileUrl(raw) {
    const value = String(raw || "").trim();
    if (!value) return { url: "", error: "" };

    if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:\/\//i.test(value)) {
        return {
            url: "",
            error: "Profile URL must start with http:// or https://.",
        };
    }

    const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;

    try {
        const parsed = new URL(candidate);
        if (!parsed.hostname || !parsed.hostname.includes(".")) {
            return { url: "", error: "Please enter a valid profile URL." };
        }
        return { url: parsed.toString(), error: "" };
    } catch {
        return { url: "", error: "Please enter a valid profile URL." };
    }
}

function isSafeHttpUrl(url = "") {
    return /^https?:\/\//i.test(String(url).trim());
}

async function uploadPhotoToImageKit(file) {
    const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
    if (!publicKey) {
        throw new Error(
            "NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY is not set in your .env file."
        );
    }

    const authRes = await fetch("/api/imagekit-auth", { cache: "no-store" });
    if (!authRes.ok) {
        throw new Error("Failed to get ImageKit upload signature.");
    }
    const { token, expire, signature } = await authRes.json();

    const formData = new FormData();
    formData.append("file", file);
    formData.append("fileName", file.name);
    formData.append("publicKey", publicKey);
    formData.append("signature", signature);
    formData.append("expire", String(expire));
    formData.append("token", token);
    formData.append("folder", "/permanent-members");
    formData.append("useUniqueFileName", "true");

    const uploadRes = await fetch(
        "https://upload.imagekit.io/api/v1/files/upload",
        {
            method: "POST",
            body: formData,
        }
    );

    const uploadData = await uploadRes.json();
    if (!uploadRes.ok || !uploadData?.url) {
        throw new Error(uploadData?.message || "ImageKit upload failed.");
    }

    return {
        url: uploadData.url,
        fileId: uploadData.fileId || "",
    };
}

async function deleteFromImageKit(fileId) {
    if (!fileId) return { ok: true };
    try {
        const res = await fetch("/api/imagekit-delete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileId }),
        });
        return { ok: res.ok };
    } catch (err) {
        console.error("Failed to delete file from ImageKit:", err);
        return { ok: false };
    }
}

async function revalidatePermanentMembersCache() {
    try {
        const res = await fetch("/api/revalidate-permanent-members", {
            method: "POST",
        });
        return { ok: res.ok };
    } catch (err) {
        console.error("Failed to refresh permanent members cache:", err);
        return { ok: false };
    }
}

export default function PermanentMembersManagementPage() {
    const fileInputRef = useRef(null);
    const selectionTokenRef = useRef(0);

    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);

    // Add member form state
    const [name, setName] = useState("");
    const [designation, setDesignation] = useState("");
    const [ec, setEc] = useState("");
    const [profile, setProfile] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);
    const [sizeInfo, setSizeInfo] = useState(null);
    const [compressing, setCompressing] = useState(false);
    const [previewUrl, setPreviewUrl] = useState("");
    const [uploading, setUploading] = useState(false);

    const [busyKey, setBusyKey] = useState(null);
    const [refreshingCache, setRefreshingCache] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    // daisyUI delete confirmation modal state
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteError, setDeleteError] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    // Edit member modal state
    const editFileInputRef = useRef(null);
    const editSelectionTokenRef = useRef(0);
    const [editingTarget, setEditingTarget] = useState(null);
    const [editName, setEditName] = useState("");
    const [editDesignation, setEditDesignation] = useState("");
    const [editEc, setEditEc] = useState("");
    const [editProfile, setEditProfile] = useState("");
    const [editFile, setEditFile] = useState(null);
    const [editSizeInfo, setEditSizeInfo] = useState(null);
    const [editCompressing, setEditCompressing] = useState(false);
    const [editPreviewUrl, setEditPreviewUrl] = useState("");
    const [removeExistingPhoto, setRemoveExistingPhoto] = useState(false);
    const [editError, setEditError] = useState("");
    const [savingEdit, setSavingEdit] = useState(false);

    // Subscribe to all permanent members in real time (single unified document)
    useEffect(() => {
        const membersRef = doc(db, COLLECTION_NAME, DOC_ID);
        const unsubscribe = onSnapshot(
            membersRef,
            (snapshot) => {
                if (!snapshot.exists()) {
                    setMembers([]);
                    setLoading(false);
                    return;
                }
                const list = snapshot.data()?.members;
                setMembers(Array.isArray(list) ? list : []);
                setLoading(false);
            },
            (err) => {
                setMessage({
                    type: "error",
                    text: `Failed to load permanent members: ${err.code || err.message}`,
                });
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, []);

    // Create and clean up add form preview URL
    useEffect(() => {
        if (!selectedFile) {
            setPreviewUrl("");
            return;
        }
        const url = URL.createObjectURL(selectedFile);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [selectedFile]);

    // Create and clean up edit modal preview URL
    useEffect(() => {
        if (!editFile) {
            setEditPreviewUrl("");
            return;
        }
        const url = URL.createObjectURL(editFile);
        setEditPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [editFile]);

    // Close open modals on Escape and lock background scroll
    useEffect(() => {
        if (!editingTarget && !deleteTarget) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        function handleKeyDown(event) {
            if (event.key !== "Escape") return;

            if (deleteTarget && !isDeleting) {
                setDeleteTarget(null);
                setDeleteError("");
            } else if (editingTarget && !savingEdit) {
                editSelectionTokenRef.current += 1;
                setEditingTarget(null);
                setEditFile(null);
                setEditSizeInfo(null);
                setEditCompressing(false);
                setRemoveExistingPhoto(false);
                setEditError("");
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [editingTarget, savingEdit, deleteTarget, isDeleting]);

    async function handleRefreshCache() {
        if (refreshingCache) return;
        setRefreshingCache(true);
        setMessage({ type: "", text: "" });

        try {
            const result = await revalidatePermanentMembersCache();
            setMessage(
                result.ok
                    ? {
                        type: "success",
                        text: "Permanent Members cache refreshed successfully.",
                    }
                    : {
                        type: "error",
                        text: "Failed to refresh cache. Please try again.",
                    }
            );
        } finally {
            setRefreshingCache(false);
        }
    }

    function clearSelectedPhoto() {
        selectionTokenRef.current += 1;
        setSelectedFile(null);
        setSizeInfo(null);
        setCompressing(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }

    async function handleFileChange(e) {
        setMessage({ type: "", text: "" });
        const file = e.target.files?.[0];
        if (!file) {
            clearSelectedPhoto();
            return;
        }

        if (!file.type.startsWith("image/")) {
            setMessage({
                type: "error",
                text: "Please select a valid image file (JPG, PNG, WebP, or AVIF).",
            });
            clearSelectedPhoto();
            return;
        }

        if (file.size > MAX_RAW_FILE_SIZE_MB * 1024 * 1024) {
            setMessage({
                type: "error",
                text: `Original photo must be under ${MAX_RAW_FILE_SIZE_MB} MB.`,
            });
            clearSelectedPhoto();
            return;
        }

        const token = ++selectionTokenRef.current;
        setCompressing(true);
        setSelectedFile(null);
        setSizeInfo(null);

        try {
            const optimized = await compressImageForUpload(file);
            if (selectionTokenRef.current !== token) return;

            if (optimized.size > MAX_UPLOAD_SIZE_MB * 1024 * 1024) {
                setMessage({
                    type: "error",
                    text: `Compressed photo is still over ${MAX_UPLOAD_SIZE_MB} MB. Please choose a smaller image.`,
                });
                clearSelectedPhoto();
                return;
            }

            setSelectedFile(optimized);
            setSizeInfo({ original: file.size, final: optimized.size });
        } catch (err) {
            if (selectionTokenRef.current !== token) return;
            setMessage({
                type: "error",
                text: err.message || "Failed to optimize image.",
            });
            clearSelectedPhoto();
        } finally {
            if (selectionTokenRef.current === token) {
                setCompressing(false);
            }
        }
    }

    async function handleAddMember(e) {
        e.preventDefault();
        setMessage({ type: "", text: "" });

        if (compressing || uploading || busyKey) return;

        const cleanName = name.trim();
        const cleanDesignation = designation.trim();
        const cleanEc = ec.trim();
        const { url: cleanProfile, error: urlError } = normalizeProfileUrl(profile);

        if (!cleanName || !cleanDesignation || !cleanEc) {
            setMessage({
                type: "error",
                text: "Name, Designation, and EC batch are required.",
            });
            return;
        }

        if (urlError) {
            setMessage({ type: "error", text: urlError });
            return;
        }

        const uploadedSizeLabel = selectedFile
            ? formatFileSize(selectedFile.size)
            : "";
        setUploading(true);
        setBusyKey("add");

        let uploadedFileId = "";

        try {
            let photoUrl = "";
            if (selectedFile) {
                const uploaded = await uploadPhotoToImageKit(selectedFile);
                photoUrl = uploaded.url;
                uploadedFileId = uploaded.fileId;
            }

            const membersRef = doc(db, COLLECTION_NAME, DOC_ID);
            const freshSnap = await getDoc(membersRef);

            const newMember = {
                id: generateMemberId(),
                name: cleanName,
                designation: cleanDesignation,
                ec: cleanEc,
                profile: cleanProfile,
                photo: photoUrl,
                fileId: uploadedFileId,
            };

            if (!freshSnap.exists()) {
                await setDoc(membersRef, {
                    members: [newMember],
                    updatedAt: serverTimestamp(),
                });
            } else {
                const existingList = Array.isArray(freshSnap.data()?.members)
                    ? freshSnap.data().members
                    : [];
                await updateDoc(membersRef, {
                    members: [...existingList, newMember],
                    updatedAt: serverTimestamp(),
                });
            }

            const cacheResult = await revalidatePermanentMembersCache();

            setName("");
            setDesignation("");
            setEc("");
            setProfile("");
            clearSelectedPhoto();

            const photoNote = uploadedSizeLabel
                ? ` (photo: ${uploadedSizeLabel})`
                : "";
            setMessage({
                type: "success",
                text: cacheResult.ok
                    ? `Added ${cleanName}${photoNote} and refreshed cache.`
                    : `Added ${cleanName}${photoNote}, but cache refresh failed. Click Refresh Cache.`,
            });
        } catch (err) {
            if (uploadedFileId) {
                await deleteFromImageKit(uploadedFileId);
            }
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. Please sign in as an admin or editor."
                        : err.message || "Failed to add member.",
            });
        } finally {
            setUploading(false);
            setBusyKey(null);
        }
    }

    async function handleMoveMember(member, fallbackIndex, direction) {
        if (busyKey || uploading || compressing || isDeleting) return;

        setBusyKey(`move-${member.id || fallbackIndex}`);
        setMessage({ type: "", text: "" });

        try {
            const membersRef = doc(db, COLLECTION_NAME, DOC_ID);
            const freshSnap = await getDoc(membersRef);
            if (!freshSnap.exists()) return;

            const freshList = Array.isArray(freshSnap.data()?.members)
                ? [...freshSnap.data().members]
                : [];

            const currentIndex = member.id
                ? freshList.findIndex((item) => item.id === member.id)
                : fallbackIndex;
            const targetIndex = currentIndex + direction;

            if (
                currentIndex < 0 ||
                targetIndex < 0 ||
                targetIndex >= freshList.length
            ) {
                return;
            }

            [freshList[currentIndex], freshList[targetIndex]] = [
                freshList[targetIndex],
                freshList[currentIndex],
            ];

            await updateDoc(membersRef, {
                members: freshList,
                updatedAt: serverTimestamp(),
            });

            const cacheResult = await revalidatePermanentMembersCache();
            if (!cacheResult.ok) {
                setMessage({
                    type: "error",
                    text: "Member order updated, but cache refresh failed. Click Refresh Cache.",
                });
            }
        } catch (err) {
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. You cannot reorder permanent members."
                        : err.message || "Failed to reorder member.",
            });
        } finally {
            setBusyKey(null);
        }
    }

    function requestDeleteMember(member, index) {
        if (isDeleting || busyKey || uploading) return;
        setMessage({ type: "", text: "" });
        setDeleteError("");
        setDeleteTarget({ member, index });
    }

    function closeDeleteModal() {
        if (isDeleting) return;
        setDeleteTarget(null);
        setDeleteError("");
    }

    async function handleConfirmDelete() {
        if (!deleteTarget || isDeleting) return;

        const { member, index } = deleteTarget;
        setDeleteError("");
        setIsDeleting(true);
        setBusyKey(`del-${member.id || index}`);

        try {
            const membersRef = doc(db, COLLECTION_NAME, DOC_ID);
            const freshSnap = await getDoc(membersRef);
            if (!freshSnap.exists()) {
                throw new Error("Permanent members list no longer exists.");
            }

            const freshList = Array.isArray(freshSnap.data()?.members)
                ? freshSnap.data().members
                : [];

            const nextList = member.id
                ? freshList.filter((item) => item.id !== member.id)
                : freshList.filter((_, idx) => idx !== index);

            await updateDoc(membersRef, {
                members: nextList,
                updatedAt: serverTimestamp(),
            });

            const cacheResult = await revalidatePermanentMembersCache();
            const cacheNote = cacheResult.ok
                ? ""
                : " However, cache refresh failed—please click Refresh Cache.";

            let cleanupWarning = false;
            if (member.fileId) {
                const imgResult = await deleteFromImageKit(member.fileId);
                cleanupWarning = !imgResult.ok;
            }

            setDeleteTarget(null);
            setMessage({
                type: "success",
                text: cleanupWarning
                    ? `Removed ${member.name}, but please delete their old photo manually in ImageKit.${cacheNote}`
                    : `Removed ${member.name}.${cacheNote}`,
            });
        } catch (err) {
            setDeleteError(
                err.code === "permission-denied"
                    ? "Permission denied. You cannot remove permanent members."
                    : err.message || "Failed to remove member."
            );
        } finally {
            setIsDeleting(false);
            setBusyKey(null);
        }
    }

    function clearEditSelectedPhoto() {
        editSelectionTokenRef.current += 1;
        setEditFile(null);
        setEditSizeInfo(null);
        setEditCompressing(false);
        if (editFileInputRef.current) editFileInputRef.current.value = "";
    }

    function openEditModal(member, index) {
        setMessage({ type: "", text: "" });
        setEditError("");
        setEditingTarget({ member, index });
        setEditName(member.name || "");
        setEditDesignation(member.designation || "");
        setEditEc(member.ec || "");
        setEditProfile(member.profile || "");
        setRemoveExistingPhoto(false);
        clearEditSelectedPhoto();
    }

    function closeEditModal() {
        if (savingEdit) return;
        clearEditSelectedPhoto();
        setRemoveExistingPhoto(false);
        setEditingTarget(null);
        setEditError("");
    }

    async function handleEditFileChange(e) {
        setEditError("");
        const file = e.target.files?.[0];
        if (!file) {
            clearEditSelectedPhoto();
            return;
        }

        if (!file.type.startsWith("image/")) {
            setEditError(
                "Please select a valid image file (JPG, PNG, WebP, or AVIF)."
            );
            clearEditSelectedPhoto();
            return;
        }

        if (file.size > MAX_RAW_FILE_SIZE_MB * 1024 * 1024) {
            setEditError(`Original photo must be under ${MAX_RAW_FILE_SIZE_MB} MB.`);
            clearEditSelectedPhoto();
            return;
        }

        const token = ++editSelectionTokenRef.current;
        setEditCompressing(true);
        setEditFile(null);
        setEditSizeInfo(null);
        setRemoveExistingPhoto(false);

        try {
            const optimized = await compressImageForUpload(file);
            if (editSelectionTokenRef.current !== token) return;

            if (optimized.size > MAX_UPLOAD_SIZE_MB * 1024 * 1024) {
                setEditError(
                    `Compressed photo is still over ${MAX_UPLOAD_SIZE_MB} MB. Please choose a smaller image.`
                );
                clearEditSelectedPhoto();
                return;
            }

            setEditFile(optimized);
            setEditSizeInfo({ original: file.size, final: optimized.size });
        } catch (err) {
            if (editSelectionTokenRef.current !== token) return;
            setEditError(err.message || "Failed to optimize image.");
            clearEditSelectedPhoto();
        } finally {
            if (editSelectionTokenRef.current === token) {
                setEditCompressing(false);
            }
        }
    }

    async function handleSaveEdit(e) {
        e.preventDefault();
        if (!editingTarget || savingEdit || editCompressing) return;

        const cleanName = editName.trim();
        const cleanDesignation = editDesignation.trim();
        const cleanEc = editEc.trim();
        const { url: cleanProfile, error: urlError } =
            normalizeProfileUrl(editProfile);

        if (!cleanName || !cleanDesignation || !cleanEc) {
            setEditError("Name, Designation, and EC batch are required.");
            return;
        }

        if (urlError) {
            setEditError(urlError);
            return;
        }

        const { member, index } = editingTarget;
        const previousFileId = member.fileId || "";
        const uploadedSizeLabel = editFile ? formatFileSize(editFile.size) : "";

        setEditError("");
        setSavingEdit(true);

        let newUploadedFileId = "";

        try {
            let nextPhoto = member.photo || "";
            let nextFileId = previousFileId;

            if (editFile) {
                const uploaded = await uploadPhotoToImageKit(editFile);
                nextPhoto = uploaded.url;
                nextFileId = uploaded.fileId;
                newUploadedFileId = uploaded.fileId;
            } else if (removeExistingPhoto) {
                nextPhoto = "";
                nextFileId = "";
            }

            const membersRef = doc(db, COLLECTION_NAME, DOC_ID);
            const freshSnap = await getDoc(membersRef);
            if (!freshSnap.exists()) {
                throw new Error("Permanent members list no longer exists.");
            }

            const freshList = Array.isArray(freshSnap.data()?.members)
                ? [...freshSnap.data().members]
                : [];

            const matchIndex = member.id
                ? freshList.findIndex((item) => item.id === member.id)
                : index;
            if (matchIndex < 0 || matchIndex >= freshList.length) {
                throw new Error("This member no longer exists.");
            }

            freshList[matchIndex] = {
                ...freshList[matchIndex],
                id: member.id || generateMemberId(),
                name: cleanName,
                designation: cleanDesignation,
                ec: cleanEc,
                profile: cleanProfile,
                photo: nextPhoto,
                fileId: nextFileId,
            };

            await updateDoc(membersRef, {
                members: freshList,
                updatedAt: serverTimestamp(),
            });

            const shouldDeleteOld =
                Boolean(previousFileId) && (Boolean(editFile) || removeExistingPhoto);
            let cleanupWarning = false;

            if (shouldDeleteOld) {
                const imgResult = await deleteFromImageKit(previousFileId);
                cleanupWarning = !imgResult.ok;
            }

            const cacheResult = await revalidatePermanentMembersCache();

            clearEditSelectedPhoto();
            setRemoveExistingPhoto(false);
            setEditingTarget(null);

            const notes = [];
            if (!cacheResult.ok) notes.push("Please click Refresh Cache.");
            if (cleanupWarning) {
                notes.push(
                    "Old photo could not be removed automatically from ImageKit."
                );
            }

            const photoNote = uploadedSizeLabel
                ? ` (photo: ${uploadedSizeLabel})`
                : "";
            setMessage({
                type: "success",
                text: `Updated ${cleanName}${photoNote}.${notes.length ? ` ${notes.join(" ")}` : " Cache refreshed."}`,
            });
        } catch (err) {
            if (newUploadedFileId) {
                await deleteFromImageKit(newUploadedFileId);
            }
            setEditError(
                err.code === "permission-denied"
                    ? "Permission denied. You cannot edit permanent members."
                    : err.message || "Failed to update member."
            );
        } finally {
            setSavingEdit(false);
        }
    }

    const isDisabled = uploading || compressing || isDeleting || Boolean(busyKey);
    const savedPercent = sizeInfo
        ? getSavedPercent(sizeInfo.original, sizeInfo.final)
        : 0;
    const editSavedPercent = editSizeInfo
        ? getSavedPercent(editSizeInfo.original, editSizeInfo.final)
        : 0;

    return (
        <main className="container mx-auto px-4 py-10 sm:px-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-[#0d4a85] sm:text-3xl">
                        Permanent Members Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Add, reorder, edit, or remove former club leaders who continue to
                        stand with BUFT Business Club.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        onClick={handleRefreshCache}
                        disabled={refreshingCache}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <RefreshCw
                            className={`h-4 w-4 ${refreshingCache ? "animate-spin" : ""}`}
                            aria-hidden="true"
                        />
                        {refreshingCache ? "Refreshing..." : "Refresh Cache"}
                    </button>

                    <Link
                        href="/permanent-members"
                        className="rounded-lg border border-[#0d4a85] px-4 py-2 text-sm font-semibold text-[#0d4a85] transition hover:bg-[#0d4a85] hover:text-white"
                    >
                        View Page →
                    </Link>
                </div>
            </div>

            {/* Status message */}
            {message.text && (
                <div
                    role={message.type === "error" ? "alert" : "status"}
                    className={`mt-6 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${message.type === "error"
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700"
                        }`}
                >
                    {message.type === "error" ? (
                        <AlertCircle
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />
                    ) : (
                        <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />
                    )}
                    <p className="flex-1">{message.text}</p>
                    <button
                        type="button"
                        onClick={() => setMessage({ type: "", text: "" })}
                        aria-label="Dismiss message"
                        className="cursor-pointer rounded p-0.5 hover:bg-black/5"
                    >
                        <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>
            )}

            {/* Add Permanent Member form */}
            <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <h2 className="text-base font-semibold text-[#0d4a85] sm:text-lg">
                    Add New Permanent Member
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                    Members appear together below and on the public page in the exact
                    order shown.
                </p>

                <form onSubmit={handleAddMember} className="mt-5">
                    <div className="grid gap-6 lg:grid-cols-[1fr_200px]">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="pm-name"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Full Name *
                                </label>
                                <input
                                    id="pm-name"
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    disabled={uploading}
                                    placeholder="e.g. Member Name"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="pm-designation"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Designation *
                                </label>
                                <input
                                    id="pm-designation"
                                    type="text"
                                    required
                                    value={designation}
                                    onChange={(e) => setDesignation(e.target.value)}
                                    disabled={uploading}
                                    placeholder="e.g. Former President"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="pm-ec"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    EC Batch *
                                </label>
                                <input
                                    id="pm-ec"
                                    type="text"
                                    required
                                    value={ec}
                                    onChange={(e) => setEc(e.target.value)}
                                    disabled={uploading}
                                    placeholder="e.g. EC-01"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="pm-profile"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Profile URL (optional)
                                </label>
                                <input
                                    id="pm-profile"
                                    type="text"
                                    value={profile}
                                    onChange={(e) => setProfile(e.target.value)}
                                    disabled={uploading}
                                    placeholder="https://linkedin.com/in/username"
                                    className={inputClass}
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label
                                    htmlFor="pm-photo"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Photo (optional — portrait 4:5 recommended, auto-resized to{" "}
                                    {MAX_IMAGE_DIMENSION}px WebP)
                                </label>
                                <input
                                    id="pm-photo"
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    disabled={uploading}
                                    className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-[#0d4a85] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#093866]"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <button
                                    type="submit"
                                    disabled={
                                        isDisabled ||
                                        !name.trim() ||
                                        !designation.trim() ||
                                        !ec.trim()
                                    }
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0d4a85] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#093866] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {uploading || compressing ? (
                                        <span
                                            className="loading loading-spinner loading-xs"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Plus className="h-4 w-4" aria-hidden="true" />
                                    )}
                                    {compressing
                                        ? "Optimizing photo..."
                                        : uploading
                                            ? "Uploading & Saving..."
                                            : "Add Permanent Member"}
                                </button>
                            </div>
                        </div>

                        {/* Live portrait 4:5 card preview matching public MemberCard */}
                        <div className="flex flex-col items-center">
                            <div className="relative isolate aspect-[4/5] w-full max-w-[200px] overflow-hidden rounded-2xl bg-gradient-to-br from-[#0d4a85] to-[#08325c] text-white shadow-sm">
                                {compressing ? (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <span
                                            className="loading loading-spinner loading-md text-white"
                                            aria-hidden="true"
                                        />
                                    </div>
                                ) : previewUrl ? (
                                    <img
                                        src={previewUrl}
                                        alt="Optimized photo preview"
                                        className="h-full w-full object-cover object-top"
                                    />
                                ) : (
                                    <span
                                        aria-hidden="true"
                                        className="absolute inset-0 flex select-none items-center justify-center text-7xl font-semibold text-white/25"
                                    >
                                        {getInitial(name) || "M"}
                                    </span>
                                )}

                                <div
                                    aria-hidden="true"
                                    className="absolute inset-0 bg-gradient-to-t from-[#041a30]/90 via-[#041a30]/25 to-transparent"
                                />

                                {profile.trim() && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-sm text-white backdrop-blur"
                                    >
                                        ↗
                                    </span>
                                )}

                                <div className="absolute inset-x-0 bottom-0 p-3.5">
                                    <p className="truncate text-xs font-semibold tracking-tight">
                                        {name.trim() || "Member Name"}
                                    </p>
                                    <p className="mt-0.5 truncate text-[11px] font-medium text-sky-200">
                                        {designation.trim() || "Former President"}
                                    </p>
                                    <p className="truncate text-[11px] text-white/75">
                                        {ec.trim() || "EC-00"}
                                    </p>
                                </div>
                            </div>

                            {sizeInfo && (
                                <p className="mt-2 text-center text-[11px] font-medium text-emerald-700">
                                    {formatFileSize(sizeInfo.original)} →{" "}
                                    {formatFileSize(sizeInfo.final)}
                                    {savedPercent > 0 ? ` (-${savedPercent}%)` : ""}
                                </p>
                            )}

                            {(selectedFile || compressing) && (
                                <button
                                    type="button"
                                    onClick={clearSelectedPhoto}
                                    className="mt-1.5 cursor-pointer text-xs font-medium text-red-600 hover:underline"
                                >
                                    Clear photo
                                </button>
                            )}
                        </div>
                    </div>
                </form>
            </section>

            {/* Unified list of all permanent members (~200px photo cards, 4-5 per row on PC) */}
            <section className="mt-8">
                <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-slate-900">
                        All Permanent Members
                    </h2>
                    <span className="rounded-full border border-[#0d4a85]/20 bg-[#0d4a85]/10 px-3 py-1 text-xs font-semibold text-[#0d4a85]">
                        {members.length} {members.length === 1 ? "member" : "members"}
                    </span>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-slate-500">
                        <span
                            className="loading loading-spinner loading-md text-[#0d4a85]"
                            aria-hidden="true"
                        />
                        <p className="mt-3 text-sm font-medium">
                            Loading permanent members...
                        </p>
                    </div>
                ) : members.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                        <Award
                            className="mx-auto h-10 w-10 text-slate-300"
                            aria-hidden="true"
                        />
                        <p className="mt-3 text-sm text-slate-500">
                            No permanent members added yet. Use the form above to add the
                            first member.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
                        {members.map((member, index) => {
                            const safeProfile = isSafeHttpUrl(member.profile)
                                ? member.profile.trim()
                                : "";

                            return (
                                <article
                                    key={member.id || `${member.name}-${index}`}
                                    className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
                                >
                                    {/* Top photo (~200px height) */}
                                    <div className="relative h-[200px] w-full shrink-0 overflow-hidden bg-gradient-to-br from-[#0d4a85] to-[#08325c]">
                                        {member.photo ? (
                                            <Image
                                                src={member.photo}
                                                alt={member.name || "Permanent Member"}
                                                fill
                                                sizes="(min-width: 1536px) 220px, (min-width: 1024px) 240px, (min-width: 640px) 50vw, 100vw"
                                                className="object-cover object-top"
                                            />
                                        ) : (
                                            <span
                                                aria-hidden="true"
                                                className="absolute inset-0 grid select-none place-items-center text-5xl font-semibold text-white/30"
                                            >
                                                {getInitial(member.name) || "M"}
                                            </span>
                                        )}

                                        <span className="absolute left-2 top-2 rounded bg-[#0d4a85]/90 px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm">
                                            #{index + 1}
                                        </span>

                                        {member.ec && (
                                            <span className="absolute right-2 top-2 rounded bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-[#0d4a85] shadow-sm">
                                                {member.ec}
                                            </span>
                                        )}
                                    </div>

                                    {/* Member info below photo */}
                                    <div className="flex flex-1 flex-col p-3">
                                        <div className="min-w-0 flex-1">
                                            <h3 className="break-words text-sm font-semibold leading-snug text-slate-900">
                                                {member.name}
                                            </h3>
                                            <p className="mt-0.5 break-words text-xs font-medium text-[#0d4a85]">
                                                {member.designation}
                                            </p>

                                            {safeProfile && (
                                                <div className="mt-2">
                                                    <a
                                                        href={safeProfile}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600 transition hover:border-[#0d4a85] hover:text-[#0d4a85]"
                                                    >
                                                        View Profile
                                                        <ExternalLink
                                                            className="h-3 w-3"
                                                            aria-hidden="true"
                                                        />
                                                    </a>
                                                </div>
                                            )}
                                        </div>

                                        {/* Action buttons */}
                                        <div className="mt-3 flex items-center gap-1 border-t border-slate-100 pt-2.5">
                                            <button
                                                type="button"
                                                onClick={() => handleMoveMember(member, index, -1)}
                                                disabled={index === 0 || isDisabled}
                                                aria-label="Move up"
                                                title="Move Up"
                                                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleMoveMember(member, index, 1)}
                                                disabled={index === members.length - 1 || isDisabled}
                                                aria-label="Move down"
                                                title="Move Down"
                                                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => openEditModal(member, index)}
                                                disabled={isDisabled}
                                                className="ml-auto inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-slate-200 px-2 text-[11px] font-semibold text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <Pencil className="h-3 w-3" aria-hidden="true" />
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => requestDeleteMember(member, index)}
                                                disabled={isDisabled}
                                                aria-label={`Delete ${member.name}`}
                                                title="Delete"
                                                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-red-200 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* daisyUI Delete Confirmation Modal */}
            {deleteTarget && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-pm-title"
                    className="modal modal-open"
                >
                    <div className="modal-box max-w-md border border-slate-200 bg-white text-slate-900 shadow-xl">
                        <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600">
                                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h3
                                    id="delete-pm-title"
                                    className="text-lg font-bold text-slate-900"
                                >
                                    Remove {deleteTarget.member.name || "member"}?
                                </h3>
                                <p className="mt-1.5 text-sm leading-6 text-slate-600">
                                    Are you sure you want to remove{" "}
                                    <span className="font-semibold text-slate-900">
                                        {deleteTarget.member.name || "this member"}
                                    </span>{" "}
                                    from Permanent Members? This action cannot be undone.
                                </p>
                            </div>
                        </div>

                        {deleteError && (
                            <div
                                role="alert"
                                className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                            >
                                <AlertCircle
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                    aria-hidden="true"
                                />
                                <p>{deleteError}</p>
                            </div>
                        )}

                        <div className="modal-action">
                            <button
                                type="button"
                                onClick={closeDeleteModal}
                                disabled={isDeleting}
                                className="btn btn-sm border border-slate-300 bg-white font-semibold text-slate-700 shadow-none hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                disabled={isDeleting}
                                className="btn btn-sm border-0 bg-red-600 font-semibold text-white shadow-none hover:bg-red-700 disabled:opacity-60"
                            >
                                {isDeleting && (
                                    <span
                                        className="loading loading-spinner loading-xs"
                                        aria-hidden="true"
                                    />
                                )}
                                {isDeleting ? "Deleting..." : "Yes, Delete"}
                            </button>
                        </div>
                    </div>

                    <button
                        type="button"
                        aria-label="Close delete confirmation"
                        onClick={closeDeleteModal}
                        disabled={isDeleting}
                        className="modal-backdrop cursor-default bg-slate-900/45"
                    />
                </div>
            )}

            {/* Edit Permanent Member Modal */}
            {editingTarget && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="edit-pm-title"
                    className="modal modal-open"
                >
                    <div className="modal-box max-h-[90vh] w-full max-w-xl overflow-y-auto border border-slate-200 bg-white p-6 text-slate-900 shadow-xl">
                        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                            <div>
                                <h2
                                    id="edit-pm-title"
                                    className="text-lg font-bold text-slate-900"
                                >
                                    Edit Permanent Member
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Update name, designation, EC batch, profile link, or photo.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeEditModal}
                                disabled={savingEdit}
                                aria-label="Close"
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>

                        {editError && (
                            <div
                                role="alert"
                                className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                <AlertCircle
                                    className="mt-0.5 h-4 w-4 shrink-0"
                                    aria-hidden="true"
                                />
                                <p>{editError}</p>
                            </div>
                        )}

                        <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
                            {/* Portrait photo editor */}
                            <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                                <div className="relative flex aspect-[4/5] w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#0d4a85] to-[#08325c] ring-1 ring-[#0d4a85]/15">
                                    {editCompressing ? (
                                        <span
                                            className="loading loading-spinner loading-sm text-white"
                                            aria-hidden="true"
                                        />
                                    ) : editPreviewUrl ? (
                                        <img
                                            src={editPreviewUrl}
                                            alt="Optimized photo preview"
                                            className="h-full w-full object-cover object-top"
                                        />
                                    ) : !removeExistingPhoto && editingTarget.member.photo ? (
                                        <Image
                                            src={editingTarget.member.photo}
                                            alt={editingTarget.member.name || "Permanent Member"}
                                            fill
                                            sizes="80px"
                                            className="object-cover object-top"
                                        />
                                    ) : (
                                        <span className="select-none text-3xl font-semibold text-white/35">
                                            {getInitial(editName) || "M"}
                                        </span>
                                    )}
                                </div>

                                <div className="min-w-0 flex-1 space-y-2">
                                    <input
                                        ref={editFileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleEditFileChange}
                                        disabled={savingEdit}
                                        className="block w-full text-xs text-slate-600 file:mr-2 file:rounded-md file:border-0 file:bg-[#0d4a85] file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-white hover:file:bg-[#093866]"
                                    />
                                    {editCompressing && (
                                        <p className="text-[11px] font-medium text-slate-500">
                                            Optimizing photo before upload...
                                        </p>
                                    )}
                                    {editSizeInfo && (
                                        <p className="text-[11px] font-medium text-emerald-700">
                                            {formatFileSize(editSizeInfo.original)} →{" "}
                                            {formatFileSize(editSizeInfo.final)}
                                            {editSavedPercent > 0 ? ` (-${editSavedPercent}%)` : ""}
                                        </p>
                                    )}
                                    {(editingTarget.member.photo || editFile || editCompressing) &&
                                        !removeExistingPhoto && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    clearEditSelectedPhoto();
                                                    setRemoveExistingPhoto(true);
                                                }}
                                                disabled={savingEdit}
                                                className="cursor-pointer text-xs font-medium text-red-600 hover:underline"
                                            >
                                                Remove photo
                                            </button>
                                        )}
                                    {removeExistingPhoto &&
                                        editingTarget.member.photo &&
                                        !editFile && (
                                            <button
                                                type="button"
                                                onClick={() => setRemoveExistingPhoto(false)}
                                                disabled={savingEdit}
                                                className="cursor-pointer text-xs font-medium text-[#0d4a85] hover:underline"
                                            >
                                                Keep current photo
                                            </button>
                                        )}
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="edit-pm-name"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Full Name *
                                    </label>
                                    <input
                                        id="edit-pm-name"
                                        type="text"
                                        required
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        disabled={savingEdit}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="edit-pm-designation"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Designation *
                                    </label>
                                    <input
                                        id="edit-pm-designation"
                                        type="text"
                                        required
                                        value={editDesignation}
                                        onChange={(e) => setEditDesignation(e.target.value)}
                                        disabled={savingEdit}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="edit-pm-ec"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        EC Batch *
                                    </label>
                                    <input
                                        id="edit-pm-ec"
                                        type="text"
                                        required
                                        value={editEc}
                                        onChange={(e) => setEditEc(e.target.value)}
                                        disabled={savingEdit}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="edit-pm-profile"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Profile URL (optional)
                                    </label>
                                    <input
                                        id="edit-pm-profile"
                                        type="text"
                                        value={editProfile}
                                        onChange={(e) => setEditProfile(e.target.value)}
                                        disabled={savingEdit}
                                        placeholder="https://linkedin.com/in/username"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div className="modal-action border-t border-slate-200 pt-4">
                                <button
                                    type="button"
                                    onClick={closeEditModal}
                                    disabled={savingEdit}
                                    className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={
                                        savingEdit ||
                                        editCompressing ||
                                        !editName.trim() ||
                                        !editDesignation.trim() ||
                                        !editEc.trim()
                                    }
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0d4a85] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#093866] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {(savingEdit || editCompressing) && (
                                        <span
                                            className="loading loading-spinner loading-xs"
                                            aria-hidden="true"
                                        />
                                    )}
                                    {editCompressing
                                        ? "Optimizing..."
                                        : savingEdit
                                            ? "Saving..."
                                            : "Save changes"}
                                </button>
                            </div>
                        </form>
                    </div>

                    <button
                        type="button"
                        aria-label="Close edit dialog"
                        onClick={closeEditModal}
                        disabled={savingEdit}
                        className="modal-backdrop cursor-default bg-slate-900/45"
                    />
                </div>
            )}
        </main>
    );
}
