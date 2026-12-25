"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Inter } from "next/font/google";
import {
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    serverTimestamp,
    setDoc,
} from "firebase/firestore";
import {
    AlertCircle,
    AlertTriangle,
    Briefcase,
    CheckCircle2,
    Pencil,
    Plus,
    RefreshCw,
    Trash2,
    X,
} from "lucide-react";
import { db } from "@/lib/firebase";

const inter = Inter({ subsets: ["latin"], display: "swap" });

const GROUP_LABELS = [
    { key: "board", label: "Executive Board members" },
    { key: "executive", label: "Executive members" },
    { key: "sub", label: "Sub-Executive" },
];

const inputClass = `${inter.className} w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 caret-[#0d4a85] [color-scheme:light] placeholder:font-normal placeholder:text-slate-400 transition-colors focus:border-[#0d4a85] focus:outline-none focus:ring-2 focus:ring-[#0d4a85]/20 disabled:cursor-not-allowed disabled:bg-slate-50`;

function normalizeYearLabel(raw) {
    return String(raw || "")
        .trim()
        .replace(/^ec[\s-]*/i, "")
        .trim();
}

function makeCommitteeDocId(rawYear) {
    const cleaned = normalizeYearLabel(rawYear)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    return cleaned || `committee-${Date.now()}`;
}

function getSortableYear(rawYear) {
    const match = String(rawYear || "").match(/\d{4}/);
    return match ? Number(match[0]) : 0;
}

