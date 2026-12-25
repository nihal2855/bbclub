"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Inter } from "next/font/google";
import {
    deleteDoc,
    doc,
    getDoc,
    onSnapshot,
    serverTimestamp,
    updateDoc,
} from "firebase/firestore";
import {
    AlertCircle,
    AlertTriangle,
    ArrowDown,
    ArrowLeft,
    ArrowUp,
    Briefcase,
    CheckCircle2,
    Mail,
    Pencil,
    Plus,
    RefreshCw,
    Trash2,
    X,
} from "lucide-react";
import { db } from "@/lib/firebase";

const inter = Inter({ subsets: ["latin"], display: "swap" });

// Users can pick large camera photos; browser shrinks them before ImageKit upload
const MAX_RAW_FILE_SIZE_MB = 15;
const MAX_UPLOAD_SIZE_MB = 5;
const MAX_IMAGE_DIMENSION = 900;
const IMAGE_QUALITY = 0.82;

const GROUP_CONFIG = [
    {
        key: "board",
        label: "Executive Board members",
        description:
            "President, Vice President, General Secretary, Treasurer, and core leaders.",
        rolePlaceholder: "e.g. President",
    },
    {
        key: "executive",
        label: "Executive members",
        description:
            "Directors and executive members managing departments and activities.",
        rolePlaceholder: "e.g. Director of Events",
    },
    {
        key: "sub",
        label: "Sub-Executive",
        description:
            "Assistant directors and sub-executive members supporting operations.",
        rolePlaceholder: "e.g. Assistant Director, PR",
    },
];

const inputClass = `${inter.className} w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 caret-[#0d4a85] [color-scheme:light] placeholder:font-normal placeholder:text-slate-400 transition-colors focus:border-[#0d4a85] focus:outline-none focus:ring-2 focus:ring-[#0d4a85]/20 disabled:cursor-not-allowed disabled:bg-slate-50`;

function safeDecodeParam(value) {
    if (!value) return "";
    try {
        return decodeURIComponent(value);
    } catch {
        return String(value);
    }
}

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

    // Encode as WebP first (small size + keeps transparency)
    let blob = await canvasToBlob(canvas, "image/webp", quality);
    let outputType = "image/webp";
    let outputExt = "webp";

    // Fallback to JPEG if browser cannot encode WebP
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

    // Avoid inflating a tiny image that was not resized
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
    return `m-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeLinkedInUrl(raw) {
    const value = String(raw || "").trim();
    if (!value) return "";
    if (/^https?:\/\//i.test(value)) return value;
    return `https://${value}`;
}

