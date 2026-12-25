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
    updateDoc,
    writeBatch,
} from "firebase/firestore";
import { Check, Handshake, Pencil, RefreshCw, X } from "lucide-react";
import { db } from "@/lib/firebase";

const MAX_FILE_SIZE_MB = 5;
const MAX_DIMENSION = 800;
const WEBP_QUALITY = 0.85;

function formatFileSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function compressImage(file) {
    if (
        file.type === "image/gif" ||
        file.type === "image/svg+xml" ||
        /\.svg$/i.test(file.name)
    ) {
        return file;
    }

    const bitmapUrl = URL.createObjectURL(file);
    try {
        const img = await new window.Image();
        await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = () => reject(new Error("Could not read image."));
            img.src = bitmapUrl;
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

        const baseName = file.name.replace(/\.[^.]+$/, "") || "partner";
        return new File([blob], `${baseName}.webp`, { type: "image/webp" });
    } catch {
        return file;
    } finally {
        URL.revokeObjectURL(bitmapUrl);
    }
}

export default function PartnersManagementPage() {
    const fileInputRef = useRef(null);

    const [partners, setPartners] = useState([]);
    const [loadingPartners, setLoadingPartners] = useState(true);

    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [partnerName, setPartnerName] = useState("");
    const [orderInput, setOrderInput] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [editingName, setEditingName] = useState("");

    const [uploading, setUploading] = useState(false);
    const [busyId, setBusyId] = useState(null);
    const [refreshingCache, setRefreshingCache] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    // Subscribe to partners in real time
    useEffect(() => {
        const q = query(collection(db, "partners"), orderBy("order", "asc"));
        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {
                const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
                setPartners(list);
                setLoadingPartners(false);
            },
            (err) => {
                setMessage({
                    type: "error",
                    text: `Failed to load partners: ${err.code || err.message}`,
                });
                setLoadingPartners(false);
            }
        );
        return () => unsubscribe();
    }, []);

    // Create and clean up local logo preview URL
    useEffect(() => {
        if (!selectedFile) {
            setPreviewUrl("");
            return;
        }
        const url = URL.createObjectURL(selectedFile);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [selectedFile]);

    async function revalidatePartnersCache() {
        try {
            const res = await fetch("/api/revalidate-partners", { method: "POST" });
            return { ok: res.ok };
        } catch (err) {
            console.error("Failed to refresh homepage partners cache:", err);
            return { ok: false };
        }
    }

    async function handleRefreshCache() {
        if (refreshingCache) return;
        setRefreshingCache(true);
        setMessage({ type: "", text: "" });

        try {
            const result = await revalidatePartnersCache();
            setMessage(
                result.ok
                    ? {
                        type: "success",
                        text: "Homepage partners cache refreshed successfully.",
                    }
                    : {
                        type: "error",
                        text: "Failed to refresh homepage partners cache. Please try again.",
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
                text: "Please select a valid image file (PNG, SVG, JPG, WebP, or AVIF).",
            });
            e.target.value = "";
            return;
        }

        if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
            setMessage({
                type: "error",
                text: `Logo size must be under ${MAX_FILE_SIZE_MB} MB.`,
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

        const cleanName = partnerName.trim();
        if (!cleanName) {
            setMessage({ type: "error", text: "Please enter the partner name." });
            return;
        }

        if (!selectedFile) {
            setMessage({ type: "error", text: "Please select a logo image first." });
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
            // 1) Compress & convert logo to WebP in browser (skips SVG & GIF)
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

            // 3) Upload optimized logo directly to ImageKit under /partners
            const formData = new FormData();
            formData.append("file", fileToUpload);
            formData.append("fileName", fileToUpload.name);
            formData.append("publicKey", publicKey);
            formData.append("signature", signature);
            formData.append("expire", String(expire));
            formData.append("token", token);
            formData.append("folder", "/partners");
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

            // 4) Determine order and save partner metadata to Firestore
            const maxOrder = partners.reduce(
                (max, item) => Math.max(max, Number(item.order) || 0),
                0
            );
            const parsedOrder = Number(orderInput);
            const finalOrder =
                orderInput.trim() !== "" && Number.isFinite(parsedOrder)
                    ? parsedOrder
                    : maxOrder + 1;

            await addDoc(collection(db, "partners"), {
                name: cleanName,
                logoUrl: uploadData.url,
                fileId: uploadedFileId,
                order: finalOrder,
                createdAt: serverTimestamp(),
            });

            // 5) Clear homepage cache immediately so the new partner goes live
            const cacheResult = await revalidatePartnersCache();

            // 6) Reset form fields
            setSelectedFile(null);
            setPartnerName("");
            setOrderInput("");
            if (fileInputRef.current) fileInputRef.current.value = "";

            setMessage({
                type: "success",
                text: cacheResult.ok
                    ? `Partner logo uploaded and saved!${sizeNote} The homepage partners cache has been updated.`
                    : `Partner logo uploaded and saved${sizeNote}, but the homepage cache could not be refreshed. Click Refresh Cache to update.`,
            });
        } catch (err) {
            // Clean up ImageKit file if Firestore write fails
            if (uploadedFileId) {
                try {
                    await deleteFromImageKit(uploadedFileId);
                } catch {
                    // Keep original error message visible
                }
            }
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. Please sign in as an admin or editor."
                        : err.message || "Failed to upload partner logo.",
            });
        } finally {
            setUploading(false);
        }
    }

    function startEditName(partner) {
        setMessage({ type: "", text: "" });
        setEditingId(partner.id);
        setEditingName(partner.name || "");
    }

    function cancelEditName() {
        setEditingId(null);
        setEditingName("");
    }

    async function handleSaveName(partner) {
        const cleanName = editingName.trim();
        if (!cleanName) {
            setMessage({ type: "error", text: "Partner name cannot be empty." });
            return;
        }

        if (cleanName === partner.name) {
            cancelEditName();
            return;
        }

        setBusyId(partner.id);
        setMessage({ type: "", text: "" });

        try {
            await updateDoc(doc(db, "partners", partner.id), {
                name: cleanName,
                updatedAt: serverTimestamp(),
            });

            const cacheResult = await revalidatePartnersCache();
            cancelEditName();

            setMessage({
                type: "success",
                text: cacheResult.ok
                    ? "Partner name updated and homepage cache refreshed."
                    : "Partner name updated, but the homepage cache could not be refreshed. Click Refresh Cache to update.",
            });
        } catch (err) {
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. You cannot edit partners."
                        : err.message || "Failed to update partner name.",
            });
        } finally {
            setBusyId(null);
        }
    }

    async function handleMove(index, direction) {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= partners.length) return;

        setBusyId(partners[index].id);
        setMessage({ type: "", text: "" });

        try {
            const reordered = [...partners];
            [reordered[index], reordered[targetIndex]] = [
                reordered[targetIndex],
                reordered[index],
            ];

            const batch = writeBatch(db);
            reordered.forEach((partner, idx) => {
                batch.update(doc(db, "partners", partner.id), { order: idx + 1 });
            });
            await batch.commit();

            const cacheResult = await revalidatePartnersCache();
            if (!cacheResult.ok) {
                setMessage({
                    type: "error",
                    text: "Partner order updated, but the homepage cache could not be refreshed. Click Refresh Cache to update.",
                });
            }
        } catch (err) {
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. You cannot reorder partners."
                        : err.message || "Failed to update partner order.",
            });
        } finally {
            setBusyId(null);
        }
    }

    async function handleDelete(partner) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${partner.name || "this partner"}"?`
        );
        if (!confirmed) return;

        setBusyId(partner.id);
        setMessage({ type: "", text: "" });

        try {
            await deleteDoc(doc(db, "partners", partner.id));

            if (editingId === partner.id) {
                cancelEditName();
            }

            const cacheResult = await revalidatePartnersCache();
            const cacheNote = cacheResult.ok
                ? ""
                : " However, the homepage cache could not be refreshed—please click Refresh Cache.";

            if (partner.fileId) {
                const imgResult = await deleteFromImageKit(partner.fileId);
                if (!imgResult.ok) {
                    setMessage({
                        type: "success",
                        text: `Removed from partners, but please check and delete the file manually in ImageKit.${cacheNote}`,
                    });
                    return;
                }
            }

            setMessage({
                type: "success",
                text: `Partner deleted from both the list and ImageKit.${cacheNote}`,
            });
        } catch (err) {
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. You cannot delete partners."
                        : err.message || "Failed to delete partner.",
            });
        } finally {
            setBusyId(null);
        }
    }

    return (
        <main className="container mx-auto px-4 py-10 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-[#0d4a85] sm:text-3xl">
                        Partners Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Upload and manage partner logos displayed in the homepage Partners
                        section.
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
                        href="/#partners"
                        className="rounded-lg border border-[#0d4a85] px-4 py-2 text-sm font-semibold text-[#0d4a85] transition hover:bg-[#0d4a85] hover:text-white"
                    >
                        View Section →
                    </Link>
                </div>
            </div>

            {/* Status message */}
            {message.text && (
                <div
                    role={message.type === "error" ? "alert" : "status"}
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
                    Add New Partner Logo
                </h2>

                <div className="mt-5 grid gap-6 md:grid-cols-2">
                    <div className="space-y-4">
                        <div>
                            <label
                                htmlFor="partner-name"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Partner Name (Used for Alt Text)
                            </label>
                            <input
                                id="partner-name"
                                type="text"
                                required
                                value={partnerName}
                                onChange={(e) => setPartnerName(e.target.value)}
                                disabled={uploading}
                                placeholder="e.g. Acme Corporation"
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#0d4a85]"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="partner-logo"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Select Logo (Max {MAX_FILE_SIZE_MB} MB, transparent PNG or SVG
                                recommended)
                            </label>
                            <input
                                id="partner-logo"
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                disabled={uploading}
                                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-[#0d4a85] file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-[#093866]"
                            />
                            <p className="mt-1 text-xs text-slate-500">
                                PNG, JPG &amp; WebP logos are automatically resized (max{" "}
                                {MAX_DIMENSION}px) and converted to WebP before upload. SVG
                                &amp; GIF files are kept as-is.
                            </p>
                        </div>

                        <div>
                            <label
                                htmlFor="partner-order"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Display Order (Leave blank to add at the end)
                            </label>
                            <input
                                id="partner-order"
                                type="number"
                                min="1"
                                value={orderInput}
                                onChange={(e) => setOrderInput(e.target.value)}
                                disabled={uploading}
                                placeholder={`${partners.length + 1}`}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#0d4a85]"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={uploading || !selectedFile || !partnerName.trim()}
                            className="w-full cursor-pointer rounded-lg bg-[#0d4a85] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#093866] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {uploading ? "Uploading & Saving..." : "Upload & Save Partner"}
                        </button>
                    </div>

                    {/* Live pill preview matching the homepage Partners design */}
                    <div className="flex flex-col justify-center">
                        <p className="mb-1.5 text-sm font-medium text-slate-700">
                            Preview (Homepage Style)
                        </p>
                        <div className="flex min-h-[180px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-8">
                            <div className="flex h-20 w-56 items-center justify-center rounded-full bg-[#0d4a85]/5 px-6 grayscale transition duration-300 hover:bg-[#0d4a85]/10 hover:grayscale-0">
                                {previewUrl ? (
                                    <img
                                        src={previewUrl}
                                        alt={partnerName.trim() || "Partner logo preview"}
                                        className="h-12 w-full object-contain"
                                    />
                                ) : (
                                    <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                        <Handshake className="h-5 w-5" aria-hidden="true" />
                                        {partnerName.trim() || "Logo Preview"}
                                    </span>
                                )}
                            </div>
                            <p className="mt-3 text-xs text-slate-400">
                                Hover over the pill to preview color mode
                            </p>
                        </div>
                    </div>
                </div>
            </form>

            {/* Current partners */}
            <section className="mt-10">
                <h2 className="text-lg font-semibold text-slate-900">
                    Current Partners ({partners.length})
                </h2>

                {loadingPartners ? (
                    <p className="mt-4 text-sm text-slate-500">Loading...</p>
                ) : partners.length === 0 ? (
                    <div className="mt-4 rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                        No partner logos added yet. Upload your first logo using the form
                        above.
                    </div>
                ) : (
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {partners.map((partner, index) => {
                            const isEditing = editingId === partner.id;
                            const isBusy = busyId === partner.id;

                            return (
                                <div
                                    key={partner.id}
                                    className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                                >
                                    <div className="relative flex h-36 w-full items-center justify-center border-b border-slate-100 bg-slate-50 px-6">
                                        <div className="flex h-20 w-52 items-center justify-center rounded-full bg-[#0d4a85]/5 px-6">
                                            {partner.logoUrl ? (
                                                <div className="relative h-12 w-full">
                                                    <Image
                                                        src={partner.logoUrl}
                                                        alt={partner.name || `Partner ${index + 1}`}
                                                        fill
                                                        sizes="208px"
                                                        unoptimized
                                                        className="object-contain"
                                                    />
                                                </div>
                                            ) : (
                                                <Handshake
                                                    className="h-6 w-6 text-slate-500"
                                                    aria-hidden="true"
                                                />
                                            )}
                                        </div>
                                        <span className="absolute left-2 top-2 rounded-md border border-white/30 bg-[#0d4a85] px-2 py-0.5 text-xs font-semibold text-white">
                                            #{index + 1}
                                        </span>
                                    </div>

                                    <div className="flex flex-col gap-3 p-3.5">
                                        {isEditing ? (
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="text"
                                                    value={editingName}
                                                    onChange={(e) => setEditingName(e.target.value)}
                                                    disabled={isBusy}
                                                    aria-label="Edit partner name"
                                                    className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-sm outline-none focus:border-[#0d4a85]"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => handleSaveName(partner)}
                                                    disabled={isBusy}
                                                    aria-label="Save partner name"
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-[#0d4a85] text-white transition hover:bg-[#093866] disabled:opacity-50"
                                                >
                                                    <Check className="h-4 w-4" aria-hidden="true" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={cancelEditName}
                                                    disabled={isBusy}
                                                    aria-label="Cancel editing"
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                                >
                                                    <X className="h-4 w-4" aria-hidden="true" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="truncate text-sm font-medium text-slate-800">
                                                    {partner.name || "Unnamed Partner"}
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => startEditName(partner)}
                                                    disabled={busyId !== null}
                                                    title="Edit name"
                                                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    <Pencil className="h-3 w-3" aria-hidden="true" />
                                                    Edit
                                                </button>
                                            </div>
                                        )}

                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => handleMove(index, -1)}
                                                disabled={index === 0 || busyId !== null}
                                                className="cursor-pointer rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                                title="Move Up"
                                            >
                                                ↑ Up
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleMove(index, 1)}
                                                disabled={
                                                    index === partners.length - 1 || busyId !== null
                                                }
                                                className="cursor-pointer rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                                title="Move Down"
                                            >
                                                ↓ Down
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(partner)}
                                                disabled={busyId !== null}
                                                className="ml-auto cursor-pointer rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                {isBusy ? "Working..." : "Delete"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>
        </main>
    );
}