function sortCommitteesDesc(list) {
    return [...list].sort((a, b) => {
        const yearDiff = getSortableYear(b.year) - getSortableYear(a.year);
        if (yearDiff !== 0) return yearDiff;
        return String(b.year || "").localeCompare(String(a.year || ""), undefined, {
            numeric: true,
        });
    });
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

export default function CommitteeListPage() {
    const router = useRouter();

    const [committees, setCommittees] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showAddCommittee, setShowAddCommittee] = useState(false);
    const [newYearInput, setNewYearInput] = useState("");
    const [creatingCommittee, setCreatingCommittee] = useState(false);

    const [refreshingCache, setRefreshingCache] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    // daisyUI delete confirmation modal state
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteError, setDeleteError] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    // Subscribe to all committees in real time (newest year first)
    useEffect(() => {
        const unsubscribe = onSnapshot(
            collection(db, "committees"),
            (snapshot) => {
                const list = snapshot.docs.map((docSnap) => ({
                    id: docSnap.id,
                    ...docSnap.data(),
                }));
                setCommittees(sortCommitteesDesc(list));
                setLoading(false);
            },
            (err) => {
                setMessage({
                    type: "error",
                    text: `Failed to load committees: ${err.code || err.message}`,
                });
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, []);

    // Close delete modal on Escape and lock background scroll
    useEffect(() => {
        if (!deleteTarget) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        function handleKeyDown(event) {
            if (event.key === "Escape" && !isDeleting) {
                setDeleteTarget(null);
                setDeleteError("");
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [deleteTarget, isDeleting]);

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

    async function handleCreateCommittee(e) {
        e.preventDefault();
        setMessage({ type: "", text: "" });

        const cleanYear = normalizeYearLabel(newYearInput);
        if (!cleanYear) {
            setMessage({
                type: "error",
                text: "Please enter a valid Committee Year (for example: 2026 or 2027).",
            });
            return;
        }

        const docId = makeCommitteeDocId(cleanYear);
        const duplicate = committees.find(
            (item) =>
                item.id === docId ||
                normalizeYearLabel(item.year).toLowerCase() === cleanYear.toLowerCase()
        );

        if (duplicate) {
            setNewYearInput("");
            setShowAddCommittee(false);
            setMessage({
                type: "error",
                text: `Committee EC-${duplicate.year} already exists. Click Edit on its card to manage members.`,
            });
            return;
        }

        setCreatingCommittee(true);
        try {
            await setDoc(doc(db, "committees", docId), {
                year: cleanYear,
                board: [],
                executive: [],
                sub: [],
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });

            await revalidateCommitteeCache();

            setNewYearInput("");
            setShowAddCommittee(false);
            router.push(`/dashboard/committee/${encodeURIComponent(docId)}`);
        } catch (err) {
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. Please sign in as an admin or editor."
                        : err.message || "Failed to create committee.",
            });
        } finally {
            setCreatingCommittee(false);
        }
    }

    function requestDeleteCommittee(committee) {
        if (!committee || isDeleting) return;
        const totalCount =
            (Array.isArray(committee.board) ? committee.board.length : 0) +
            (Array.isArray(committee.executive) ? committee.executive.length : 0) +
            (Array.isArray(committee.sub) ? committee.sub.length : 0);

        setMessage({ type: "", text: "" });
        setDeleteError("");
        setDeleteTarget({ committee, totalCount });
    }

    function closeDeleteModal() {
        if (isDeleting) return;
        setDeleteTarget(null);
        setDeleteError("");
    }

    async function handleConfirmDelete() {
        if (!deleteTarget || isDeleting) return;

        const { committee } = deleteTarget;
        const allFileIds = [
            ...(Array.isArray(committee.board) ? committee.board : []),
            ...(Array.isArray(committee.executive) ? committee.executive : []),
            ...(Array.isArray(committee.sub) ? committee.sub : []),
        ]
            .map((member) => member.fileId)
            .filter(Boolean);

        setDeleteError("");
        setIsDeleting(true);

        try {
            await deleteDoc(doc(db, "committees", committee.id));

            const cacheResult = await revalidateCommitteeCache();
            let failedCleanups = 0;

            if (allFileIds.length > 0) {
                const results = await Promise.all(
                    allFileIds.map((fileId) => deleteFromImageKit(fileId))
                );
                failedCleanups = results.filter((res) => !res.ok).length;
            }

            const notes = [];
            if (!cacheResult.ok) {
                notes.push("Please click Refresh Cache to update the public page.");
            }
            if (failedCleanups > 0) {
                notes.push(
                    `${failedCleanups} photo(s) could not be deleted automatically—please check ImageKit.`
                );
            }

            setDeleteTarget(null);
            setMessage({
                type: "success",
                text: `Deleted committee EC-${committee.year}.${notes.length ? ` ${notes.join(" ")}` : ""}`,
            });
        } catch (err) {
            setDeleteError(
                err.code === "permission-denied"
                    ? "Permission denied. You cannot delete committees."
                    : err.message || "Failed to delete committee."
            );
        } finally {
            setIsDeleting(false);
        }
    }

    return (
        <main className="container mx-auto px-4 py-10 sm:px-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-[#0d4a85] sm:text-3xl">
                        Executive Committee Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Create committees by year. Newest years appear at the top—click Edit
                        to open a year&apos;s dedicated upload page.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        onClick={() => {
                            setMessage({ type: "", text: "" });
                            setShowAddCommittee((prev) => !prev);
                        }}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0d4a85] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#093866]"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add New Committee
                    </button>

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

            {/* Add new committee form */}
            {(showAddCommittee || (!loading && committees.length === 0)) && (
                <section className="mt-6 rounded-2xl border border-[#0d4a85]/25 bg-white p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h2 className="text-lg font-semibold text-slate-900">
                                Add New Committee
                            </h2>
                            <p className="mt-1 text-sm text-slate-600">
                                Enter the Committee Year first. You will be taken directly to
                                its dedicated page to upload Executive Board members, Executive
                                members, and Sub-Executive members.
                            </p>
                        </div>
                        {committees.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setShowAddCommittee(false)}
                                aria-label="Close new committee form"
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
                            >
                                <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    <form
                        onSubmit={handleCreateCommittee}
                        className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end"
                    >
                        <div className="w-full sm:max-w-xs">
                            <label
                                htmlFor="new-committee-year"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Committee Year
                            </label>
                            <input
                                id="new-committee-year"
                                type="text"
                                required
                                value={newYearInput}
                                onChange={(e) => setNewYearInput(e.target.value)}
                                disabled={creatingCommittee}
                                placeholder="e.g. 2026 or 2027"
                                className={inputClass}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={creatingCommittee || !newYearInput.trim()}
                            className="inline-flex h-[38px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0d4a85] px-5 text-sm font-semibold text-white transition hover:bg-[#093866] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {creatingCommittee && (
                                <span
                                    className="loading loading-spinner loading-xs"
                                    aria-hidden="true"
                                />
                            )}
                            {creatingCommittee ? "Creating..." : "Create Committee"}
                        </button>
                    </form>
                </section>
            )}

            {/* Vertically stacked committee divs (newest year on top) */}
            {loading ? (
                <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16 text-slate-500">
                    <span
                        className="loading loading-spinner loading-md text-[#0d4a85]"
                        aria-hidden="true"
                    />
                    <p className="mt-3 text-sm font-medium">Loading committees...</p>
                </div>
            ) : committees.length === 0 ? (
                <div className="mt-6 rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
                    <Briefcase
                        className="mx-auto h-10 w-10 text-slate-300"
                        aria-hidden="true"
                    />
                    <p className="mt-3 text-sm text-slate-500">
                        No committees created yet. Enter a year above to get started.
                    </p>
                </div>
            ) : (
                <section className="mt-8 space-y-4">
                    {committees.map((committee, index) => {
                        const total =
                            (Array.isArray(committee.board) ? committee.board.length : 0) +
                            (Array.isArray(committee.executive)
                                ? committee.executive.length
                                : 0) +
                            (Array.isArray(committee.sub) ? committee.sub.length : 0);

                        return (
                            <div
                                key={committee.id}
                                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#0d4a85]/40 sm:flex-row sm:items-center sm:p-6"
                            >
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <h2 className="text-xl font-bold text-[#0d4a85]">
                                            EC-{committee.year}
                                        </h2>
                                        {index === 0 && (
                                            <span className="rounded-full border border-[#0d4a85]/20 bg-[#0d4a85]/10 px-2.5 py-0.5 text-xs font-semibold text-[#0d4a85]">
                                                Latest
                                            </span>
                                        )}
                                        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                                            {total} {total === 1 ? "member" : "members"} total
                                        </span>
                                    </div>

                                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                                        {GROUP_LABELS.map((group) => {
                                            const count = Array.isArray(committee[group.key])
                                                ? committee[group.key].length
                                                : 0;
                                            return (
                                                <span
                                                    key={group.key}
                                                    className="rounded-full border border-slate-200 bg-slate-50/70 px-3 py-1"
                                                >
                                                    {group.label}:{" "}
                                                    <strong className="text-slate-900">{count}</strong>
                                                </span>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-2.5">
                                    <Link
                                        href={`/dashboard/committee/${encodeURIComponent(committee.id)}`}
                                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#0d4a85] bg-white px-4 py-2 text-sm font-semibold text-[#0d4a85] transition hover:bg-[#0d4a85] hover:text-white"
                                    >
                                        <Pencil className="h-4 w-4" aria-hidden="true" />
                                        Edit
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={() => requestDeleteCommittee(committee)}
                                        disabled={isDeleting}
                                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                                        Delete
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </section>
            )}

            {/* daisyUI Delete Confirmation Modal */}
            {deleteTarget && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-committee-title"
                    className="modal modal-open"
                >
                    <div className="modal-box max-w-md border border-slate-200 bg-white text-slate-900 shadow-xl">
                        <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600">
                                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h3
                                    id="delete-committee-title"
                                    className="text-lg font-bold text-slate-900"
                                >
                                    Delete EC-{deleteTarget.committee.year}?
                                </h3>
                                <p className="mt-1.5 text-sm leading-6 text-slate-600">
                                    Are you sure you want to delete{" "}
                                    <span className="font-semibold text-slate-900">
                                        EC-{deleteTarget.committee.year}
                                    </span>
                                    {deleteTarget.totalCount > 0
                                        ? ` and all ${deleteTarget.totalCount} member(s) inside it`
                                        : ""}
                                    ? This action cannot be undone.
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
        </main>
    );
}