function getInitials(name) {
    return (name || "M")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase();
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
    formData.append("folder", "/committee");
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

async function revalidateCommitteeCache() {
    try {
        const res = await fetch("/api/revalidate-committee", { method: "POST" });
        return { ok: res.ok };
    } catch (err) {
        console.error("Failed to refresh committee cache:", err);
        return { ok: false };
    }
}

function MemberGroupAccordion({
    committee,
    group,
    isOpen,
    onToggle,
    onEnsureOpen,
    onMessage,
    onEditMember,
    onRequestDeleteMember,
    busyKey,
    setBusyKey,
}) {
    const fileInputRef = useRef(null);
    const selectionTokenRef = useRef(0);

    const [name, setName] = useState("");
    const [role, setRole] = useState("");
    const [linkedin, setLinkedin] = useState("");
    const [email, setEmail] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);
    const [sizeInfo, setSizeInfo] = useState(null);
    const [compressing, setCompressing] = useState(false);
    const [previewUrl, setPreviewUrl] = useState("");
    const [uploading, setUploading] = useState(false);

    const members = Array.isArray(committee?.[group.key])
        ? committee[group.key]
        : [];

    useEffect(() => {
        if (!selectedFile) {
            setPreviewUrl("");
            return;
        }
        const url = URL.createObjectURL(selectedFile);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [selectedFile]);

    function clearSelectedPhoto() {
        selectionTokenRef.current += 1;
        setSelectedFile(null);
        setSizeInfo(null);
        setCompressing(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }

    async function handleFileChange(e) {
        onMessage({ type: "", text: "" });
        const file = e.target.files?.[0];
        if (!file) {
            clearSelectedPhoto();
            return;
        }

        if (!file.type.startsWith("image/")) {
            onMessage({
                type: "error",
                text: "Please select a valid image file (JPG, PNG, WebP, or AVIF).",
            });
            clearSelectedPhoto();
            return;
        }

        if (file.size > MAX_RAW_FILE_SIZE_MB * 1024 * 1024) {
            onMessage({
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
                onMessage({
                    type: "error",
                    text: `Compressed photo is still over ${MAX_UPLOAD_SIZE_MB} MB. Please choose a smaller image.`,
                });
                clearSelectedPhoto();
                return;
            }

            setSelectedFile(optimized);
            setSizeInfo({
                original: file.size,
                final: optimized.size,
            });
        } catch (err) {
            if (selectionTokenRef.current !== token) return;
            onMessage({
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
        onMessage({ type: "", text: "" });

        if (compressing) return;

        const cleanName = name.trim();
        const cleanRole = role.trim();
        const cleanLinkedin = normalizeLinkedInUrl(linkedin);
        const cleanEmail = email.trim();

        if (!cleanName || !cleanRole) {
            onMessage({
                type: "error",
                text: "Member name and role are required.",
            });
            return;
        }

        const targetCommitteeId = committee.id;
        const uploadedSizeLabel = selectedFile
            ? formatFileSize(selectedFile.size)
            : "";
        setUploading(true);
        setBusyKey(`${group.key}-add`);
        onEnsureOpen(group.key);

        let uploadedFileId = "";

        try {
            let imageUrl = "";
            if (selectedFile) {
                const uploaded = await uploadPhotoToImageKit(selectedFile);
                imageUrl = uploaded.url;
                uploadedFileId = uploaded.fileId;
            }

            const committeeRef = doc(db, "committees", targetCommitteeId);
            const freshSnap = await getDoc(committeeRef);
            if (!freshSnap.exists()) {
                throw new Error("This committee no longer exists.");
            }

            const existingList = Array.isArray(freshSnap.data()?.[group.key])
                ? freshSnap.data()[group.key]
                : [];

            const newMember = {
                id: generateMemberId(),
                name: cleanName,
                role: cleanRole,
                image: imageUrl,
                fileId: uploadedFileId,
                linkedin: cleanLinkedin,
                email: cleanEmail,
            };

            await updateDoc(committeeRef, {
                [group.key]: [...existingList, newMember],
                updatedAt: serverTimestamp(),
            });

            const cacheResult = await revalidateCommitteeCache();

            setName("");
            setRole("");
            setLinkedin("");
            setEmail("");
            clearSelectedPhoto();

            // Keep the accordion where this member was uploaded open
            onEnsureOpen(group.key);

            const photoNote = uploadedSizeLabel ? ` (photo: ${uploadedSizeLabel})` : "";
            onMessage({
                type: "success",
                text: cacheResult.ok
                    ? `Added ${cleanName}${photoNote} to ${group.label} and refreshed cache.`
                    : `Added ${cleanName}${photoNote} to ${group.label}, but cache refresh failed. Click Refresh Cache.`,
            });
        } catch (err) {
            if (uploadedFileId) {
                await deleteFromImageKit(uploadedFileId);
            }
            onMessage({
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

    async function handleMoveMember(index, direction) {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= members.length) return;

        const targetCommitteeId = committee.id;
        setBusyKey(`${group.key}-move-${index}`);
        onMessage({ type: "", text: "" });
        onEnsureOpen(group.key);

        try {
            const committeeRef = doc(db, "committees", targetCommitteeId);
            const freshSnap = await getDoc(committeeRef);
            if (!freshSnap.exists()) {
                throw new Error("This committee no longer exists.");
            }

            const freshList = Array.isArray(freshSnap.data()?.[group.key])
                ? [...freshSnap.data()[group.key]]
                : [];
            if (targetIndex >= freshList.length) return;

            [freshList[index], freshList[targetIndex]] = [
                freshList[targetIndex],
                freshList[index],
            ];

            await updateDoc(committeeRef, {
                [group.key]: freshList,
                updatedAt: serverTimestamp(),
            });

            const cacheResult = await revalidateCommitteeCache();
            if (!cacheResult.ok) {
                onMessage({
                    type: "error",
                    text: "Member order updated, but cache refresh failed. Click Refresh Cache.",
                });
            }
        } catch (err) {
            onMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. You cannot reorder members."
                        : err.message || "Failed to reorder member.",
            });
        } finally {
            setBusyKey(null);
        }
    }

    const isDisabled = uploading || compressing || Boolean(busyKey);
    const savedPercent = sizeInfo
        ? getSavedPercent(sizeInfo.original, sizeInfo.final)
        : 0;

    return (
        <div
            className={`collapse collapse-arrow rounded-2xl border border-slate-200 bg-white ${isOpen ? "collapse-open" : "collapse-close"
                }`}
        >
            <button
                type="button"
                onClick={onToggle}
                aria-expanded={isOpen}
                className="collapse-title flex w-full cursor-pointer items-center justify-between gap-3 pr-12 text-left transition-colors hover:bg-slate-50/70"
            >
                <div>
                    <p className="text-base font-semibold text-slate-900 sm:text-lg">
                        {group.label}
                    </p>
                    <p className="mt-0.5 text-xs font-normal text-slate-500">
                        {group.description}
                    </p>
                </div>
                <span className="shrink-0 rounded-full border border-[#0d4a85]/20 bg-[#0d4a85]/10 px-3 py-1 text-xs font-semibold text-[#0d4a85]">
                    {members.length} {members.length === 1 ? "member" : "members"}
                </span>
            </button>

            <div className="collapse-content border-t border-slate-100 bg-slate-50/40 pt-5">
                {/* Add member form */}
                <form
                    onSubmit={handleAddMember}
                    className="rounded-xl border border-slate-200 bg-white p-5"
                >
                    <h3 className="text-sm font-semibold text-[#0d4a85]">
                        Add Member to {group.label} (EC-{committee.year})
                    </h3>

                    <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_160px]">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor={`${committee.id}-${group.key}-name`}
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Full Name *
                                </label>
                                <input
                                    id={`${committee.id}-${group.key}-name`}
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    disabled={uploading}
                                    placeholder="Member full name"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor={`${committee.id}-${group.key}-role`}
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Position / Role *
                                </label>
                                <input
                                    id={`${committee.id}-${group.key}-role`}
                                    type="text"
                                    required
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    disabled={uploading}
                                    placeholder={group.rolePlaceholder}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor={`${committee.id}-${group.key}-linkedin`}
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    LinkedIn URL (optional)
                                </label>
                                <input
                                    id={`${committee.id}-${group.key}-linkedin`}
                                    type="text"
                                    value={linkedin}
                                    onChange={(e) => setLinkedin(e.target.value)}
                                    disabled={uploading}
                                    placeholder="https://linkedin.com/in/username"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor={`${committee.id}-${group.key}-email`}
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Email (optional)
                                </label>
                                <input
                                    id={`${committee.id}-${group.key}-email`}
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={uploading}
                                    placeholder="member@example.com"
                                    className={inputClass}
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label
                                    htmlFor={`${committee.id}-${group.key}-photo`}
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Photo (optional — auto-resized to {MAX_IMAGE_DIMENSION}px WebP
                                    before upload)
                                </label>
                                <input
                                    id={`${committee.id}-${group.key}-photo`}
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
                                    disabled={isDisabled || !name.trim() || !role.trim()}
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
                                            : `Add to ${group.label}`}
                                </button>
                            </div>
                        </div>

                        {/* Medium square photo preview */}
                        <div className="flex flex-col items-center justify-center">
                            <p className="mb-1.5 text-xs font-medium text-slate-600">
                                Preview
                            </p>
                            <div className="relative flex h-36 w-36 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-gradient-to-br from-[#0d4a85] to-[#072b4f]">
                                {compressing ? (
                                    <span
                                        className="loading loading-spinner loading-md text-white"
                                        aria-hidden="true"
                                    />
                                ) : previewUrl ? (
                                    <img
                                        src={previewUrl}
                                        alt="Optimized preview"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <span className="text-3xl font-semibold text-white/35">
                                        {getInitials(name)}
                                    </span>
                                )}
                            </div>
                            {sizeInfo && (
                                <p className="mt-2 text-center text-[11px] font-medium leading-tight text-emerald-700">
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

                {/* Member list inside this accordion (balanced medium thumbnails) */}
                {/* Member list inside this accordion (vertical ~200px photo cards, 4-5 per row on PC) */}
                <div className="mt-5">
                    {members.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-500">
                            No members added to {group.label} yet.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
                            {members.map((member, index) => (
                                <article
                                    key={member.id || `${member.name}-${index}`}
                                    className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
                                >
                                    {/* Top photo (~200px height) */}
                                    <div className="relative h-[200px] w-full shrink-0 overflow-hidden bg-gradient-to-br from-[#0d4a85] to-[#072b4f]">
                                        {member.image ? (
                                            <Image
                                                src={member.image}
                                                alt={member.name || "Member"}
                                                fill
                                                sizes="(min-width: 1536px) 220px, (min-width: 1024px) 240px, (min-width: 640px) 50vw, 100vw"
                                                className="object-cover object-top"
                                            />
                                        ) : (
                                            <span
                                                aria-hidden="true"
                                                className="absolute inset-0 grid place-items-center text-4xl font-semibold text-white/40"
                                            >
                                                {getInitials(member.name)}
                                            </span>
                                        )}

                                        <span className="absolute left-2 top-2 rounded bg-[#0d4a85]/90 px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm">
                                            #{index + 1}
                                        </span>
                                    </div>

                                    {/* Member info below photo */}
                                    <div className="flex flex-1 flex-col p-3">
                                        <div className="min-w-0 flex-1">
                                            <h4 className="break-words text-sm font-semibold leading-snug text-slate-900">
                                                {member.name}
                                            </h4>
                                            <p className="mt-0.5 break-words text-xs text-[#0d4a85]">
                                                {member.role}
                                            </p>

                                            {(member.linkedin || member.email) && (
                                                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
                                                    {member.linkedin && (
                                                        <a
                                                            href={member.linkedin}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="shrink-0 rounded border border-slate-200 px-1.5 py-0.5 transition hover:border-[#0d4a85] hover:text-[#0d4a85]"
                                                        >
                                                            LinkedIn
                                                        </a>
                                                    )}
                                                    {member.email && (
                                                        <span
                                                            title={member.email}
                                                            className="inline-flex max-w-full items-center gap-1 rounded border border-slate-200 px-1.5 py-0.5"
                                                        >
                                                            <Mail
                                                                className="h-3 w-3 shrink-0 text-slate-400"
                                                                aria-hidden="true"
                                                            />
                                                            <span className="truncate">{member.email}</span>
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Action buttons */}
                                        <div className="mt-3 flex items-center gap-1 border-t border-slate-100 pt-2.5">
                                            <button
                                                type="button"
                                                onClick={() => handleMoveMember(index, -1)}
                                                disabled={index === 0 || isDisabled}
                                                aria-label="Move up"
                                                title="Move Up"
                                                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleMoveMember(index, 1)}
                                                disabled={index === members.length - 1 || isDisabled}
                                                aria-label="Move down"
                                                title="Move Down"
                                                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onEditMember(committee.id, group.key, member, index)
                                                }
                                                disabled={isDisabled}
                                                className="ml-auto inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-slate-200 px-2 text-[11px] font-semibold text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <Pencil className="h-3 w-3" aria-hidden="true" />
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onRequestDeleteMember(
                                                        committee.id,
                                                        group.key,
                                                        group.label,
                                                        member,
                                                        index
                                                    )
                                                }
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
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function EditCommitteePage() {
    const params = useParams();
    const router = useRouter();
    const rawParam = Array.isArray(params?.committeeId)
        ? params.committeeId[0]
        : params?.committeeId;
    const committeeId = safeDecodeParam(rawParam);

    const hasDeletedCommitteeRef = useRef(false);

    const [committee, setCommittee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);

    const [openGroup, setOpenGroup] = useState("board");
    const [busyKey, setBusyKey] = useState(null);
    const [refreshingCache, setRefreshingCache] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    // daisyUI delete confirmation modal state (handles both committee & member)
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [deleteError, setDeleteError] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    // Edit member modal state
    const editFileInputRef = useRef(null);
    const editSelectionTokenRef = useRef(0);
    const [editingTarget, setEditingTarget] = useState(null);
    const [editName, setEditName] = useState("");
    const [editRole, setEditRole] = useState("");
    const [editLinkedin, setEditLinkedin] = useState("");
    const [editEmail, setEditEmail] = useState("");
    const [editFile, setEditFile] = useState(null);
    const [editSizeInfo, setEditSizeInfo] = useState(null);
    const [editCompressing, setEditCompressing] = useState(false);
    const [editPreviewUrl, setEditPreviewUrl] = useState("");
    const [removeExistingPhoto, setRemoveExistingPhoto] = useState(false);
    const [editError, setEditError] = useState("");
    const [savingEdit, setSavingEdit] = useState(false);

    // Subscribe to this single committee document in real time
    useEffect(() => {
        if (!committeeId) {
            setCommittee(null);
            setNotFound(true);
            setLoading(false);
            return;
        }

        hasDeletedCommitteeRef.current = false;

        const unsubscribe = onSnapshot(
            doc(db, "committees", committeeId),
            (snapshot) => {
                if (hasDeletedCommitteeRef.current) return;

                if (!snapshot.exists()) {
                    setCommittee(null);
                    setNotFound(true);
                    setLoading(false);
                    return;
                }

                setCommittee({ id: snapshot.id, ...snapshot.data() });
                setNotFound(false);
                setLoading(false);
            },
            (err) => {
                if (hasDeletedCommitteeRef.current) return;
                setMessage({
                    type: "error",
                    text: `Failed to load committee: ${err.code || err.message}`,
                });
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, [committeeId]);

    // Create and clean up edit preview URL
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
        if (!editingTarget && !deleteConfirm) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        function handleKeyDown(event) {
            if (event.key !== "Escape") return;

            if (deleteConfirm && !isDeleting) {
                setDeleteConfirm(null);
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
    }, [editingTarget, savingEdit, deleteConfirm, isDeleting]);

    async function handleRefreshCache() {
        if (refreshingCache) return;
        setRefreshingCache(true);
        setMessage({ type: "", text: "" });

        try {
            const result = await revalidateCommitteeCache();
            setMessage(
                result.ok
                    ? {
                        type: "success",
                        text: "Executive Committee cache refreshed successfully.",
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

    function requestDeleteCommittee() {
        if (!committee || isDeleting || busyKey) return;
        const totalCount =
            (Array.isArray(committee.board) ? committee.board.length : 0) +
            (Array.isArray(committee.executive) ? committee.executive.length : 0) +
            (Array.isArray(committee.sub) ? committee.sub.length : 0);

        setMessage({ type: "", text: "" });
        setDeleteError("");
        setDeleteConfirm({
            type: "committee",
            committee,
            totalCount,
        });
    }

    function requestDeleteMember(
        targetCommitteeId,
        groupKey,
        groupLabel,
        member,
        index
    ) {
        if (isDeleting || busyKey) return;
        setMessage({ type: "", text: "" });
        setDeleteError("");
        setOpenGroup(groupKey);
        setDeleteConfirm({
            type: "member",
            committeeId: targetCommitteeId,
            groupKey,
            groupLabel,
            member,
            index,
        });
    }

    function closeDeleteModal() {
        if (isDeleting) return;
        setDeleteConfirm(null);
        setDeleteError("");
    }

    async function handleConfirmDelete() {
        if (!deleteConfirm || isDeleting) return;

        setDeleteError("");
        setIsDeleting(true);

        if (deleteConfirm.type === "committee") {
            const targetCommittee = deleteConfirm.committee;
            const allFileIds = [
                ...(Array.isArray(targetCommittee.board) ? targetCommittee.board : []),
                ...(Array.isArray(targetCommittee.executive)
                    ? targetCommittee.executive
                    : []),
                ...(Array.isArray(targetCommittee.sub) ? targetCommittee.sub : []),
            ]
                .map((member) => member.fileId)
                .filter(Boolean);

            hasDeletedCommitteeRef.current = true;

            try {
                await deleteDoc(doc(db, "committees", targetCommittee.id));

                await revalidateCommitteeCache();

                if (allFileIds.length > 0) {
                    await Promise.all(
                        allFileIds.map((fileId) => deleteFromImageKit(fileId))
                    );
                }

                setDeleteConfirm(null);
                router.replace("/dashboard/committee");
            } catch (err) {
                hasDeletedCommitteeRef.current = false;
                setDeleteError(
                    err.code === "permission-denied"
                        ? "Permission denied. You cannot delete committees."
                        : err.message || "Failed to delete committee."
                );
            } finally {
                setIsDeleting(false);
            }
            return;
        }

        // Individual member deletion
        const {
            committeeId: targetCommitteeId,
            groupKey,
            groupLabel,
            member,
            index,
        } = deleteConfirm;
        setBusyKey(`${groupKey}-del-${member.id || index}`);

        try {
            const committeeRef = doc(db, "committees", targetCommitteeId);
            const freshSnap = await getDoc(committeeRef);
            if (!freshSnap.exists()) {
                throw new Error("This committee no longer exists.");
            }

            const freshList = Array.isArray(freshSnap.data()?.[groupKey])
                ? freshSnap.data()[groupKey]
                : [];

            const nextList = member.id
                ? freshList.filter((item) => item.id !== member.id)
                : freshList.filter((_, idx) => idx !== index);

            await updateDoc(committeeRef, {
                [groupKey]: nextList,
                updatedAt: serverTimestamp(),
            });

            const cacheResult = await revalidateCommitteeCache();
            const cacheNote = cacheResult.ok
                ? ""
                : " However, cache refresh failed—please click Refresh Cache.";

            let cleanupWarning = false;
            if (member.fileId) {
                const imgResult = await deleteFromImageKit(member.fileId);
                cleanupWarning = !imgResult.ok;
            }

            setOpenGroup(groupKey);
            setDeleteConfirm(null);

            setMessage({
                type: "success",
                text: cleanupWarning
                    ? `Removed ${member.name}, but please delete their old photo manually in ImageKit.${cacheNote}`
                    : `Removed ${member.name} from ${groupLabel}.${cacheNote}`,
            });
        } catch (err) {
            setDeleteError(
                err.code === "permission-denied"
                    ? "Permission denied. You cannot remove members."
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

    function openEditModal(targetCommitteeId, groupKey, member, index) {
        setMessage({ type: "", text: "" });
        setEditError("");
        setOpenGroup(groupKey);
        setEditingTarget({
            committeeId: targetCommitteeId,
            groupKey,
            member,
            index,
        });
        setEditName(member.name || "");
        setEditRole(member.role || "");
        setEditLinkedin(member.linkedin || "");
        setEditEmail(member.email || "");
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
            setEditSizeInfo({
                original: file.size,
                final: optimized.size,
            });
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
        const cleanLinkedin = normalizeLinkedInUrl(editLinkedin);
        const cleanEmail = editEmail.trim();

        if (!cleanName || !cleanRole) {
            setEditError("Member name and role are required.");
            return;
        }

        const {
            committeeId: targetCommitteeId,
            groupKey,
            member,
            index,
        } = editingTarget;
        const previousFileId = member.fileId || "";
        const uploadedSizeLabel = editFile ? formatFileSize(editFile.size) : "";

        setEditError("");
        setSavingEdit(true);

        let newUploadedFileId = "";

        try {
            let nextImage = member.image || "";
            let nextFileId = previousFileId;

            if (editFile) {
                const uploaded = await uploadPhotoToImageKit(editFile);
                nextImage = uploaded.url;
                nextFileId = uploaded.fileId;
                newUploadedFileId = uploaded.fileId;
            } else if (removeExistingPhoto) {
                nextImage = "";
                nextFileId = "";
            }

            const committeeRef = doc(db, "committees", targetCommitteeId);
            const freshSnap = await getDoc(committeeRef);
            if (!freshSnap.exists()) {
                throw new Error("This committee no longer exists.");
            }

            const freshList = Array.isArray(freshSnap.data()?.[groupKey])
                ? [...freshSnap.data()[groupKey]]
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
                role: cleanRole,
                image: nextImage,
                fileId: nextFileId,
                linkedin: cleanLinkedin,
                email: cleanEmail,
            };

            await updateDoc(committeeRef, {
                [groupKey]: freshList,
                updatedAt: serverTimestamp(),
            });

            const shouldDeleteOld =
                Boolean(previousFileId) &&
                (Boolean(editFile) || removeExistingPhoto);
            let cleanupWarning = false;

            if (shouldDeleteOld) {
                const imgResult = await deleteFromImageKit(previousFileId);
                cleanupWarning = !imgResult.ok;
            }

            const cacheResult = await revalidateCommitteeCache();

            setOpenGroup(groupKey);
            clearEditSelectedPhoto();
            setEditingTarget(null);

            const notes = [];
            if (!cacheResult.ok) notes.push("Please click Refresh Cache.");
            if (cleanupWarning) {
                notes.push("Old photo could not be removed automatically from ImageKit.");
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
                    ? "Permission denied. You cannot edit committee members."
                    : err.message || "Failed to update member."
            );
        } finally {
            setSavingEdit(false);
        }
    }

    const editSavedPercent = editSizeInfo
        ? getSavedPercent(editSizeInfo.original, editSizeInfo.final)
        : 0;

    if (loading) {
        return (
            <main className="container mx-auto px-4 py-10 sm:px-6">
                <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-slate-500">
                    <span
                        className="loading loading-spinner loading-md text-[#0d4a85]"
                        aria-hidden="true"
                    />
                    <p className="mt-3 text-sm font-medium">Loading committee...</p>
                </div>
            </main>
        );
    }

    if (notFound || !committee) {
        return (
            <main className="container mx-auto px-4 py-10 sm:px-6">
                <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-10 text-center">
                    <Briefcase
                        className="mx-auto h-10 w-10 text-slate-300"
                        aria-hidden="true"
                    />
                    <h1 className="mt-4 text-xl font-bold text-slate-900">
                        Committee not found
                    </h1>
                    <p className="mt-2 text-sm text-slate-600">
                        This committee may have been deleted or the URL is invalid.
                    </p>
                    <Link
                        href="/dashboard/committee"
                        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0d4a85] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#093866]"
                    >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        Back to Committees
                    </Link>
                </div>
            </main>
        );
    }

    const totalMembers =
        (Array.isArray(committee.board) ? committee.board.length : 0) +
        (Array.isArray(committee.executive) ? committee.executive.length : 0) +
        (Array.isArray(committee.sub) ? committee.sub.length : 0);

    return (
        <main className="container mx-auto px-4 py-10 sm:px-6">
            {/* Header */}
            <div className="border-b border-slate-200 pb-6">
                <Link
                    href="/dashboard/committee"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-[#0d4a85]"
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Back to Committees
                </Link>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-[#0d4a85] sm:text-3xl">
                            EC-{committee.year} Committee
                        </h1>
                        <p className="mt-1 text-sm text-slate-600">
                            {totalMembers} {totalMembers === 1 ? "member" : "members"} total —
                            manage Executive Board, Executive, and Sub-Executive sections
                            below.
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
                            href="/executive-committee"
                            className="rounded-lg border border-[#0d4a85] px-4 py-2 text-sm font-semibold text-[#0d4a85] transition hover:bg-[#0d4a85] hover:text-white"
                        >
                            View Page →
                        </Link>

                        <button
                            type="button"
                            onClick={requestDeleteCommittee}
                            disabled={isDeleting || Boolean(busyKey)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                            Delete EC-{committee.year}
                        </button>
                    </div>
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

            {/* 3 daisyUI Accordions */}
            <section className="mt-8 space-y-4">
                {GROUP_CONFIG.map((group) => (
                    <MemberGroupAccordion
                        key={`${committee.id}-${group.key}`}
                        committee={committee}
                        group={group}
                        isOpen={openGroup === group.key}
                        onToggle={() =>
                            setOpenGroup((prev) => (prev === group.key ? null : group.key))
                        }
                        onEnsureOpen={(groupKey) => setOpenGroup(groupKey)}
                        onMessage={setMessage}
                        onEditMember={openEditModal}
                        onRequestDeleteMember={requestDeleteMember}
                        busyKey={busyKey}
                        setBusyKey={setBusyKey}
                    />
                ))}
            </section>

            {/* daisyUI Delete Confirmation Modal */}
            {deleteConfirm && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-confirm-title"
                    className="modal modal-open"
                >
                    <div className="modal-box max-w-md border border-slate-200 bg-white text-slate-900 shadow-xl">
                        <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600">
                                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h3
                                    id="delete-confirm-title"
                                    className="text-lg font-bold text-slate-900"
                                >
                                    {deleteConfirm.type === "committee"
                                        ? `Delete EC-${deleteConfirm.committee.year}?`
                                        : `Remove ${deleteConfirm.member.name || "member"}?`}
                                </h3>
                                <p className="mt-1.5 text-sm leading-6 text-slate-600">
                                    {deleteConfirm.type === "committee" ? (
                                        <>
                                            Are you sure you want to delete{" "}
                                            <span className="font-semibold text-slate-900">
                                                EC-{deleteConfirm.committee.year}
                                            </span>
                                            {deleteConfirm.totalCount > 0
                                                ? ` and all ${deleteConfirm.totalCount} member(s) inside it`
                                                : ""}
                                            ? This action cannot be undone.
                                        </>
                                    ) : (
                                        <>
                                            Are you sure you want to remove{" "}
                                            <span className="font-semibold text-slate-900">
                                                {deleteConfirm.member.name || "this member"}
                                            </span>{" "}
                                            from{" "}
                                            <span className="font-semibold text-slate-900">
                                                {deleteConfirm.groupLabel}
                                            </span>
                                            ? This action cannot be undone.
                                        </>
                                    )}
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

            {/* Edit member modal */}
            {editingTarget && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="edit-member-title"
                    className="modal modal-open"
                >
                    <div className="modal-box max-h-[90vh] w-full max-w-lg overflow-y-auto border border-slate-200 bg-white p-6 text-slate-900 shadow-xl">
                        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                            <div>
                                <h2
                                    id="edit-member-title"
                                    className="text-lg font-bold text-slate-900"
                                >
                                    Edit Member
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    {
                                        GROUP_CONFIG.find((g) => g.key === editingTarget.groupKey)
                                            ?.label
                                    }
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
                            {/* Photo editor */}
                            <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#0d4a85] to-[#072b4f]">
                                    {editCompressing ? (
                                        <span
                                            className="loading loading-spinner loading-sm text-white"
                                            aria-hidden="true"
                                        />
                                    ) : editPreviewUrl ? (
                                        <img
                                            src={editPreviewUrl}
                                            alt="Optimized photo preview"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : !removeExistingPhoto && editingTarget.member.image ? (
                                        <Image
                                            src={editingTarget.member.image}
                                            alt={editingTarget.member.name || "Member"}
                                            fill
                                            sizes="96px"
                                            className="object-cover"
                                        />
                                    ) : (
                                        <span className="absolute inset-0 grid place-items-center text-2xl font-semibold text-white/40">
                                            {getInitials(editName)}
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
                                            {editSavedPercent > 0
                                                ? ` (-${editSavedPercent}%)`
                                                : ""}
                                        </p>
                                    )}
                                    {(editingTarget.member.image || editFile || editCompressing) &&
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
                                        htmlFor="edit-member-name"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Full Name *
                                    </label>
                                    <input
                                        id="edit-member-name"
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
                                        htmlFor="edit-member-role"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Position / Role *
                                    </label>
                                    <input
                                        id="edit-member-role"
                                        type="text"
                                        required
                                        value={editRole}
                                        onChange={(e) => setEditRole(e.target.value)}
                                        disabled={savingEdit}
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="edit-member-linkedin"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    LinkedIn URL (optional)
                                </label>
                                <input
                                    id="edit-member-linkedin"
                                    type="text"
                                    value={editLinkedin}
                                    onChange={(e) => setEditLinkedin(e.target.value)}
                                    disabled={savingEdit}
                                    placeholder="https://linkedin.com/in/username"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="edit-member-email"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Email (optional)
                                </label>
                                <input
                                    id="edit-member-email"
                                    type="email"
                                    value={editEmail}
                                    onChange={(e) => setEditEmail(e.target.value)}
                                    disabled={savingEdit}
                                    placeholder="member@example.com"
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
                                    disabled={savingEdit || editCompressing}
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
