"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Inter } from "next/font/google";
import {
    doc,
    onSnapshot,
    serverTimestamp,
    setDoc,
} from "firebase/firestore";
import {
    AlertCircle,
    ArrowUp,
    CalendarClock,
    CheckCircle2,
    ClipboardList,
    Clock,
    ExternalLink,
    RefreshCw,
    Save,
    X,
} from "lucide-react";
import { db } from "@/lib/firebase";

const inter = Inter({ subsets: ["latin"], display: "swap" });

const COLLECTION_NAME = "joiningForm";
const DOC_ID = "main";
const FALLBACK_POSTER = "/membership/poster.jpg";
const BDT_OFFSET_MS = 6 * 60 * 60 * 1000; // Bangladesh Standard Time (UTC+6, no DST)

// Users can pick large poster files; browser shrinks them before ImageKit upload
const MAX_RAW_FILE_SIZE_MB = 15;
const MAX_UPLOAD_SIZE_MB = 5;
const MAX_IMAGE_DIMENSION = 1200;
const IMAGE_QUALITY = 0.84;

const inputClass = `${inter.className} w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 caret-[#0d4a85] [color-scheme:light] placeholder:font-normal placeholder:text-slate-400 transition-colors focus:border-[#0d4a85] focus:outline-none focus:ring-2 focus:ring-[#0d4a85]/20 disabled:cursor-not-allowed disabled:bg-slate-50`;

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
    const base = String(filename || "poster")
        .replace(/\.[^/.]+$/, "")
        .trim();
    return `${base || "poster"}.${newExt}`;
}

function isoToDhakaInput(isoString) {
    if (!isoString) return "";
    const ms = Date.parse(isoString);
    if (!Number.isFinite(ms)) return "";
    const bdtDate = new Date(ms + BDT_OFFSET_MS);
    return bdtDate.toISOString().slice(0, 16); // YYYY-MM-DDTHH:mm
}

function dhakaInputToIso(inputValue) {
    const value = String(inputValue || "").trim();
    if (!value) return "";
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) return "";
    const base = value.slice(0, 16);
    const ms = Date.parse(`${base}:00+06:00`);
    if (!Number.isFinite(ms)) return "";
    return new Date(ms).toISOString();
}

function formatDeadlineDisplay(isoString) {
    const ms = Date.parse(isoString || "");
    if (!Number.isFinite(ms)) return "";
    return new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Dhaka",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }).format(new Date(ms));
}

function getRemainingParts(remainingMs) {
    const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return {
        days: String(days).padStart(2, "0"),
        hours: String(hours).padStart(2, "0"),
        minutes: String(minutes).padStart(2, "0"),
        seconds: String(seconds).padStart(2, "0"),
    };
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

function isSafeHttpUrl(url = "") {
    return /^https?:\/\//i.test(String(url).trim());
}

function normalizeFormUrl(raw) {
    const value = String(raw || "").trim();
    if (!value) return { url: "", error: "" };

    // Allow safe internal routes like /apply or /membership
    if (value.startsWith("/")) {
        if (value.startsWith("//")) {
            return { url: "", error: "Please enter a valid form URL." };
        }
        return { url: value, error: "" };
    }

    if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:\/\//i.test(value)) {
        return {
            url: "",
            error: "Form link must start with http:// or https://.",
        };
    }

    const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;

    try {
        const parsed = new URL(candidate);
        if (!parsed.hostname || !parsed.hostname.includes(".")) {
            return { url: "", error: "Please enter a valid form URL." };
        }
        return { url: parsed.toString(), error: "" };
    } catch {
        return { url: "", error: "Please enter a valid form URL." };
    }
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
    formData.append("folder", "/joining-form");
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
        console.error("Failed to delete old file from ImageKit:", err);
        return { ok: false };
    }
}

async function revalidateJoiningFormCache() {
    try {
        const res = await fetch("/api/revalidate-joining-form", {
            method: "POST",
        });
        return { ok: res.ok };
    } catch (err) {
        console.error("Failed to refresh joining form cache:", err);
        return { ok: false };
    }
}

