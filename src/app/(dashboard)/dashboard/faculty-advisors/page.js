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
    CheckCircle2,
    ExternalLink,
    GraduationCap,
    Pencil,
    Plus,
    RefreshCw,
    Trash2,
    X,
} from "lucide-react";
import { db } from "@/lib/firebase";

const inter = Inter({ subsets: ["latin"], display: "swap" });

const COLLECTION_NAME = "facultyAdvisors";
const DOC_ID = "main";

// Users can pick large camera photos; browser shrinks them before ImageKit upload
const MAX_RAW_FILE_SIZE_MB = 15;
const MAX_UPLOAD_SIZE_MB = 5;
const MAX_IMAGE_DIMENSION = 900;
const IMAGE_QUALITY = 0.82;

const inputClass = `${inter.className} w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 caret-[#0d4a85] [color-scheme:light] placeholder:font-normal placeholder:text-slate-400 transition-colors focus:border-[#0d4a85] focus:outline-none focus:ring-2 focus:ring-[#0d4a85]/20 disabled:cursor-not-allowed disabled:bg-slate-50`;
const textareaClass = `${inputClass} min-h-[88px] resize-y leading-relaxed`;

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

function generateAdvisorId() {
    if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
    ) {
        return crypto.randomUUID();
    }
    return `adv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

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
    if (/^https?:\/\//i.test(value)) return { url: value, error: "" };
    if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
        return {
            url: "",
            error: "Profile URL must start with http:// or https://.",
        };
    }
    return { url: `https://${value}`, error: "" };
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
    formData.append("folder", "/advisors");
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

async function revalidateAdvisorsCache() {
    try {
        const res = await fetch("/api/revalidate-advisors", { method: "POST" });
        return { ok: res.ok };
    } catch (err) {
        console.error("Failed to refresh advisors cache:", err);
        return { ok: false };
    }
}

