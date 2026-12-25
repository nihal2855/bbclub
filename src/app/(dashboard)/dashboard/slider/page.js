"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    writeBatch,
} from "firebase/firestore";
import { RefreshCw } from "lucide-react";
import { db } from "@/lib/firebase";

const MAX_FILE_SIZE_MB = 5;
const MAX_DIMENSION = 1600;
const WEBP_QUALITY = 0.85;

function formatFileSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function compressImage(file) {
    if (file.type === "image/gif" || file.type === "image/svg+xml") {
        return file;
    }

    const bitmapUrl = URL.createObjectURL(file);
    try {
        const img = await new Promise((resolve, reject) => {
            const el = new window.Image();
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
            canvas.toBlob(resolve, "image/webp", WEBP_QUALITY)
        );
        if (!blob || blob.size >= file.size) return file;

        const baseName = file.name.replace(/\.[^.]+$/, "") || "slider";
        return new File([blob], `${baseName}.webp`, { type: "image/webp" });
    } catch {
        return file;
    } finally {
        URL.revokeObjectURL(bitmapUrl);
    }
}

export default function SliderUploadPage() {
    const fileInputRef = useRef(null);

    const [slides, setSlides] = useState([]);
    const [loadingSlides, setLoadingSlides] = useState(true);

    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [altText, setAltText] = useState("");
    const [orderInput, setOrderInput] = useState("");

    const [uploading, setUploading] = useState(false);
    const [busyId, setBusyId] = useState(null);
    const [refreshingCache, setRefreshingCache] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    // Subscribe to slider images in real time
    useEffect(() => {
        const q = query(collection(db, "heroSliders"), orderBy("order", "asc"));
        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {
                const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
                setSlides(list);
                setLoadingSlides(false);
            },
            (err) => {
                setMessage({
                    type: "error",
                    text: `Failed to load slider images: ${err.code || err.message}`,
                });
                setLoadingSlides(false);
            }
        );
        return () => unsubscribe();
    }, []);

    // Create and clean up local preview URL
    useEffect(() => {
        if (!selectedFile) {
            setPreviewUrl("");
            return;
        }
        const url = URL.createObjectURL(selectedFile);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [selectedFile]);

    async function revalidateSliderCache() {
        try {
            const res = await fetch("/api/revalidate-slider", { method: "POST" });
            return { ok: res.ok };
        } catch (err) {
            console.error("Failed to refresh homepage slider cache:", err);
            return { ok: false };
        }
    }

    async function handleRefreshCache() {
        if (refreshingCache) return;
        setRefreshingCache(true);
        setMessage({ type: "", text: "" });

        try {
            const result = await revalidateSliderCache();
            setMessage(
                result.ok
                    ? {
                        type: "success",
                        text: "Homepage slider cache refreshed successfully.",
                    }
                    : {
                        type: "error",
                        text: "Failed to refresh homepage slider cache. Please try again.",
                    }
            );
        } finally {
            setRefreshingCache(false);
        }
    }

    function handleFileChange(e) {
        setMessage({ type: "", text: "" });
        const file = e.target.files?.[0];
        if (!file) {
            setSelectedFile(null);
            return;
        }

        if (!file.type.startsWith("image/")) {
            setMessage({
                type: "error",
                text: "Please select a valid image file (JPG, PNG, WebP, or AVIF).",
            });
            e.target.value = "";
            return;
        }

        if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
            setMessage({
                type: "error",
                text: `Image size must be under ${MAX_FILE_SIZE_MB} MB.`,
            });
            e.target.value = "";
            return;
        }

        setSelectedFile(file);
    }

    async function deleteFromImageKit(fileId) {
        if (!fileId) return { ok: true };
        const res = await fetch("/api/imagekit-delete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileId }),
        });
        return { ok: res.ok };
    }

    async function handleUpload(e) {
        e.preventDefault();
        setMessage({ type: "", text: "" });

        if (!selectedFile) {
            setMessage({ type: "error", text: "Please select an image first." });
            return;
        }

        const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
        if (!publicKey) {
            setMessage({
                type: "error",
                text: "NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY is not set in your .env file.",
            });
            return;
        }

        setUploading(true);
        let uploadedFileId = "";

        try {
            // 1) Compress & convert image to WebP in browser before upload
            const fileToUpload = await compressImage(selectedFile);
            const sizeNote =
                fileToUpload.size < selectedFile.size
                    ? ` (Compressed: ${formatFileSize(selectedFile.size)} → ${formatFileSize(fileToUpload.size)})`
                    : "";

            // 2) Fetch temporary upload signature from server
            const authRes = await fetch("/api/imagekit-auth", { cache: "no-store" });
            if (!authRes.ok) {
                throw new Error("Failed to get ImageKit upload signature.");
            }
            const { token, expire, signature } = await authRes.json();

            // 3) Upload optimized image directly to ImageKit
            const formData = new FormData();
            formData.append("file", fileToUpload);
            formData.append("fileName", fileToUpload.name);
            formData.append("publicKey", publicKey);
            formData.append("signature", signature);
            formData.append("expire", String(expire));
            formData.append("token", token);
            formData.append("folder", "/slider");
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

            uploadedFileId = uploadData.fileId || "";

            // 4) Determine slide order and save metadata to Firestore
            const maxOrder = slides.reduce(
                (max, s) => Math.max(max, Number(s.order) || 0),
                0
            );
            const parsedOrder = Number(orderInput);
            const finalOrder =
                orderInput.trim() !== "" && Number.isFinite(parsedOrder)
                    ? parsedOrder
                    : maxOrder + 1;

            await addDoc(collection(db, "heroSliders"), {
                imageUrl: uploadData.url,
                fileId: uploadedFileId,
                alt: altText.trim(),
                order: finalOrder,
                createdAt: serverTimestamp(),
            });

            // 5) Clear homepage cache immediately so the new slide goes live
            const cacheResult = await revalidateSliderCache();

            // 6) Reset form fields
            setSelectedFile(null);
            setAltText("");
            setOrderInput("");
            if (fileInputRef.current) fileInputRef.current.value = "";

            setMessage({
                type: "success",
                text: cacheResult.ok
                    ? `Image uploaded and saved!${sizeNote} The homepage slider cache has been updated.`
                    : `Image uploaded and saved${sizeNote}, but the homepage cache could not be refreshed. Click Refresh Cache to update.`,
            });
        } catch (err) {
            // Attempt to clean up ImageKit file if Firestore write fails
            if (uploadedFileId) {
                try {
                    await deleteFromImageKit(uploadedFileId);
                } catch {
                    // Keep the original error message visible
                }
            }
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. Please sign in as an admin or editor."
                        : err.message || "Failed to upload image.",
            });
        } finally {
            setUploading(false);
        }
    }

    async function handleMove(index, direction) {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= slides.length) return;

        setBusyId(slides[index].id);
        setMessage({ type: "", text: "" });

        try {
            const reordered = [...slides];
            [reordered[index], reordered[targetIndex]] = [
                reordered[targetIndex],
                reordered[index],
            ];

            const batch = writeBatch(db);
            reordered.forEach((slide, idx) => {
                batch.update(doc(db, "heroSliders", slide.id), { order: idx + 1 });
            });
            await batch.commit();

            const cacheResult = await revalidateSliderCache();
            if (!cacheResult.ok) {
                setMessage({
                    type: "error",
                    text: "Slide order updated, but the homepage cache could not be refreshed. Click Refresh Cache to update.",
                });
            }
        } catch (err) {
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. You cannot reorder slides."
                        : err.message || "Failed to update slide order.",
            });
        } finally {
            setBusyId(null);
        }
    }

    async function handleDelete(slide) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this slider image?"
        );
        if (!confirmed) return;

        setBusyId(slide.id);
        setMessage({ type: "", text: "" });

        try {
            await deleteDoc(doc(db, "heroSliders", slide.id));

            const cacheResult = await revalidateSliderCache();
            const cacheNote = cacheResult.ok
                ? ""
                : " However, the homepage cache could not be refreshed—please click Refresh Cache.";

            if (slide.fileId) {
                const imgResult = await deleteFromImageKit(slide.fileId);
                if (!imgResult.ok) {
                    setMessage({
                        type: "success",
                        text: `Removed from slider, but please check and delete the file manually in ImageKit.${cacheNote}`,
                    });
                    return;
                }
            }

            setMessage({
                type: "success",
                text: `Image deleted from both the slider and ImageKit.${cacheNote}`,
            });
        } catch (err) {
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. You cannot delete slides."
                        : err.message || "Failed to delete image.",
            });
        } finally {
            setBusyId(null);
        }
    }

    return (
        <main className="container mx-auto px-4 py-10 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-[#13548a] sm:text-3xl">
                        Hero Slider Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Upload and save images here to display them directly in the homepage hero slider.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        onClick={handleRefreshCache}
                        disabled={refreshingCache}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#13548a] hover:text-[#13548a] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <RefreshCw
                            className={`h-4 w-4 ${refreshingCache ? "animate-spin" : ""}`}
                            aria-hidden="true"
                        />
                        {refreshingCache ? "Refreshing..." : "Refresh Cache"}
                    </button>

                    <Link
                        href="/"
                        className="rounded-lg border border-[#13548a] px-4 py-2 text-sm font-semibold text-[#13548a] transition hover:bg-[#13548a] hover:text-white"
                    >
                        View Homepage →
                    </Link>
                </div>
            </div>

            {/* Status message */}
            {message.text && (
                <div
                    className={`mt-6 rounded-lg border px-4 py-3 text-sm ${message.type === "error"
                        ? "border-red-200 bg-red-50 text-red-700"
                        : "border-emerald-200 bg-emerald-50 text-emerald-700"
                        }`}
                >
                    {message.text}
                </div>
            )}

            {/* Upload form */}
            <form
                onSubmit={handleUpload}
                className="mt-6 rounded-xl border border-slate-200 bg-white p-6"
            >
                <h2 className="text-lg font-semibold text-slate-900">
                    Add New Slider Image
                </h2>

                <div className="mt-5 grid gap-6 md:grid-cols-2">
                    <div className="space-y-4">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Select Image (Max {MAX_FILE_SIZE_MB} MB, 16:9 recommended)
                            </label>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                disabled={uploading}
                                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-[#13548a] file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-[#0f4470]"
                            />
                            <p className="mt-1 text-xs text-slate-500">
                                Images are automatically resized (max {MAX_DIMENSION}px) and converted to WebP before upload.
                            </p>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Alt Text (Optional, for SEO)
                            </label>
                            <input
                                type="text"
                                value={altText}
                                onChange={(e) => setAltText(e.target.value)}
                                disabled={uploading}
                                placeholder="e.g. BUFT Business Club Seminar 2026"
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#13548a]"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Slide Order (Leave blank to add at the end)
                            </label>
                            <input
                                type="number"
                                min="1"
                                value={orderInput}
                                onChange={(e) => setOrderInput(e.target.value)}
                                disabled={uploading}
                                placeholder={`${slides.length + 1}`}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#13548a]"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={uploading || !selectedFile}
                            className="w-full rounded-lg bg-[#13548a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0f4470] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {uploading ? "Uploading & Saving..." : "Upload & Save Image"}
                        </button>
                    </div>

                    {/* Preview box */}
                    <div className="flex flex-col justify-center">
                        <p className="mb-1.5 text-sm font-medium text-slate-700">
                            Preview
                        </p>
                        <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50">
                            {previewUrl ? (
                                <img
                                    src={previewUrl}
                                    alt="Selected preview"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center px-4 text-center text-sm text-slate-400">
                                    Select an image to preview it here
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </form>

            {/* Current slider images */}
            <section className="mt-10">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Current Slider Images ({slides.length})
                    </h2>
                </div>

                {loadingSlides ? (
                    <p className="mt-4 text-sm text-slate-500">Loading...</p>
                ) : slides.length === 0 ? (
                    <div className="mt-4 rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                        No slider images added yet. Upload your first image using the form above.
                    </div>
                ) : (
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {slides.map((slide, index) => (
                            <div
                                key={slide.id}
                                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                            >
                                <div className="relative aspect-video w-full bg-slate-100">
                                    {slide.imageUrl && (
                                        <Image
                                            src={slide.imageUrl}
                                            alt={slide.alt || `Slider ${index + 1}`}
                                            fill
                                            sizes="(max-width: 768px) 100vw, 33vw"
                                            unoptimized
                                            className="object-cover"
                                        />
                                    )}
                                    <span className="absolute left-2 top-2 rounded-md border border-white/30 bg-[#13548a] px-2 py-0.5 text-xs font-semibold text-white">
                                        #{index + 1}
                                    </span>
                                </div>

                                <div className="flex flex-col gap-3 p-3.5">
                                    <p className="truncate text-sm text-slate-700">
                                        {slide.alt || "No alt text"}
                                    </p>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleMove(index, -1)}
                                            disabled={index === 0 || busyId !== null}
                                            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-[#13548a] hover:text-[#13548a] disabled:cursor-not-allowed disabled:opacity-40"
                                            title="Move Up"
                                        >
                                            ↑ Up
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleMove(index, 1)}
                                            disabled={
                                                index === slides.length - 1 || busyId !== null
                                            }
                                            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-[#13548a] hover:text-[#13548a] disabled:cursor-not-allowed disabled:opacity-40"
                                            title="Move Down"
                                        >
                                            ↓ Down
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(slide)}
                                            disabled={busyId !== null}
                                            className="ml-auto rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            {busyId === slide.id ? "Deleting..." : "Delete"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}