export default function JoiningFormManagementPage() {
    const fileInputRef = useRef(null);
    const selectionTokenRef = useRef(0);
    const initializedRef = useRef(false);
    const isDirtyRef = useRef(false);

    const [savedData, setSavedData] = useState({
        exists: false,
        photo: "",
        fileId: "",
        formLink: "",
        isOpen: false,
        deadline: "",
    });
    const [loading, setLoading] = useState(true);

    // Editable form state (update only — no delete)
    const [formLink, setFormLink] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [deadlineInput, setDeadlineInput] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);
    const [sizeInfo, setSizeInfo] = useState(null);
    const [compressing, setCompressing] = useState(false);
    const [previewUrl, setPreviewUrl] = useState("");

    const [nowMs, setNowMs] = useState(null);
    const [saving, setSaving] = useState(false);
    const [refreshingCache, setRefreshingCache] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    // Subscribe to joiningForm/main in real time
    useEffect(() => {
        const docRef = doc(db, COLLECTION_NAME, DOC_ID);
        const unsubscribe = onSnapshot(
            docRef,
            (snapshot) => {
                if (!snapshot.exists()) {
                    const emptyState = {
                        exists: false,
                        photo: "",
                        fileId: "",
                        formLink: "",
                        isOpen: false,
                        deadline: "",
                    };
                    setSavedData(emptyState);
                    if (!initializedRef.current) {
                        setFormLink("");
                        setIsOpen(false);
                        setDeadlineInput("");
                        initializedRef.current = true;
                    }
                    setLoading(false);
                    return;
                }

                const data = snapshot.data() || {};
                const nextSaved = {
                    exists: true,
                    photo: typeof data.photo === "string" ? data.photo : "",
                    fileId: typeof data.fileId === "string" ? data.fileId : "",
                    formLink: typeof data.formLink === "string" ? data.formLink : "",
                    isOpen: data.isOpen === true,
                    deadline: typeof data.deadline === "string" ? data.deadline : "",
                };
                setSavedData(nextSaved);

                if (!initializedRef.current || !isDirtyRef.current) {
                    setFormLink(nextSaved.formLink);
                    setIsOpen(nextSaved.isOpen);
                    setDeadlineInput(isoToDhakaInput(nextSaved.deadline));
                    initializedRef.current = true;
                }
                setLoading(false);
            },
            (err) => {
                setMessage({
                    type: "error",
                    text: `Failed to load Joining Form: ${err.code || err.message}`,
                });
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, []);

    // Keep client clock synced every second for live preview & expiration status
    useEffect(() => {
        setNowMs(Date.now());
        const id = setInterval(() => {
            setNowMs(Date.now());
        }, 1000);
        return () => clearInterval(id);
    }, []);

    // Create and clean up selected image preview URL
    useEffect(() => {
        if (!selectedFile) {
            setPreviewUrl("");
            return;
        }
        const url = URL.createObjectURL(selectedFile);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [selectedFile]);

    const savedDeadlineInput = isoToDhakaInput(savedData.deadline);
    const hasUnsavedChanges =
        Boolean(selectedFile) ||
        formLink.trim() !== savedData.formLink.trim() ||
        isOpen !== savedData.isOpen ||
        deadlineInput.trim() !== savedDeadlineInput;

    useEffect(() => {
        isDirtyRef.current = hasUnsavedChanges;
    }, [hasUnsavedChanges]);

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
                text: `Original poster must be under ${MAX_RAW_FILE_SIZE_MB} MB.`,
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
                    text: `Compressed poster is still over ${MAX_UPLOAD_SIZE_MB} MB. Please choose a smaller image.`,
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

    async function handleRefreshCache() {
        if (refreshingCache) return;
        setRefreshingCache(true);
        setMessage({ type: "", text: "" });

        try {
            const result = await revalidateJoiningFormCache();
            setMessage(
                result.ok
                    ? {
                        type: "success",
                        text: "Joining Form cache refreshed successfully.",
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

    function handleResetForm() {
        if (saving || compressing) return;
        clearSelectedPhoto();
        setFormLink(savedData.formLink);
        setIsOpen(savedData.isOpen);
        setDeadlineInput(isoToDhakaInput(savedData.deadline));
        isDirtyRef.current = false;
        setMessage({ type: "", text: "" });
    }

    async function handleUpdate(e) {
        e.preventDefault();
        if (saving || compressing || loading) return;
        setMessage({ type: "", text: "" });

        const { url: cleanLink, error: urlError } = normalizeFormUrl(formLink);
        if (urlError) {
            setMessage({ type: "error", text: urlError });
            return;
        }

        const cleanDeadlineInput = deadlineInput.trim();
        const deadlineIso = cleanDeadlineInput
            ? dhakaInputToIso(cleanDeadlineInput)
            : "";

        if (cleanDeadlineInput && !deadlineIso) {
            setMessage({
                type: "error",
                text: "Please select a valid deadline date and time.",
            });
            return;
        }

        if (isOpen && !cleanLink) {
            setMessage({
                type: "error",
                text: "Please provide a valid Form Link before turning registration ON.",
            });
            return;
        }

        if (isOpen && deadlineIso && Date.parse(deadlineIso) <= Date.now()) {
            setMessage({
                type: "error",
                text: "The selected deadline has already passed. Pick a future date/time, clear the deadline, or turn Registration OFF.",
            });
            return;
        }

        const previousFileId = savedData.fileId || "";
        const uploadedSizeLabel = selectedFile
            ? formatFileSize(selectedFile.size)
            : "";

        setSaving(true);
        let newUploadedFileId = "";

        try {
            let nextPhoto = savedData.photo || "";
            let nextFileId = previousFileId;

            if (selectedFile) {
                const uploaded = await uploadPhotoToImageKit(selectedFile);
                nextPhoto = uploaded.url;
                nextFileId = uploaded.fileId;
                newUploadedFileId = uploaded.fileId;
            }

            const docRef = doc(db, COLLECTION_NAME, DOC_ID);
            await setDoc(
                docRef,
                {
                    photo: nextPhoto,
                    fileId: nextFileId,
                    formLink: cleanLink,
                    isOpen: Boolean(isOpen),
                    deadline: deadlineIso,
                    updatedAt: serverTimestamp(),
                },
                { merge: true }
            );

            let cleanupWarning = false;
            if (
                newUploadedFileId &&
                previousFileId &&
                previousFileId !== newUploadedFileId
            ) {
                const imgResult = await deleteFromImageKit(previousFileId);
                cleanupWarning = !imgResult.ok;
            }

            const cacheResult = await revalidateJoiningFormCache();

            setFormLink(cleanLink);
            setDeadlineInput(isoToDhakaInput(deadlineIso));
            isDirtyRef.current = false;
            clearSelectedPhoto();

            const notes = [];
            if (!cacheResult.ok) {
                notes.push("Cache refresh failed—please click Refresh Cache.");
            } else {
                notes.push("Cache refreshed.");
            }
            if (cleanupWarning) {
                notes.push(
                    "Old poster could not be deleted automatically from ImageKit."
                );
            }

            const photoNote = uploadedSizeLabel
                ? ` (poster: ${uploadedSizeLabel})`
                : "";
            setMessage({
                type: "success",
                text: `Joining Form updated${photoNote}. ${notes.join(" ")}`,
            });
        } catch (err) {
            if (newUploadedFileId) {
                await deleteFromImageKit(newUploadedFileId);
            }
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. Please sign in as an admin or editor."
                        : err.message || "Failed to update Joining Form.",
            });
        } finally {
            setSaving(false);
        }
    }

    const savedPercent = sizeInfo
        ? getSavedPercent(sizeInfo.original, sizeInfo.final)
        : 0;
    const activeSavedPoster = isSafeHttpUrl(savedData.photo)
        ? savedData.photo.trim()
        : FALLBACK_POSTER;
    const previewLinkInfo = normalizeFormUrl(formLink);

    // Saved status check (including auto-expiry)
    const savedDeadlineMs = savedData.deadline
        ? Date.parse(savedData.deadline)
        : NaN;
    const isSavedExpired =
        savedData.isOpen &&
        Number.isFinite(savedDeadlineMs) &&
        nowMs !== null &&
        nowMs >= savedDeadlineMs;

    // Live preview deadline state
    const previewDeadlineIso = deadlineInput.trim()
        ? dhakaInputToIso(deadlineInput)
        : "";
    const previewDeadlineMs = previewDeadlineIso
        ? Date.parse(previewDeadlineIso)
        : NaN;
    const hasPreviewDeadline = Number.isFinite(previewDeadlineMs);
    const isPreviewExpired =
        hasPreviewDeadline && nowMs !== null && nowMs >= previewDeadlineMs;
    const canPreviewApply =
        isOpen && Boolean(previewLinkInfo.url) && !isPreviewExpired;
    const showPreviewCountdown =
        isOpen && Boolean(previewLinkInfo.url) && hasPreviewDeadline && !isPreviewExpired;

    const previewParts =
        showPreviewCountdown && nowMs !== null
            ? getRemainingParts(previewDeadlineMs - nowMs)
            : { days: "--", hours: "--", minutes: "--", seconds: "--" };

    return (
        <main className="container mx-auto px-4 py-10 sm:px-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-[#0d4a85] sm:text-3xl">
                        Joining Form Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Update the membership poster, application link, deadline countdown,
                        and registration toggle. This item cannot be deleted—only updated.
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
                        href="/membership"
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

            {loading ? (
                <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-slate-500">
                    <span
                        className="loading loading-spinner loading-md text-[#0d4a85]"
                        aria-hidden="true"
                    />
                    <p className="mt-3 text-sm font-medium">Loading Joining Form...</p>
                </div>
            ) : (
                <div className="mt-8 grid gap-6 lg:grid-cols-12">
                    {/* Update Form */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#0d4a85]/15 bg-[#0d4a85]/5 text-[#0d4a85]">
                                    <ClipboardList className="h-4 w-4" aria-hidden="true" />
                                </span>
                                <div>
                                    <h2 className="text-base font-semibold text-[#0d4a85] sm:text-lg">
                                        Update Joining Form
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Saved status:{" "}
                                        <span
                                            className={`font-semibold ${savedData.isOpen && !isSavedExpired
                                                    ? "text-emerald-700"
                                                    : "text-slate-700"
                                                }`}
                                        >
                                            {!savedData.isOpen
                                                ? "OFF (Closed)"
                                                : isSavedExpired
                                                    ? "Expired (Auto OFF)"
                                                    : "ON (Open)"}
                                        </span>
                                    </p>
                                </div>
                            </div>

                            {hasUnsavedChanges && (
                                <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                                    Unsaved changes
                                </span>
                            )}
                        </div>

                        <form onSubmit={handleUpdate} className="mt-6 space-y-5">
                            {/* Toggle ON / OFF */}
                            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                <div>
                                    <p
                                        id="jf-toggle-label"
                                        className="text-sm font-semibold text-slate-900"
                                    >
                                        Registration Status
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-600">
                                        {!isOpen
                                            ? 'Button shows "waiting for open REGISTRATION IS".'
                                            : isPreviewExpired
                                                ? "Deadline passed — registration is automatically OFF."
                                                : hasPreviewDeadline
                                                    ? 'Button shows "Apply Now" with countdown until deadline.'
                                                    : 'Button shows "Apply Now" with your form link.'}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={isOpen}
                                    aria-labelledby="jf-toggle-label"
                                    disabled={saving}
                                    onClick={() => setIsOpen((prev) => !prev)}
                                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${isOpen ? "bg-[#0d4a85]" : "bg-slate-300"
                                        }`}
                                >
                                    <span
                                        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${isOpen ? "translate-x-5" : "translate-x-0.5"
                                            }`}
                                    />
                                </button>
                            </div>

                            {/* 1. Form Link */}
                            <div>
                                <label
                                    htmlFor="jf-link"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Application Form Link {isOpen ? "*" : "(required when ON)"}
                                </label>
                                <input
                                    id="jf-link"
                                    type="text"
                                    value={formLink}
                                    onChange={(e) => setFormLink(e.target.value)}
                                    disabled={saving}
                                    placeholder="https://forms.gle/..."
                                    className={inputClass}
                                />
                                {savedData.formLink && isSafeHttpUrl(savedData.formLink) && (
                                    <a
                                        href={savedData.formLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#0d4a85] hover:underline"
                                    >
                                        Open currently saved link
                                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                    </a>
                                )}
                            </div>

                            {/* 2. Deadline (Bangladesh Time, BST) */}
                            <div>
                                <div className="mb-1.5 flex items-center justify-between gap-2">
                                    <label
                                        htmlFor="jf-deadline"
                                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700"
                                    >
                                        <CalendarClock
                                            className="h-3.5 w-3.5 text-[#0d4a85]"
                                            aria-hidden="true"
                                        />
                                        Deadline (optional — Bangladesh Time, BST)
                                    </label>

                                    {deadlineInput && (
                                        <button
                                            type="button"
                                            onClick={() => setDeadlineInput("")}
                                            disabled={saving}
                                            className="cursor-pointer text-xs font-medium text-red-600 hover:underline disabled:opacity-50"
                                        >
                                            Clear deadline
                                        </button>
                                    )}
                                </div>

                                <input
                                    id="jf-deadline"
                                    type="datetime-local"
                                    value={deadlineInput}
                                    onChange={(e) => setDeadlineInput(e.target.value)}
                                    disabled={saving}
                                    className={inputClass}
                                />

                                {hasPreviewDeadline ? (
                                    <p
                                        className={`mt-1.5 text-[11px] font-medium ${isPreviewExpired ? "text-red-600" : "text-[#0d4a85]"
                                            }`}
                                    >
                                        {isPreviewExpired
                                            ? `Expired: ${formatDeadlineDisplay(previewDeadlineIso)} (BST) — registration auto-closes.`
                                            : `Auto-closes on: ${formatDeadlineDisplay(previewDeadlineIso)} (BST)`}
                                    </p>
                                ) : (
                                    <p className="mt-1.5 text-[11px] text-slate-500">
                                        Leave empty to keep registration open without a countdown
                                        until you turn it OFF manually.
                                    </p>
                                )}
                            </div>

                            {/* 3. Poster Image */}
                            <div>
                                <label
                                    htmlFor="jf-poster"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Replace Poster Image (4:5 portrait recommended, auto-resized
                                    to {MAX_IMAGE_DIMENSION}px WebP)
                                </label>
                                <input
                                    id="jf-poster"
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    disabled={saving}
                                    className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-[#0d4a85] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#093866]"
                                />

                                {compressing && (
                                    <p className="mt-2 text-xs font-medium text-slate-500">
                                        Optimizing poster before upload...
                                    </p>
                                )}

                                {sizeInfo && (
                                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                                        <span className="font-medium text-emerald-700">
                                            Ready: {formatFileSize(sizeInfo.original)} →{" "}
                                            {formatFileSize(sizeInfo.final)}
                                            {savedPercent > 0 ? ` (-${savedPercent}%)` : ""}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={clearSelectedPhoto}
                                            disabled={saving}
                                            className="cursor-pointer font-medium text-red-600 hover:underline"
                                        >
                                            Cancel new image
                                        </button>
                                    </div>
                                )}

                                <p className="mt-2 text-[11px] text-slate-500">
                                    Leave empty to keep the current poster. Uploading a new image
                                    automatically replaces the old one.
                                </p>
                            </div>

                            {/* Action buttons (Update only — intentionally no Delete) */}
                            <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                                <button
                                    type="submit"
                                    disabled={saving || compressing}
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0d4a85] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#093866] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {saving || compressing ? (
                                        <span
                                            className="loading loading-spinner loading-xs"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Save className="h-4 w-4" aria-hidden="true" />
                                    )}
                                    {compressing
                                        ? "Optimizing..."
                                        : saving
                                            ? "Updating..."
                                            : "Update Joining Form"}
                                </button>

                                {hasUnsavedChanges && (
                                    <button
                                        type="button"
                                        onClick={handleResetForm}
                                        disabled={saving || compressing}
                                        className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                                    >
                                        Discard Changes
                                    </button>
                                )}
                            </div>
                        </form>
                    </section>

                    {/* Live Preview */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6">
                        <div className="mb-4 flex items-center justify-between gap-2">
                            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
                                Live Preview
                            </h2>
                            <span
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${canPreviewApply
                                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                        : "border-slate-200 bg-slate-100 text-slate-600"
                                    }`}
                            >
                                {canPreviewApply
                                    ? "Open"
                                    : isOpen && isPreviewExpired
                                        ? "Expired (Auto OFF)"
                                        : "Closed"}
                            </span>
                        </div>

                        <div className="grid items-center gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-12">
                            <div className="sm:col-span-5">
                                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#0d4a85]">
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
                                            alt="New poster preview"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <Image
                                            src={activeSavedPoster}
                                            alt="BUFT Business Club membership poster"
                                            fill
                                            sizes="(min-width: 1024px) 220px, 100vw"
                                            className="object-cover"
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="sm:col-span-7">
                                <p
                                    className={`inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${canPreviewApply ? "text-[#0d4a85]" : "text-slate-600"
                                        }`}
                                >
                                    <span
                                        className={`h-1.5 w-1.5 rounded-full ${canPreviewApply ? "bg-[#0d4a85]" : "bg-slate-400"
                                            }`}
                                    />
                                    {canPreviewApply ? "Membership open" : "Registration closed"}
                                </p>

                                <h3 className="mt-3 text-xl font-semibold leading-tight text-slate-900">
                                    Join{" "}
                                    <span className="text-[#0d4a85]">BUFT Business Club</span>
                                </h3>

                                <p className="mt-2 text-xs leading-5 text-slate-500">
                                    This is the beginning of your journey with the club. We look
                                    for students who show curiosity and leadership potential.
                                </p>

                                {showPreviewCountdown && (
                                    <div className="mt-3 rounded-xl border border-[#0d4a85]/15 bg-slate-50 p-2.5">
                                        <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#0d4a85]">
                                            <Clock className="h-3 w-3" aria-hidden="true" />
                                            Closes {formatDeadlineDisplay(previewDeadlineIso)} (BST)
                                        </p>
                                        <div className="mt-2 grid grid-cols-4 gap-1.5">
                                            {[
                                                { label: "D", value: previewParts.days },
                                                { label: "H", value: previewParts.hours },
                                                { label: "M", value: previewParts.minutes },
                                                { label: "S", value: previewParts.seconds },
                                            ].map((unit) => (
                                                <div
                                                    key={unit.label}
                                                    className="rounded-lg border border-slate-200 bg-white py-1 text-center"
                                                >
                                                    <p className="font-mono text-sm font-bold leading-none tabular-nums text-[#0d4a85]">
                                                        {unit.value}
                                                    </p>
                                                    <p className="mt-0.5 text-[9px] font-semibold text-slate-500">
                                                        {unit.label}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {isOpen && isPreviewExpired && hasPreviewDeadline && (
                                    <p className="mt-3 text-[11px] font-medium text-slate-600">
                                        Deadline ended on{" "}
                                        {formatDeadlineDisplay(previewDeadlineIso)} (BST)
                                    </p>
                                )}

                                {canPreviewApply ? (
                                    <span className="mt-4 inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#0d4a85] bg-[#0d4a85] py-1 pl-4 pr-1 text-xs font-semibold text-white">
                                        Apply Now
                                        <ArrowUp
                                            className="h-6 w-6 rotate-45 rounded-full bg-white p-1 text-[#0d4a85]"
                                            aria-hidden="true"
                                        />
                                    </span>
                                ) : (
                                    <span className="mt-4 inline-flex items-center justify-center rounded-full border-2 border-slate-300 bg-slate-100 px-4 py-2 text-center text-xs font-semibold text-slate-500">
                                        waiting for open REGISTRATION IS
                                    </span>
                                )}

                                {isOpen && !previewLinkInfo.url && (
                                    <p className="mt-2 text-[11px] font-medium text-amber-700">
                                        Add a valid Form Link to enable the Apply Now button.
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>
                </div>
            )}
        </main>
    );
}