export default function FacultyAdvisorsManagementPage() {
    const fileInputRef = useRef(null);
    const selectionTokenRef = useRef(0);

    const [advisors, setAdvisors] = useState([]);
    const [loading, setLoading] = useState(true);

    // Add advisor form state
    const [name, setName] = useState("");
    const [role, setRole] = useState("");
    const [designation, setDesignation] = useState("");
    const [department, setDepartment] = useState("");
    const [bio, setBio] = useState("");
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

    // Edit advisor modal state
    const editFileInputRef = useRef(null);
    const editSelectionTokenRef = useRef(0);
    const [editingTarget, setEditingTarget] = useState(null);
    const [editName, setEditName] = useState("");
    const [editRole, setEditRole] = useState("");
    const [editDesignation, setEditDesignation] = useState("");
    const [editDepartment, setEditDepartment] = useState("");
    const [editBio, setEditBio] = useState("");
    const [editProfile, setEditProfile] = useState("");
    const [editFile, setEditFile] = useState(null);
    const [editSizeInfo, setEditSizeInfo] = useState(null);
    const [editCompressing, setEditCompressing] = useState(false);
    const [editPreviewUrl, setEditPreviewUrl] = useState("");
    const [removeExistingPhoto, setRemoveExistingPhoto] = useState(false);
    const [editError, setEditError] = useState("");
    const [savingEdit, setSavingEdit] = useState(false);

    // Subscribe to all faculty advisors in real time (single unified document)
    useEffect(() => {
        const advisorsRef = doc(db, COLLECTION_NAME, DOC_ID);
        const unsubscribe = onSnapshot(
            advisorsRef,
            (snapshot) => {
                if (!snapshot.exists()) {
                    setAdvisors([]);
                    setLoading(false);
                    return;
                }
                const list = snapshot.data()?.advisors;
                setAdvisors(Array.isArray(list) ? list : []);
                setLoading(false);
            },
            (err) => {
                setMessage({
                    type: "error",
                    text: `Failed to load faculty advisors: ${err.code || err.message}`,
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
            const result = await revalidateAdvisorsCache();
            setMessage(
                result.ok
                    ? {
                        type: "success",
                        text: "Faculty Advisors cache refreshed successfully.",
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

    async function handleAddAdvisor(e) {
        e.preventDefault();
        setMessage({ type: "", text: "" });

        if (compressing || uploading || busyKey) return;

        const cleanName = name.trim();
        const cleanRole = role.trim();
        const cleanDesignation = designation.trim();
        const cleanDepartment = department.trim();
        const cleanBio = bio.trim();
        const { url: cleanProfile, error: urlError } = normalizeProfileUrl(profile);

        if (!cleanName || !cleanRole || !cleanDesignation || !cleanDepartment) {
            setMessage({
                type: "error",
                text: "Name, Role, Designation, and Department are required.",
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

            const advisorsRef = doc(db, COLLECTION_NAME, DOC_ID);
            const freshSnap = await getDoc(advisorsRef);

            const newAdvisor = {
                id: generateAdvisorId(),
                name: cleanName,
                role: cleanRole,
                designation: cleanDesignation,
                department: cleanDepartment,
                bio: cleanBio,
                profile: cleanProfile,
                photo: photoUrl,
                fileId: uploadedFileId,
            };

            if (!freshSnap.exists()) {
                await setDoc(advisorsRef, {
                    advisors: [newAdvisor],
                    updatedAt: serverTimestamp(),
                });
            } else {
                const existingList = Array.isArray(freshSnap.data()?.advisors)
                    ? freshSnap.data().advisors
                    : [];
                await updateDoc(advisorsRef, {
                    advisors: [...existingList, newAdvisor],
                    updatedAt: serverTimestamp(),
                });
            }

            const cacheResult = await revalidateAdvisorsCache();

            setName("");
            setRole("");
            setDesignation("");
            setDepartment("");
            setBio("");
            setProfile("");
            clearSelectedPhoto();

            const photoNote = uploadedSizeLabel ? ` (photo: ${uploadedSizeLabel})` : "";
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
                        : err.message || "Failed to add advisor.",
            });
        } finally {
            setUploading(false);
            setBusyKey(null);
        }
    }

    async function handleMoveAdvisor(advisor, fallbackIndex, direction) {
        if (busyKey || uploading || compressing || isDeleting) return;

        setBusyKey(`move-${advisor.id || fallbackIndex}`);
        setMessage({ type: "", text: "" });

        try {
            const advisorsRef = doc(db, COLLECTION_NAME, DOC_ID);
            const freshSnap = await getDoc(advisorsRef);
            if (!freshSnap.exists()) return;

            const freshList = Array.isArray(freshSnap.data()?.advisors)
                ? [...freshSnap.data().advisors]
                : [];

            const currentIndex = advisor.id
                ? freshList.findIndex((item) => item.id === advisor.id)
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

            await updateDoc(advisorsRef, {
                advisors: freshList,
                updatedAt: serverTimestamp(),
            });

            const cacheResult = await revalidateAdvisorsCache();
            if (!cacheResult.ok) {
                setMessage({
                    type: "error",
                    text: "Advisor order updated, but cache refresh failed. Click Refresh Cache.",
                });
            }
        } catch (err) {
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. You cannot reorder advisors."
                        : err.message || "Failed to reorder advisor.",
            });
        } finally {
            setBusyKey(null);
        }
    }

    function requestDeleteAdvisor(advisor, index) {
        if (isDeleting || busyKey || uploading) return;
        setMessage({ type: "", text: "" });
        setDeleteError("");
        setDeleteTarget({ advisor, index });
    }

    function closeDeleteModal() {
        if (isDeleting) return;
        setDeleteTarget(null);
        setDeleteError("");
    }

    async function handleConfirmDelete() {
        if (!deleteTarget || isDeleting) return;

        const { advisor, index } = deleteTarget;
        setDeleteError("");
        setIsDeleting(true);
        setBusyKey(`del-${advisor.id || index}`);

        try {
            const advisorsRef = doc(db, COLLECTION_NAME, DOC_ID);
            const freshSnap = await getDoc(advisorsRef);
            if (!freshSnap.exists()) {
                throw new Error("Advisor list no longer exists.");
            }

            const freshList = Array.isArray(freshSnap.data()?.advisors)
                ? freshSnap.data().advisors
                : [];

            const nextList = advisor.id
                ? freshList.filter((item) => item.id !== advisor.id)
                : freshList.filter((_, idx) => idx !== index);

            await updateDoc(advisorsRef, {
                advisors: nextList,
                updatedAt: serverTimestamp(),
            });

            const cacheResult = await revalidateAdvisorsCache();
            const cacheNote = cacheResult.ok
                ? ""
                : " However, cache refresh failed—please click Refresh Cache.";

            let cleanupWarning = false;
            if (advisor.fileId) {
                const imgResult = await deleteFromImageKit(advisor.fileId);
                cleanupWarning = !imgResult.ok;
            }

            setDeleteTarget(null);
            setMessage({
                type: "success",
                text: cleanupWarning
                    ? `Removed ${advisor.name}, but please delete their old photo manually in ImageKit.${cacheNote}`
                    : `Removed ${advisor.name}.${cacheNote}`,
            });
        } catch (err) {
            setDeleteError(
                err.code === "permission-denied"
                    ? "Permission denied. You cannot remove advisors."
                    : err.message || "Failed to remove advisor."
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

    function openEditModal(advisor, index) {
        setMessage({ type: "", text: "" });
        setEditError("");
        setEditingTarget({ advisor, index });
        setEditName(advisor.name || "");
        setEditRole(advisor.role || "");
        setEditDesignation(advisor.designation || "");
        setEditDepartment(advisor.department || "");
        setEditBio(advisor.bio || "");
        setEditProfile(advisor.profile || "");
        setRemoveExistingPhoto(false);
        clearEditSelectedPhoto();
    }

    function closeEditModal() {
        if (savingEdit) return;
        clearEditSelectedPhoto();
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
        const cleanRole = editRole.trim();
        const cleanDesignation = editDesignation.trim();
        const cleanDepartment = editDepartment.trim();
        const cleanBio = editBio.trim();
        const { url: cleanProfile, error: urlError } =
            normalizeProfileUrl(editProfile);

        if (!cleanName || !cleanRole || !cleanDesignation || !cleanDepartment) {
            setEditError("Name, Role, Designation, and Department are required.");
            return;
        }

        if (urlError) {
            setEditError(urlError);
            return;
        }

        const { advisor, index } = editingTarget;
        const previousFileId = advisor.fileId || "";
        const uploadedSizeLabel = editFile ? formatFileSize(editFile.size) : "";

        setEditError("");
        setSavingEdit(true);

        let newUploadedFileId = "";

        try {
            let nextPhoto = advisor.photo || "";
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

            const advisorsRef = doc(db, COLLECTION_NAME, DOC_ID);
            const freshSnap = await getDoc(advisorsRef);
            if (!freshSnap.exists()) {
                throw new Error("Advisor list no longer exists.");
            }

            const freshList = Array.isArray(freshSnap.data()?.advisors)
                ? [...freshSnap.data().advisors]
                : [];

            const matchIndex = advisor.id
                ? freshList.findIndex((item) => item.id === advisor.id)
                : index;
            if (matchIndex < 0 || matchIndex >= freshList.length) {
                throw new Error("This advisor no longer exists.");
            }

            freshList[matchIndex] = {
                ...freshList[matchIndex],
                id: advisor.id || generateAdvisorId(),
                name: cleanName,
                role: cleanRole,
                designation: cleanDesignation,
                department: cleanDepartment,
                bio: cleanBio,
                profile: cleanProfile,
                photo: nextPhoto,
                fileId: nextFileId,
            };

            await updateDoc(advisorsRef, {
                advisors: freshList,
                updatedAt: serverTimestamp(),
            });

            const shouldDeleteOld =
                Boolean(previousFileId) && (Boolean(editFile) || removeExistingPhoto);
            let cleanupWarning = false;

            if (shouldDeleteOld) {
                const imgResult = await deleteFromImageKit(previousFileId);
                cleanupWarning = !imgResult.ok;
            }

            const cacheResult = await revalidateAdvisorsCache();

            clearEditSelectedPhoto();
            setEditingTarget(null);

            const notes = [];
            if (!cacheResult.ok) notes.push("Please click Refresh Cache.");
            if (cleanupWarning) {
                notes.push(
                    "Old photo could not be removed automatically from ImageKit."
                );
            }

            const photoNote = uploadedSizeLabel ? ` (photo: ${uploadedSizeLabel})` : "";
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
                    ? "Permission denied. You cannot edit advisors."
                    : err.message || "Failed to update advisor."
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
                        Faculty Advisors Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Add, reorder, edit, or remove all Executive Mentors and Faculty
                        Advisors together in one unified list.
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
                        href="/faculty-advisors"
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

            {/* Add Faculty Advisor form */}
            <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <h2 className="text-base font-semibold text-[#0d4a85] sm:text-lg">
                    Add New Advisor / Executive Mentor
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                    Every advisor you add appears together below and on the public page in
                    the exact order shown.
                </p>

                <form onSubmit={handleAddAdvisor} className="mt-5">
                    <div className="grid gap-6 lg:grid-cols-[1fr_180px]">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="advisor-name"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Full Name *
                                </label>
                                <input
                                    id="advisor-name"
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    disabled={uploading}
                                    placeholder="e.g. Dr. Mentor Name"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="advisor-role"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Role Badge *
                                </label>
                                <input
                                    id="advisor-role"
                                    type="text"
                                    required
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    disabled={uploading}
                                    placeholder="e.g. Executive Mentor"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="advisor-designation"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Designation *
                                </label>
                                <input
                                    id="advisor-designation"
                                    type="text"
                                    required
                                    value={designation}
                                    onChange={(e) => setDesignation(e.target.value)}
                                    disabled={uploading}
                                    placeholder="e.g. Professor & Dean"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="advisor-department"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Department / Faculty *
                                </label>
                                <input
                                    id="advisor-department"
                                    type="text"
                                    required
                                    value={department}
                                    onChange={(e) => setDepartment(e.target.value)}
                                    disabled={uploading}
                                    placeholder="e.g. Faculty of Business Studies"
                                    className={inputClass}
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label
                                    htmlFor="advisor-bio"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Short Bio (optional — 2 to 3 short lines)
                                </label>
                                <textarea
                                    id="advisor-bio"
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    disabled={uploading}
                                    placeholder="Write two or three short lines about the mentor: experience, role in the club, and how they guide students."
                                    className={textareaClass}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="advisor-profile"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Profile URL (optional)
                                </label>
                                <input
                                    id="advisor-profile"
                                    type="text"
                                    value={profile}
                                    onChange={(e) => setProfile(e.target.value)}
                                    disabled={uploading}
                                    placeholder="https://example.com/profile"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="advisor-photo"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Photo (optional — auto-resized to {MAX_IMAGE_DIMENSION}px WebP)
                                </label>
                                <input
                                    id="advisor-photo"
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
                                        !role.trim() ||
                                        !designation.trim() ||
                                        !department.trim()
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
                                            : "Add Advisor"}
                                </button>
                            </div>
                        </div>

                        {/* Circular preview matching MentorCard */}
                        <div className="flex flex-col items-center justify-center rounded-xl border border-[#0d4a85]/15 bg-gradient-to-br from-[#0d4a85] to-[#072b4f] p-4 text-center">
                            <p className="mb-2.5 text-[11px] font-medium uppercase tracking-wider text-white/75">
                                Photo Preview
                            </p>
                            <div className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full bg-white/10 ring-2 ring-white/25">
                                {compressing ? (
                                    <span
                                        className="loading loading-spinner loading-md text-white"
                                        aria-hidden="true"
                                    />
                                ) : previewUrl ? (
                                    <img
                                        src={previewUrl}
                                        alt="Optimized photo preview"
                                        className="h-full w-full object-cover object-top"
                                    />
                                ) : (
                                    <span className="select-none text-5xl font-semibold text-white">
                                        {getInitial(name) || "M"}
                                    </span>
                                )}
                            </div>

                            {role.trim() && (
                                <span className="mt-3 inline-block max-w-full truncate rounded-full bg-amber-400 px-3 py-0.5 text-[11px] font-semibold text-[#072b4f]">
                                    {role.trim()}
                                </span>
                            )}

                            {sizeInfo && (
                                <p className="mt-2 text-center text-[11px] font-medium leading-tight text-emerald-300">
                                    {formatFileSize(sizeInfo.original)} →{" "}
                                    {formatFileSize(sizeInfo.final)}
                                    {savedPercent > 0 ? ` (-${savedPercent}%)` : ""}
                                </p>
                            )}

                            {(selectedFile || compressing) && (
                                <button
                                    type="button"
                                    onClick={clearSelectedPhoto}
                                    className="mt-2 cursor-pointer text-xs font-medium text-red-200 hover:underline"
                                >
                                    Clear photo
                                </button>
                            )}
                        </div>
                    </div>
                </form>
            </section>

            {/* Unified list of all advisors (no separate sections) */}
            <section className="mt-8">
                <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-slate-900">
                        All Faculty Advisors
                    </h2>
                    <span className="rounded-full border border-[#0d4a85]/20 bg-[#0d4a85]/10 px-3 py-1 text-xs font-semibold text-[#0d4a85]">
                        {advisors.length} {advisors.length === 1 ? "advisor" : "advisors"}
                    </span>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-slate-500">
                        <span
                            className="loading loading-spinner loading-md text-[#0d4a85]"
                            aria-hidden="true"
                        />
                        <p className="mt-3 text-sm font-medium">Loading advisors...</p>
                    </div>
                ) : advisors.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                        <GraduationCap
                            className="mx-auto h-10 w-10 text-slate-300"
                            aria-hidden="true"
                        />
                        <p className="mt-3 text-sm text-slate-500">
                            No faculty advisors added yet. Use the form above to add the first
                            mentor.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {advisors.map((advisor, index) => {
                            const safeProfile = isSafeHttpUrl(advisor.profile)
                                ? advisor.profile.trim()
                                : "";

                            return (
                                <article
                                    key={advisor.id || `${advisor.name}-${index}`}
                                    className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
                                >
                                    {/* Top ~200px circular photo header matching MentorCard */}
                                    <div className="relative flex h-[200px] w-full shrink-0 items-center justify-center bg-gradient-to-br from-[#0d4a85] to-[#072b4f] p-4">
                                        <div className="relative flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/10 ring-2 ring-white/25">
                                            {advisor.photo ? (
                                                <Image
                                                    src={advisor.photo}
                                                    alt={advisor.name || "Advisor"}
                                                    fill
                                                    sizes="144px"
                                                    className="object-cover object-top"
                                                />
                                            ) : (
                                                <span
                                                    aria-hidden="true"
                                                    className="flex h-full w-full select-none items-center justify-center text-6xl font-semibold text-white"
                                                >
                                                    {getInitial(advisor.name) || "M"}
                                                </span>
                                            )}
                                        </div>

                                        <span className="absolute left-2.5 top-2.5 rounded bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-[#0d4a85] shadow-sm">
                                            #{index + 1}
                                        </span>
                                    </div>

                                    {/* Info below photo + pinned bottom actions */}
                                    <div className="flex flex-1 flex-col p-4">
                                        <div className="flex flex-1 flex-col items-center pb-4 text-center">
                                            {advisor.role && (
                                                <span className="inline-block rounded-full bg-amber-400 px-3 py-0.5 text-[11px] font-semibold tracking-wide text-[#072b4f]">
                                                    {advisor.role}
                                                </span>
                                            )}

                                            <h3 className="mt-2.5 w-full break-words text-base font-bold text-slate-900">
                                                {advisor.name}
                                            </h3>

                                            <p className="mt-0.5 w-full break-words text-xs font-semibold text-[#0d4a85]">
                                                {advisor.designation}
                                            </p>

                                            <p className="mt-0.5 w-full break-words text-xs text-slate-500">
                                                {advisor.department}
                                            </p>

                                            {advisor.bio && (
                                                <p className="mt-2.5 line-clamp-3 w-full break-words text-xs leading-5 text-slate-600">
                                                    {advisor.bio}
                                                </p>
                                            )}

                                            {safeProfile && (
                                                <a
                                                    href={safeProfile}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="mt-3 inline-flex items-center gap-1 rounded-md border border-[#0d4a85]/25 px-2.5 py-1 text-[11px] font-semibold text-[#0d4a85] transition hover:bg-[#0d4a85] hover:text-white"
                                                >
                                                    View Profile
                                                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                                </a>
                                            )}
                                        </div>

                                        {/* Actions pinned to bottom */}
                                        <div className="mt-auto flex w-full items-center gap-1.5 border-t border-slate-100 pt-3">
                                            <button
                                                type="button"
                                                onClick={() => handleMoveAdvisor(advisor, index, -1)}
                                                disabled={index === 0 || isDisabled}
                                                aria-label="Move up"
                                                title="Move Up"
                                                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleMoveAdvisor(advisor, index, 1)}
                                                disabled={index === advisors.length - 1 || isDisabled}
                                                aria-label="Move down"
                                                title="Move Down"
                                                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => openEditModal(advisor, index)}
                                                disabled={isDisabled}
                                                className="ml-auto inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-slate-200 px-2.5 text-[11px] font-semibold text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <Pencil className="h-3 w-3" aria-hidden="true" />
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => requestDeleteAdvisor(advisor, index)}
                                                disabled={isDisabled}
                                                aria-label={`Delete ${advisor.name}`}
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
                    aria-labelledby="delete-advisor-title"
                    className="modal modal-open"
                >
                    <div className="modal-box max-w-md border border-slate-200 bg-white text-slate-900 shadow-xl">
                        <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600">
                                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h3
                                    id="delete-advisor-title"
                                    className="text-lg font-bold text-slate-900"
                                >
                                    Remove {deleteTarget.advisor.name || "advisor"}?
                                </h3>
                                <p className="mt-1.5 text-sm leading-6 text-slate-600">
                                    Are you sure you want to remove{" "}
                                    <span className="font-semibold text-slate-900">
                                        {deleteTarget.advisor.name || "this advisor"}
                                    </span>{" "}
                                    from Faculty Advisors? This action cannot be undone.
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

            {/* Edit Advisor Modal */}
            {editingTarget && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="edit-advisor-title"
                    className="modal modal-open"
                >
                    <div className="modal-box max-h-[90vh] w-full max-w-xl overflow-y-auto border border-slate-200 bg-white p-6 text-slate-900 shadow-xl">
                        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                            <div>
                                <h2
                                    id="edit-advisor-title"
                                    className="text-lg font-bold text-slate-900"
                                >
                                    Edit Faculty Advisor
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Update profile details, bio, link, or photo.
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
                            {/* Circular photo editor */}
                            <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#0d4a85] to-[#072b4f] ring-2 ring-[#0d4a85]/15">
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
                                    ) : !removeExistingPhoto && editingTarget.advisor.photo ? (
                                        <Image
                                            src={editingTarget.advisor.photo}
                                            alt={editingTarget.advisor.name || "Advisor"}
                                            fill
                                            sizes="96px"
                                            className="object-cover object-top"
                                        />
                                    ) : (
                                        <span className="select-none text-3xl font-semibold text-white">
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
                                    {(editingTarget.advisor.photo ||
                                        editFile ||
                                        editCompressing) &&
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
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="edit-advisor-name"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Full Name *
                                    </label>
                                    <input
                                        id="edit-advisor-name"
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
                                        htmlFor="edit-advisor-role"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Role Badge *
                                    </label>
                                    <input
                                        id="edit-advisor-role"
                                        type="text"
                                        required
                                        value={editRole}
                                        onChange={(e) => setEditRole(e.target.value)}
                                        disabled={savingEdit}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="edit-advisor-designation"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Designation *
                                    </label>
                                    <input
                                        id="edit-advisor-designation"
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
                                        htmlFor="edit-advisor-department"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Department / Faculty *
                                    </label>
                                    <input
                                        id="edit-advisor-department"
                                        type="text"
                                        required
                                        value={editDepartment}
                                        onChange={(e) => setEditDepartment(e.target.value)}
                                        disabled={savingEdit}
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="edit-advisor-bio"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Short Bio (optional)
                                </label>
                                <textarea
                                    id="edit-advisor-bio"
                                    value={editBio}
                                    onChange={(e) => setEditBio(e.target.value)}
                                    disabled={savingEdit}
                                    className={textareaClass}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="edit-advisor-profile"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Profile URL (optional)
                                </label>
                                <input
                                    id="edit-advisor-profile"
                                    type="text"
                                    value={editProfile}
                                    onChange={(e) => setEditProfile(e.target.value)}
                                    disabled={savingEdit}
                                    placeholder="https://example.com/profile"
                                    className={inputClass}
                                />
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
                                        !editRole.trim() ||
                                        !editDesignation.trim() ||
                                        !editDepartment.trim()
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
