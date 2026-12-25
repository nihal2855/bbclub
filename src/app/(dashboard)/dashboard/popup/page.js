"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    ExternalLink,
    ImagePlus,
    Link2,
    Loader2,
    Save,
    Trash2,
    X,
} from "lucide-react";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

const MAX_UPLOAD_MB = 10;
const MAX_DIMENSION = 1600;
const ALLOWED_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
]);

function validateLinkUrl(raw = "") {
    const value = String(raw).trim();
    if (!value) return { valid: true, value: "" };
    if (/^https?:\/\//i.test(value)) return { valid: true, value };
    if (value.startsWith("/") && !value.startsWith("//")) {
        return { valid: true, value };
    }
    return { valid: false, value };
}

function getFileExtension(file) {
    if (file.type === "image/webp") return "webp";
    if (file.type === "image/png") return "png";
    if (file.type === "image/gif") return "gif";
    return "jpg";
}

async function compressImage(file) {
    // Keep animated GIFs intact
    if (file.type === "image/gif") return file;

    const bitmapUrl = URL.createObjectURL(file);
    try {
        const img = await new Promise((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error("Could not read image."));
            el.src = bitmapUrl;
        });

        let { width, height } = img;
        if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
            const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return file;

        ctx.drawImage(img, 0, 0, width, height);

        const blob = await new Promise((resolve) =>
            canvas.toBlob(resolve, "image/webp", 0.85)
        );
        if (!blob || blob.size >= file.size) return file;

        const baseName = file.name.replace(/\.[^.]+$/, "") || "popup";
        return new File([blob], `${baseName}.webp`, { type: "image/webp" });
    } catch {
        return file;
    } finally {
        URL.revokeObjectURL(bitmapUrl);
    }
}

async function uploadToImageKit(file, idToken) {
    const authRes = await fetch("/api/imagekit-auth", {
        cache: "no-store",
        headers: idToken ? { Authorization: `Bearer ${idToken}` } : undefined,
    });

    if (!authRes.ok) {
        throw new Error("Failed to get ImageKit upload signature.");
    }

    const authData = await authRes.json();
    const publicKey =
        authData.publicKey || process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;

    if (!publicKey || !authData.signature || !authData.token || !authData.expire) {
        throw new Error(
            "ImageKit auth response missing publicKey (check NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY)."
        );
    }

    const ext = getFileExtension(file);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("fileName", `popup-${Date.now()}.${ext}`);
    formData.append("folder", "/bbc/popup");
    formData.append("useUniqueFileName", "true");
    formData.append("publicKey", publicKey);
    formData.append("signature", authData.signature);
    formData.append("expire", String(authData.expire));
    formData.append("token", authData.token);

    const uploadRes = await fetch(
        "https://upload.imagekit.io/api/v1/files/upload",
        {
            method: "POST",
            body: formData,
        }
    );

    const uploadData = await uploadRes.json().catch(() => ({}));
    if (!uploadRes.ok || !uploadData?.url) {
        throw new Error(uploadData?.message || "ImageKit upload failed.");
    }

    return {
        url: uploadData.url,
        fileId: uploadData.fileId || "",
    };
}

async function deleteFromImageKit(fileId, idToken) {
    if (!fileId) return;
    try {
        await fetch("/api/imagekit-delete", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
            },
            body: JSON.stringify({ fileId }),
        });
    } catch (err) {
        console.error("Failed to delete old ImageKit popup image:", err);
    }
}

