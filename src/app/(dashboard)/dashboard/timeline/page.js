"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Inter } from "next/font/google";
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    serverTimestamp,
    updateDoc,
    writeBatch,
} from "firebase/firestore";
import { AlertCircle, History, Pencil, RefreshCw, Trash2, X } from "lucide-react";
import { db } from "@/lib/firebase";

const inter = Inter({ subsets: ["latin"], display: "swap" });
const MAX_TEXT_LENGTH = 300;

const inputClass = `${inter.className} w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 caret-[#0d4a85] [color-scheme:light] placeholder:font-normal placeholder:text-slate-400 transition-colors focus:border-[#0d4a85] focus:outline-none focus:ring-2 focus:ring-[#0d4a85]/20 disabled:cursor-not-allowed disabled:bg-slate-50`;

function sortTimelineItems(list) {
    return [...list].sort((a, b) => {
        const orderDiff = (Number(a.order) || 0) - (Number(b.order) || 0);
        if (orderDiff !== 0) return orderDiff;
        return String(a.year || "").localeCompare(String(b.year || ""));
    });
}

export default function TimelineManagementPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    // Add form state
    const [year, setYear] = useState("");
    const [title, setTitle] = useState("");
    const [text, setText] = useState("");
    const [orderInput, setOrderInput] = useState("");

    // Edit modal state
    const [editingItem, setEditingItem] = useState(null);
    const [editYear, setEditYear] = useState("");
    const [editTitle, setEditTitle] = useState("");
    const [editText, setEditText] = useState("");
    const [editOrder, setEditOrder] = useState("");
    const [editError, setEditError] = useState("");
    const [savingEdit, setSavingEdit] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [busyId, setBusyId] = useState(null);
    const [refreshingCache, setRefreshingCache] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    // Subscribe to timeline items and sort client-side so docs without order remain visible
    useEffect(() => {
        const unsubscribe = onSnapshot(
            collection(db, "timeline"),
            (snapshot) => {
                const list = snapshot.docs.map((docSnap) => ({
                    id: docSnap.id,
                    ...docSnap.data(),
                }));
                setItems(sortTimelineItems(list));
                setLoading(false);
            },
            (err) => {
                setMessage({
                    type: "error",
                    text: `Failed to load timeline items: ${err.code || err.message}`,
                });
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, []);

    // Close Edit modal on Escape and lock background scroll
    useEffect(() => {
        if (!editingItem) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        function handleKeyDown(event) {
            if (event.key === "Escape" && !savingEdit) {
                setEditingItem(null);
                setEditError("");
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [editingItem, savingEdit]);

    async function revalidateTimelineCache() {
        try {
            const res = await fetch("/api/revalidate-timeline", { method: "POST" });
            return { ok: res.ok };
        } catch (err) {
            console.error("Failed to refresh timeline cache:", err);
            return { ok: false };
        }
    }

    async function handleRefreshCache() {
        if (refreshingCache) return;
        setRefreshingCache(true);
        setMessage({ type: "", text: "" });

        try {
            const result = await revalidateTimelineCache();
            setMessage(
                result.ok
                    ? {
                        type: "success",
                        text: "Timeline cache refreshed successfully.",
                    }
                    : {
                        type: "error",
                        text: "Failed to refresh timeline cache. Please try again.",
                    }
            );
        } finally {
            setRefreshingCache(false);
        }
    }

    async function handleAdd(event) {
        event.preventDefault();
        setMessage({ type: "", text: "" });

        const cleanYear = year.trim();
        const cleanTitle = title.trim();
        const cleanText = text.trim();

        if (!cleanYear || !cleanTitle || !cleanText) {
            setMessage({
                type: "error",
                text: "Year, title, and description are all required.",
            });
            return;
        }

        if (cleanText.length > MAX_TEXT_LENGTH) {
            setMessage({
                type: "error",
                text: `Description must be ${MAX_TEXT_LENGTH} characters or fewer.`,
            });
            return;
        }

        const maxOrder = items.reduce(
            (max, item) => Math.max(max, Number(item.order) || 0),
            0
        );
        const parsedOrder = Number(orderInput);
        const finalOrder =
            orderInput.trim() !== "" && Number.isFinite(parsedOrder) && parsedOrder >= 1
                ? parsedOrder
                : maxOrder + 1;

        setSubmitting(true);
        try {
            await addDoc(collection(db, "timeline"), {
                year: cleanYear,
                title: cleanTitle,
                text: cleanText,
                order: finalOrder,
                createdAt: serverTimestamp(),
            });

            const cacheResult = await revalidateTimelineCache();

            setYear("");
            setTitle("");
            setText("");
            setOrderInput("");

            setMessage({
                type: "success",
                text: cacheResult.ok
                    ? "Milestone added and timeline cache refreshed."
                    : "Milestone added, but the cache could not be refreshed. Click Refresh Cache to update.",
            });
        } catch (err) {
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. Please sign in as an admin or editor."
                        : err.message || "Failed to add milestone.",
            });
        } finally {
            setSubmitting(false);
        }
    }

    function openEditModal(item) {
        setMessage({ type: "", text: "" });
        setEditError("");
        setEditingItem(item);
        setEditYear(String(item.year ?? ""));
        setEditTitle(item.title || "");
        setEditText(item.text || "");
        setEditOrder(item.order !== undefined ? String(item.order) : "");
    }

    function closeEditModal() {
        if (savingEdit) return;
        setEditingItem(null);
        setEditError("");
    }

    async function handleSaveEdit(event) {
        event.preventDefault();
        if (!editingItem || savingEdit) return;

        setEditError("");
        const cleanYear = editYear.trim();
        const cleanTitle = editTitle.trim();
        const cleanText = editText.trim();
        const parsedOrder = Number(editOrder);

        if (!cleanYear || !cleanTitle || !cleanText) {
            setEditError("Year, title, and description are all required.");
            return;
        }

        if (cleanText.length > MAX_TEXT_LENGTH) {
            setEditError(`Description must be ${MAX_TEXT_LENGTH} characters or fewer.`);
            return;
        }

        if (
            editOrder.trim() === "" ||
            !Number.isFinite(parsedOrder) ||
            parsedOrder < 1
        ) {
            setEditError("Display order must be a number greater than or equal to 1.");
            return;
        }

        setSavingEdit(true);
        try {
            await updateDoc(doc(db, "timeline", editingItem.id), {
                year: cleanYear,
                title: cleanTitle,
                text: cleanText,
                order: parsedOrder,
                updatedAt: serverTimestamp(),
            });

            const cacheResult = await revalidateTimelineCache();
            setEditingItem(null);

            setMessage({
                type: "success",
                text: cacheResult.ok
                    ? "Milestone updated and timeline cache refreshed."
                    : "Milestone updated, but the cache could not be refreshed. Click Refresh Cache to update.",
            });
        } catch (err) {
            setEditError(
                err.code === "permission-denied"
                    ? "Permission denied. You cannot edit timeline milestones."
                    : err.message || "Failed to update milestone."
            );
        } finally {
            setSavingEdit(false);
        }
    }

    async function handleMove(index, direction) {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= items.length) return;

        setBusyId(items[index].id);
        setMessage({ type: "", text: "" });

        try {
            const reordered = [...items];
            [reordered[index], reordered[targetIndex]] = [
                reordered[targetIndex],
                reordered[index],
            ];

            const batch = writeBatch(db);
            reordered.forEach((item, idx) => {
                batch.update(doc(db, "timeline", item.id), { order: idx + 1 });
            });
            await batch.commit();

            const cacheResult = await revalidateTimelineCache();
            if (!cacheResult.ok) {
                setMessage({
                    type: "error",
                    text: "Milestone order updated, but the cache could not be refreshed. Click Refresh Cache to update.",
                });
            }
        } catch (err) {
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. You cannot reorder timeline milestones."
                        : err.message || "Failed to update milestone order.",
            });
        } finally {
            setBusyId(null);
        }
    }

    async function handleDelete(item) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${item.year} — ${item.title}"?`
        );
        if (!confirmed) return;

        setBusyId(item.id);
        setMessage({ type: "", text: "" });

        try {
            await deleteDoc(doc(db, "timeline", item.id));

            const cacheResult = await revalidateTimelineCache();
            setMessage({
                type: "success",
                text: cacheResult.ok
                    ? "Milestone deleted and timeline cache refreshed."
                    : "Milestone deleted, but the cache could not be refreshed. Click Refresh Cache to update.",
            });
        } catch (err) {
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. You cannot delete timeline milestones."
                        : err.message || "Failed to delete milestone.",
            });
        } finally {
            setBusyId(null);
        }
    }

    const nextSide = items.length % 2 === 0 ? "Left" : "Right";

    return (
        <main className="container mx-auto px-4 py-10 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-[#0d4a85] sm:text-3xl">
                        Timeline Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Add, edit, or reorder club journey milestones. Odd positions appear
                        on the left and even positions appear on the right on desktop.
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
                        href="/about#timeline"
                        className="rounded-lg border border-[#0d4a85] px-4 py-2 text-sm font-semibold text-[#0d4a85] transition hover:bg-[#0d4a85] hover:text-white"
                    >
                        View Timeline →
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

            {/* Add form */}
            <form
                onSubmit={handleAdd}
                className="mt-6 rounded-xl border border-slate-200 bg-white p-6"
            >
                <h2 className="text-lg font-semibold text-slate-900">
                    Add New Milestone
                </h2>

                <div className="mt-5 grid gap-6 md:grid-cols-2">
                    <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="timeline-year"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Year
                                </label>
                                <input
                                    id="timeline-year"
                                    type="text"
                                    required
                                    value={year}
                                    onChange={(e) => setYear(e.target.value)}
                                    disabled={submitting}
                                    placeholder="e.g. 2018 or 2026"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="timeline-order"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Display Order (optional)
                                </label>
                                <input
                                    id="timeline-order"
                                    type="number"
                                    min="1"
                                    value={orderInput}
                                    onChange={(e) => setOrderInput(e.target.value)}
                                    disabled={submitting}
                                    placeholder={`${items.length + 1}`}
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="timeline-title"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Milestone Title
                            </label>
                            <input
                                id="timeline-title"
                                type="text"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                disabled={submitting}
                                placeholder="e.g. BUFT Business Club founded"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <div className="mb-1.5 flex items-center justify-between">
                                <label
                                    htmlFor="timeline-text"
                                    className="block text-sm font-medium text-slate-700"
                                >
                                    Description
                                </label>
                                <span className="text-xs text-slate-400">
                                    {text.length}/{MAX_TEXT_LENGTH}
                                </span>
                            </div>
                            <textarea
                                id="timeline-text"
                                rows={3}
                                required
                                maxLength={MAX_TEXT_LENGTH}
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                disabled={submitting}
                                placeholder="Write one or two short lines about this milestone..."
                                className={inputClass}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={
                                submitting || !year.trim() || !title.trim() || !text.trim()
                            }
                            className="w-full cursor-pointer rounded-lg bg-[#0d4a85] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#093866] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {submitting ? "Saving Milestone..." : "Save Milestone"}
                        </button>
                    </div>

                    {/* Live card preview matching the public TimeLine design */}
                    <div className="flex flex-col justify-center">
                        <div className="mb-1.5 flex items-center justify-between">
                            <p className="text-sm font-medium text-slate-700">
                                Preview (Website Style)
                            </p>
                            <span className="rounded-full border border-[#0d4a85]/20 bg-[#0d4a85]/5 px-2.5 py-0.5 text-xs font-semibold text-[#0d4a85]">
                                Next default side: {nextSide}
                            </span>
                        </div>
                        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6">
                            <div className="rounded-2xl border border-slate-200 bg-white p-6">
                                <p className="text-4xl font-light tracking-tight text-[#0d4a85]">
                                    {year.trim() || "2026"}
                                </p>
                                <span className="mt-3 block h-0.5 w-10 rounded-full bg-gradient-to-r from-[#0d4a85] to-sky-400" />
                                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                                    {title.trim() || "Your milestone title"}
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    {text.trim() ||
                                        "Write one or two short lines about this milestone here."}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </form>

            {/* Current milestones */}
            <section className="mt-10">
                <h2 className="text-lg font-semibold text-slate-900">
                    Current Milestones ({items.length})
                </h2>

                {loading ? (
                    <p className="mt-4 text-sm text-slate-500">Loading...</p>
                ) : items.length === 0 ? (
                    <div className="mt-4 rounded-xl border border-slate-200 p-10 text-center">
                        <History
                            className="mx-auto h-9 w-9 text-slate-300"
                            aria-hidden="true"
                        />
                        <p className="mt-2 text-sm text-slate-500">
                            No milestones added yet. Add your first milestone using the form
                            above.
                        </p>
                    </div>
                ) : (
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                        {items.map((item, index) => {
                            const side = index % 2 === 0 ? "Left" : "Right";
                            const isBusy = busyId === item.id;

                            return (
                                <article
                                    key={item.id}
                                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
                                >
                                    <div>
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <span className="rounded-md bg-[#0d4a85] px-2 py-0.5 text-xs font-semibold text-white">
                                                    #{index + 1}
                                                </span>
                                                <span
                                                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${side === "Left"
                                                            ? "border-slate-200 bg-slate-50 text-slate-700"
                                                            : "border-sky-200 bg-sky-50 text-sky-800"
                                                        }`}
                                                >
                                                    Desktop: {side}
                                                </span>
                                            </div>
                                            <span className="text-xs text-slate-400">
                                                Order: {item.order ?? index + 1}
                                            </span>
                                        </div>

                                        <p className="mt-4 text-3xl font-light tracking-tight text-[#0d4a85]">
                                            {item.year}
                                        </p>
                                        <span className="mt-2 block h-0.5 w-10 rounded-full bg-gradient-to-r from-[#0d4a85] to-sky-400" />
                                        <h3 className="mt-3 text-base font-semibold text-slate-900">
                                            {item.title}
                                        </h3>
                                        <p className="mt-1.5 text-sm leading-6 text-slate-600">
                                            {item.text}
                                        </p>
                                    </div>

                                    <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
                                        <button
                                            type="button"
                                            onClick={() => handleMove(index, -1)}
                                            disabled={index === 0 || busyId !== null}
                                            className="cursor-pointer rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            ↑ Up
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleMove(index, 1)}
                                            disabled={index === items.length - 1 || busyId !== null}
                                            className="cursor-pointer rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            ↓ Down
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => openEditModal(item)}
                                            disabled={busyId !== null}
                                            className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            <Pencil className="h-3 w-3" aria-hidden="true" />
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(item)}
                                            disabled={busyId !== null}
                                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                                            {isBusy ? "Working..." : "Delete"}
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Edit milestone modal */}
            {editingItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <button
                        type="button"
                        aria-label="Close edit dialog"
                        onClick={closeEditModal}
                        className="fixed inset-0 bg-slate-900/45"
                    />

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="edit-timeline-title"
                        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6"
                    >
                        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                            <div>
                                <h2
                                    id="edit-timeline-title"
                                    className="text-lg font-bold text-slate-900"
                                >
                                    Edit Milestone
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Update the year, title, description, or display order.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeEditModal}
                                disabled={savingEdit}
                                aria-label="Close"
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700 disabled:opacity-50"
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
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="edit-timeline-year"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Year
                                    </label>
                                    <input
                                        id="edit-timeline-year"
                                        type="text"
                                        required
                                        value={editYear}
                                        onChange={(e) => setEditYear(e.target.value)}
                                        disabled={savingEdit}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="edit-timeline-order"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Display Order
                                    </label>
                                    <input
                                        id="edit-timeline-order"
                                        type="number"
                                        min="1"
                                        required
                                        value={editOrder}
                                        onChange={(e) => setEditOrder(e.target.value)}
                                        disabled={savingEdit}
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="edit-timeline-heading"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Milestone Title
                                </label>
                                <input
                                    id="edit-timeline-heading"
                                    type="text"
                                    required
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    disabled={savingEdit}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <div className="mb-1.5 flex items-center justify-between">
                                    <label
                                        htmlFor="edit-timeline-text"
                                        className="block text-sm font-medium text-slate-700"
                                    >
                                        Description
                                    </label>
                                    <span className="text-xs text-slate-400">
                                        {editText.length}/{MAX_TEXT_LENGTH}
                                    </span>
                                </div>
                                <textarea
                                    id="edit-timeline-text"
                                    rows={3}
                                    required
                                    maxLength={MAX_TEXT_LENGTH}
                                    value={editText}
                                    onChange={(e) => setEditText(e.target.value)}
                                    disabled={savingEdit}
                                    className={inputClass}
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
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
                                    disabled={savingEdit}
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0d4a85] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#093866] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {savingEdit && (
                                        <span
                                            className="loading loading-spinner loading-xs"
                                            aria-hidden="true"
                                        />
                                    )}
                                    {savingEdit ? "Saving..." : "Save changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
}