export default function DashboardPopupPage() {
    const { user, profile, role, loading, isAdmin, isEditor, isAdminOrEditor } =
        useAuth();

    const resolvedRole = String(role || profile?.role || "reader").toLowerCase();
    const canManageContent = Boolean(
        isAdminOrEditor ||
        isAdmin ||
        isEditor ||
        resolvedRole === "admin" ||
        resolvedRole === "editor"
    );

    const fileInputRef = useRef(null);

    const [loadingDoc, setLoadingDoc] = useState(true);
    const [saving, setSaving] = useState(false);

    const [isEnabled, setIsEnabled] = useState(false);
    const [savedImage, setSavedImage] = useState("");
    const [savedFileId, setSavedFileId] = useState("");
    const [linkUrl, setLinkUrl] = useState("");

    const [pendingFile, setPendingFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [removeSavedImage, setRemoveSavedImage] = useState(false);

    const [errorMsg, setErrorMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    useEffect(() => {
        if (!pendingFile) {
            setPreviewUrl("");
            return;
        }
        const objectUrl = URL.createObjectURL(pendingFile);
        setPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [pendingFile]);

    useEffect(() => {
        if (loading || !user || !user.emailVerified || !canManageContent) {
            setLoadingDoc(false);
            return;
        }

        let active = true;

        async function loadPopup() {
            setLoadingDoc(true);
            setErrorMsg("");
            try {
                const snap = await getDoc(doc(db, "popup", "main"));
                if (!active) return;

                if (snap.exists()) {
                    const data = snap.data() || {};
                    setIsEnabled(Boolean(data.isEnabled));
                    setSavedImage(typeof data.image === "string" ? data.image : "");
                    setSavedFileId(
                        typeof data.imageFileId === "string" ? data.imageFileId : ""
                    );
                    setLinkUrl(typeof data.linkUrl === "string" ? data.linkUrl : "");
                }
            } catch (err) {
                console.error("Failed to load popup settings:", err);
                if (active) setErrorMsg("Failed to load popup settings.");
            } finally {
                if (active) setLoadingDoc(false);
            }
        }

        loadPopup();

        return () => {
            active = false;
        };
    }, [loading, user, canManageContent]);

    const activePreviewImage =
        previewUrl || (!removeSavedImage ? savedImage : "");

    const handleFileChange = (event) => {
        setErrorMsg("");
        setSuccessMsg("");
        const file = event.target.files?.[0];
        if (!file) return;

        if (!ALLOWED_TYPES.has(file.type)) {
            setErrorMsg("Please choose a JPG, PNG, WebP, or GIF image.");
            event.target.value = "";
            return;
        }

        if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
            setErrorMsg(`Image must be smaller than ${MAX_UPLOAD_MB} MB.`);
            event.target.value = "";
            return;
        }

        setPendingFile(file);
        setRemoveSavedImage(false);
    };

    const handleRemoveImage = () => {
        setErrorMsg("");
        setSuccessMsg("");
        setPendingFile(null);
        setRemoveSavedImage(true);
        setIsEnabled(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleSave = async (event) => {
        event.preventDefault();
        if (!user || saving) return;

        setErrorMsg("");
        setSuccessMsg("");

        const linkCheck = validateLinkUrl(linkUrl);
        if (!linkCheck.valid) {
            setErrorMsg(
                "URL must start with https://, http://, or / (or leave it blank)."
            );
            return;
        }

        const willHaveImage =
            Boolean(pendingFile) || (Boolean(savedImage) && !removeSavedImage);

        if (isEnabled && !willHaveImage) {
            setErrorMsg("Please upload a popup image before turning the switch ON.");
            return;
        }

        setSaving(true);
        let uploaded = null;
        let idToken = "";

        try {
            idToken = await user.getIdToken();

            if (pendingFile) {
                const optimized = await compressImage(pendingFile);
                uploaded = await uploadToImageKit(optimized, idToken);
            }

            const nextImage = uploaded
                ? uploaded.url
                : removeSavedImage
                    ? ""
                    : savedImage;
            const nextFileId = uploaded
                ? uploaded.fileId
                : removeSavedImage
                    ? ""
                    : savedFileId;

            const previousFileId = savedFileId;

            await setDoc(
                doc(db, "popup", "main"),
                {
                    isEnabled: Boolean(isEnabled && nextImage),
                    image: nextImage,
                    imageFileId: nextFileId,
                    linkUrl: linkCheck.value,
                    updatedAt: serverTimestamp(),
                },
                { merge: true }
            );

            // Delete old ImageKit file only after Firestore save succeeds
            if (
                previousFileId &&
                (uploaded || removeSavedImage) &&
                previousFileId !== nextFileId
            ) {
                await deleteFromImageKit(previousFileId, idToken);
            }

            setSavedImage(nextImage);
            setSavedFileId(nextFileId);
            setLinkUrl(linkCheck.value);
            setPendingFile(null);
            setRemoveSavedImage(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            // Revalidate homepage cache
            const revalRes = await fetch("/api/revalidate-popup", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${idToken}`,
                },
            });

            if (revalRes.ok) {
                setSuccessMsg(
                    "Popup saved and homepage cache refreshed successfully."
                );
            } else {
                setSuccessMsg(
                    "Popup saved to Firestore, but homepage cache refresh failed."
                );
            }
        } catch (err) {
            console.error("Failed to save popup:", err);

            // Avoid leaving an orphaned image in ImageKit if Firestore write fails
            if (uploaded?.fileId) {
                await deleteFromImageKit(uploaded.fileId, idToken);
            }

            setErrorMsg(err?.message || "Failed to save popup settings.");
        } finally {
            setSaving(false);
        }
    };

    if (loading || loadingDoc) {
        return (
            <main className="container mx-auto flex min-h-[50vh] items-center justify-center px-4 py-12">
                <Loader2
                    className="h-7 w-7 animate-spin text-[#0d4a85]"
                    aria-label="Loading"
                />
            </main>
        );
    }

    if (!canManageContent) {
        return (
            <main className="container mx-auto px-4 py-12 sm:px-6">
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
                    Only Admins and Editors can manage the homepage popup.
                </div>
            </main>
        );
    }

    return (
        <main className="container mx-auto px-4 py-10 sm:px-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0d4a85] hover:underline"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        Back to Dashboard
                    </Link>

                    <div className="mt-2 flex flex-wrap items-center gap-3">
                        <h1 className="text-2xl font-bold text-[#0d4a85] sm:text-3xl">
                            Homepage Popup
                        </h1>
                        <span
                            className={`rounded-full border px-3 py-0.5 text-xs font-semibold uppercase tracking-wide ${isEnabled
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                    : "border-slate-200 bg-slate-100 text-slate-600"
                                }`}
                        >
                            {isEnabled ? "ON" : "OFF"}
                        </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-600">
                        Manage the single popup shown once per visit on the homepage.
                    </p>
                </div>

                <Link
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#0d4a85] px-4 py-2 text-sm font-semibold text-[#0d4a85] transition hover:bg-[#0d4a85] hover:text-white"
                >
                    View Homepage
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </Link>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-12">
                {/* Form */}
                <form
                    onSubmit={handleSave}
                    className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7"
                >
                    {/* ON/OFF Switch */}
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5">
                        <div>
                            <p className="text-sm font-semibold text-slate-900">
                                Popup Status
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                                {isEnabled
                                    ? "ON — Popup will appear on the homepage."
                                    : "OFF — Popup is hidden from visitors."}
                            </p>
                        </div>

                        <button
                            type="button"
                            role="switch"
                            aria-checked={isEnabled}
                            aria-label="Toggle homepage popup"
                            onClick={() => {
                                setErrorMsg("");
                                setSuccessMsg("");
                                setIsEnabled((prev) => !prev);
                            }}
                            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 ${isEnabled
                                    ? "border-[#0d4a85] bg-[#0d4a85]"
                                    : "border-slate-300 bg-slate-200"
                                }`}
                        >
                            <span
                                className={`inline-block h-5 w-5 rounded-full bg-white transition-transform duration-200 ${isEnabled ? "translate-x-6" : "translate-x-1"
                                    }`}
                            />
                        </button>
                    </div>

                    {/* Image Upload */}
                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <label
                                htmlFor="popup-image-input"
                                className="block text-sm font-semibold text-slate-900"
                            >
                                Popup Image
                            </label>
                            <span className="rounded-md border border-[#0d4a85]/20 bg-[#0d4a85]/5 px-2.5 py-0.5 text-[11px] font-semibold text-[#0d4a85]">
                                Image Size: 1280 x 770 PX
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            Recommended image size:{" "}
                            <span className="font-semibold text-slate-700">
                                1280 x 770 PX
                            </span>
                            . JPG, PNG, WebP, or GIF (max {MAX_UPLOAD_MB} MB).
                            Automatically compressed on upload.
                        </p>

                        <input
                            ref={fileInputRef}
                            id="popup-image-input"
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            onChange={handleFileChange}
                            className="sr-only"
                        />

                        <div className="mt-3 flex flex-wrap items-center gap-3">
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#0d4a85]/30 bg-[#0d4a85]/5 px-4 py-2.5 text-sm font-semibold text-[#0d4a85] transition hover:border-[#0d4a85] hover:bg-[#0d4a85]/10"
                            >
                                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                                {activePreviewImage ? "Change Image" : "Upload Image"}
                            </button>

                            {activePreviewImage && (
                                <button
                                    type="button"
                                    onClick={handleRemoveImage}
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                                >
                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    Remove
                                </button>
                            )}
                        </div>

                        {pendingFile && (
                            <p className="mt-2 text-xs text-slate-500">
                                Selected (unsaved): {pendingFile.name}
                            </p>
                        )}
                    </div>

                    {/* URL Input */}
                    <div>
                        <label
                            htmlFor="popup-url-input"
                            className="block text-sm font-semibold text-slate-900"
                        >
                            Redirect URL{" "}
                            <span className="font-normal text-slate-400">(optional)</span>
                        </label>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Opens when a visitor clicks the popup image. Example:{" "}
                            <span className="font-mono">https://...</span> or{" "}
                            <span className="font-mono">/membership</span>.
                        </p>

                        <div className="relative mt-2.5">
                            <Link2
                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                                aria-hidden="true"
                            />
                            <input
                                id="popup-url-input"
                                type="text"
                                value={linkUrl}
                                onChange={(e) => {
                                    setErrorMsg("");
                                    setSuccessMsg("");
                                    setLinkUrl(e.target.value);
                                }}
                                placeholder="https://example.com or /membership"
                                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-[#0d4a85] focus:ring-2 focus:ring-[#0d4a85]/15"
                            />
                        </div>
                    </div>

                    {/* Alerts */}
                    {errorMsg && (
                        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{errorMsg}</span>
                        </div>
                    )}

                    {successMsg && (
                        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{successMsg}</span>
                        </div>
                    )}

                    {/* Submit */}
                    <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0d4a85] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#093866] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? (
                                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            ) : (
                                <Save className="h-4 w-4" aria-hidden="true" />
                            )}
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>

                {/* Live Preview */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="text-base font-bold text-slate-900">
                            Live Preview
                        </h2>
                        <span className="text-xs font-medium text-slate-500">
                            Homepage Modal
                        </span>
                    </div>

                    <div className="mt-4 flex min-h-[260px] items-center justify-center rounded-xl border border-slate-200 bg-slate-900/60 p-4 backdrop-blur-sm">
                        {activePreviewImage ? (
                            <div className="relative w-full max-w-sm overflow-hidden rounded-xl bg-white shadow-lg">
                                <span
                                    aria-hidden="true"
                                    className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0d4a85] shadow-md"
                                >
                                    <X className="h-4 w-4" />
                                </span>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={activePreviewImage}
                                    alt="Popup preview"
                                    className="block h-auto max-h-80 w-full object-contain"
                                />
                            </div>
                        ) : (
                            <div className="text-center text-xs text-white/85">
                                <p>Upload an image to preview the popup here.</p>
                                <p className="mt-1 text-[11px] text-white/65">
                                    Image Size: 1280 x 770 PX
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                        <p>
                            <span className="font-semibold text-slate-800">Status:</span>{" "}
                            {isEnabled ? "Visible to new sessions" : "Hidden"}
                        </p>
                        <p className="break-all">
                            <span className="font-semibold text-slate-800">Click URL:</span>{" "}
                            {linkUrl.trim() || "None (image only)"}
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}
