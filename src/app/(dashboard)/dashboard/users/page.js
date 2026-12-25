"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Inter } from "next/font/google";
import { sendPasswordResetEmail, updateProfile } from "firebase/auth";
import {
    collection,
    doc,
    onSnapshot,
    serverTimestamp,
    updateDoc,
} from "firebase/firestore";
import {
    AlertCircle,
    Calendar,
    CheckCircle2,
    KeyRound,
    Mail,
    Pencil,
    Phone,
    Search,
    ShieldCheck,
    Trash2,
    User,
    UserPlus,
    Users,
    X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { auth, db } from "@/lib/firebase";

// Use Inter font with larger size and darker text for clear input readability
const inter = Inter({ subsets: ["latin"], display: "swap" });

const VALID_ROLES = ["reader", "editor", "admin"];
const ROLE_FILTERS = ["all", "admin", "editor", "reader"];
const MAX_BIO_LENGTH = 300;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass = `${inter.className} h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-sm font-medium text-slate-900 caret-[#0d4a85] [color-scheme:light] placeholder:font-normal placeholder:text-slate-400 transition-colors focus:border-[#0d4a85] focus:outline-none focus:ring-2 focus:ring-[#0d4a85]/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500`;

const iconClass =
    "pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400";

function formatRoleLabel(role) {
    switch (role) {
        case "admin":
            return "Admin";
        case "editor":
            return "Editor";
        case "reader":
            return "Reader";
        default:
            return "Member";
    }
}

function getRoleBadgeClass(role) {
    switch (role) {
        case "admin":
            return "border-[#0d4a85]/30 bg-[#0d4a85]/10 text-[#0d4a85]";
        case "editor":
            return "border-sky-200 bg-sky-50 text-sky-800";
        default:
            return "border-slate-200 bg-slate-100 text-slate-700";
    }
}

function getTimestampMillis(timestamp) {
    if (!timestamp) return 0;
    try {
        if (typeof timestamp.toMillis === "function") {
            return timestamp.toMillis();
        }
        if (typeof timestamp.toDate === "function") {
            return timestamp.toDate().getTime();
        }
        const parsed = new Date(timestamp).getTime();
        return Number.isNaN(parsed) ? 0 : parsed;
    } catch {
        return 0;
    }
}

function formatJoinDate(timestamp) {
    if (!timestamp) return "Not set";
    try {
        const date =
            typeof timestamp.toDate === "function"
                ? timestamp.toDate()
                : new Date(timestamp);
        if (Number.isNaN(date.getTime())) return "Not set";
        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    } catch {
        return "Not set";
    }
}

function getInitials(name, email) {
    const source = (name || email || "U").trim();
    const parts = source.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
}

export default function UsersManagementPage() {
    const { user: currentUser, isAdmin } = useAuth();

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ type: "", text: "" });
    const [retryEmail, setRetryEmail] = useState("");
    const [retryingEmail, setRetryingEmail] = useState(false);

    const [searchQuery, setSearchQuery] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");

    // Add user modal state
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [addName, setAddName] = useState("");
    const [addEmail, setAddEmail] = useState("");
    const [addRole, setAddRole] = useState("reader");
    const [addDesignation, setAddDesignation] = useState("");
    const [addPhone, setAddPhone] = useState("");
    const [addBio, setAddBio] = useState("");
    const [addError, setAddError] = useState("");
    const [creatingUser, setCreatingUser] = useState(false);

    // Resend reset link state
    const [sendingResetUid, setSendingResetUid] = useState("");

    // Edit modal state
    const [editingUser, setEditingUser] = useState(null);
    const [editName, setEditName] = useState("");
    const [editRole, setEditRole] = useState("reader");
    const [editDesignation, setEditDesignation] = useState("");
    const [editPhone, setEditPhone] = useState("");
    const [editBio, setEditBio] = useState("");
    const [editError, setEditError] = useState("");
    const [savingEdit, setSavingEdit] = useState(false);

    // Delete modal state
    const [deletingUser, setDeletingUser] = useState(null);
    const [deleteError, setDeleteError] = useState("");
    const [deleting, setDeleting] = useState(false);

    // Subscribe to all users (Admin only) and sort client-side so docs without createdAt remain visible
    useEffect(() => {
        if (!isAdmin) return;

        const unsubscribe = onSnapshot(
            collection(db, "users"),
            (snapshot) => {
                const list = snapshot.docs.map((docSnap) => ({
                    id: docSnap.id,
                    ...docSnap.data(),
                }));

                list.sort((a, b) => {
                    const timeDiff =
                        getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt);
                    if (timeDiff !== 0) return timeDiff;
                    return String(a.name || a.email || "").localeCompare(
                        String(b.name || b.email || "")
                    );
                });

                setUsers(list);
                setLoading(false);
            },
            (err) => {
                console.error("Failed to load users:", err);
                setMessage({
                    type: "error",
                    text:
                        err.code === "permission-denied"
                            ? "Permission denied. Please sign in with a verified Admin account."
                            : `Failed to load users: ${err.message}`,
                });
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, [isAdmin]);

    // Close active modal on Escape and prevent background scroll
    useEffect(() => {
        const hasModalOpen = Boolean(addModalOpen || editingUser || deletingUser);
        if (!hasModalOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        function handleKeyDown(event) {
            if (event.key !== "Escape") return;
            if (addModalOpen && !creatingUser) {
                setAddModalOpen(false);
                setAddError("");
            }
            if (editingUser && !savingEdit) {
                setEditingUser(null);
                setEditError("");
            }
            if (deletingUser && !deleting) {
                setDeletingUser(null);
                setDeleteError("");
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [addModalOpen, creatingUser, editingUser, deletingUser, savingEdit, deleting]);

    const stats = useMemo(() => {
        let admin = 0;
        let editor = 0;
        let reader = 0;

        users.forEach((item) => {
            if (item.role === "admin") admin += 1;
            else if (item.role === "editor") editor += 1;
            else if (item.role === "reader") reader += 1;
        });

        return {
            total: users.length,
            admin,
            editor,
            reader,
        };
    }, [users]);

    const filteredUsers = useMemo(() => {
        const queryText = searchQuery.trim().toLowerCase();

        return users.filter((item) => {
            const matchesRole = roleFilter === "all" || item.role === roleFilter;
            if (!matchesRole) return false;

            if (!queryText) return true;

            const haystack = [
                item.name,
                item.email,
                item.designation,
                item.phone,
                item.role,
                item.id,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return haystack.includes(queryText);
        });
    }, [users, searchQuery, roleFilter]);

    function resetAddForm() {
        setAddName("");
        setAddEmail("");
        setAddRole("reader");
        setAddDesignation("");
        setAddPhone("");
        setAddBio("");
        setAddError("");
    }

    function openAddModal() {
        setMessage({ type: "", text: "" });
        setRetryEmail("");
        resetAddForm();
        setAddModalOpen(true);
    }

    function closeAddModal() {
        if (creatingUser) return;
        setAddModalOpen(false);
        setAddError("");
    }

    function openEditModal(targetUser) {
        setMessage({ type: "", text: "" });
        setRetryEmail("");
        setEditError("");
        setEditingUser(targetUser);
        setEditName(targetUser.name || "");
        setEditRole(
            VALID_ROLES.includes(targetUser.role) ? targetUser.role : "reader"
        );
        setEditDesignation(targetUser.designation || "");
        setEditPhone(targetUser.phone || "");
        setEditBio(targetUser.bio || "");
    }

    function closeEditModal() {
        if (savingEdit) return;
        setEditingUser(null);
        setEditError("");
    }

    function openDeleteModal(targetUser) {
        setMessage({ type: "", text: "" });
        setRetryEmail("");
        setDeleteError("");
        setDeletingUser(targetUser);
    }

    function closeDeleteModal() {
        if (deleting) return;
        setDeletingUser(null);
        setDeleteError("");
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

    async function handleCreateUser(event) {
        event.preventDefault();
        if (creatingUser || !currentUser) return;

        setAddError("");
        setRetryEmail("");

        const cleanName = addName.trim();
        const cleanEmail = addEmail.trim().toLowerCase();
        const cleanDesignation = addDesignation.trim();
        const cleanPhone = addPhone.trim();
        const cleanBio = addBio.trim();

        if (!cleanName) {
            setAddError("Full name is required.");
            return;
        }

        if (!EMAIL_REGEX.test(cleanEmail)) {
            setAddError("Please enter a valid email address.");
            return;
        }

        if (!VALID_ROLES.includes(addRole)) {
            setAddError("Please select a valid role.");
            return;
        }

        if (cleanBio.length > MAX_BIO_LENGTH) {
            setAddError(`Bio must be ${MAX_BIO_LENGTH} characters or fewer.`);
            return;
        }

        setCreatingUser(true);
        try {
            const idToken = await currentUser.getIdToken();
            const res = await fetch("/api/admin/users", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${idToken}`,
                },
                body: JSON.stringify({
                    name: cleanName,
                    email: cleanEmail,
                    role: addRole,
                    designation: cleanDesignation,
                    phone: cleanPhone,
                    bio: cleanBio,
                }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data?.error || "Failed to create user account.");
            }

            let emailSent = false;
            try {
                await sendPasswordResetEmail(auth, cleanEmail);
                emailSent = true;
            } catch (emailErr) {
                console.error("Failed to send password reset email:", emailErr);
            }

            setAddModalOpen(false);
            resetAddForm();

            if (emailSent) {
                setMessage({
                    type: "success",
                    text: `Account created for ${cleanName} (${formatRoleLabel(addRole)}). A password setup link has been sent to ${cleanEmail}.`,
                });
            } else {
                setRetryEmail(cleanEmail);
                setMessage({
                    type: "warning",
                    text: `Account created for ${cleanName}, but the password setup email could not be sent to ${cleanEmail} right now. Use Retry or the Reset Link button on the user row.`,
                });
            }
        } catch (err) {
            console.error("Failed to add new user:", err);
            setAddError(err?.message || "Failed to create user account.");
        } finally {
            setCreatingUser(false);
        }
    }

    async function handleRetrySendEmail() {
        if (!retryEmail || retryingEmail) return;
        setRetryingEmail(true);
        try {
            await sendPasswordResetEmail(auth, retryEmail);
            const target = retryEmail;
            setRetryEmail("");
            setMessage({
                type: "success",
                text: `Password setup link sent to ${target}.`,
            });
        } catch (err) {
            console.error("Retry password reset failed:", err);
            setMessage({
                type: "error",
                text:
                    err?.code === "auth/too-many-requests"
                        ? "Too many email requests. Please wait a few minutes and try again."
                        : err?.message || "Failed to send password setup email.",
            });
        } finally {
            setRetryingEmail(false);
        }
    }

    async function handleSendResetEmail(targetUser) {
        if (!targetUser?.email || sendingResetUid) return;
        setMessage({ type: "", text: "" });
        setRetryEmail("");
        setSendingResetUid(targetUser.id);

        try {
            await sendPasswordResetEmail(auth, targetUser.email);
            setMessage({
                type: "success",
                text: `Password setup / reset link sent to ${targetUser.email}.`,
            });
        } catch (err) {
            console.error("Failed to send password reset email:", err);
            setMessage({
                type: "error",
                text:
                    err?.code === "auth/too-many-requests"
                        ? "Too many email requests. Please wait a few minutes and try again."
                        : err?.message || "Failed to send password reset email.",
            });
        } finally {
            setSendingResetUid("");
        }
    }

    async function handleSaveEdit(event) {
        event.preventDefault();
        if (!editingUser || savingEdit) return;

        setEditError("");
        const cleanName = editName.trim();
        const cleanDesignation = editDesignation.trim();
        const cleanPhone = editPhone.trim();
        const cleanBio = editBio.trim();

        if (!cleanName) {
            setEditError("Full name is required.");
            return;
        }

        if (cleanBio.length > MAX_BIO_LENGTH) {
            setEditError(`Bio must be ${MAX_BIO_LENGTH} characters or fewer.`);
            return;
        }

        const isSelf = editingUser.id === currentUser?.uid;
        const nextRole = isSelf ? editingUser.role : editRole;

        if (!VALID_ROLES.includes(nextRole)) {
            setEditError("Please select a valid role.");
            return;
        }

        setSavingEdit(true);
        try {
            await updateDoc(doc(db, "users", editingUser.id), {
                name: cleanName,
                role: nextRole,
                designation: cleanDesignation,
                phone: cleanPhone,
                bio: cleanBio,
                updatedAt: serverTimestamp(),
            });

            // Keep Firebase Auth displayName in sync when editing the current admin account
            if (isSelf && auth.currentUser) {
                try {
                    await updateProfile(auth.currentUser, { displayName: cleanName });
                } catch (err) {
                    console.error("Failed to sync Auth display name:", err);
                }
            }

            setEditingUser(null);
            setMessage({
                type: "success",
                text: `Updated user profile for ${cleanName}.`,
            });
        } catch (err) {
            console.error("Failed to update user:", err);
            setEditError(
                err.code === "permission-denied"
                    ? "Permission denied. Please verify your Admin account status."
                    : err.code === "not-found"
                        ? "This user document no longer exists."
                        : err.message || "Failed to update user."
            );
        } finally {
            setSavingEdit(false);
        }
    }

    async function handleConfirmDelete() {
        if (!deletingUser || deleting || !currentUser) return;

        if (deletingUser.id === currentUser.uid) {
            setDeleteError("You cannot delete your own Admin account.");
            return;
        }

        setDeleteError("");
        setDeleting(true);

        const targetName = deletingUser.name || deletingUser.email || "user";

        try {
            const idToken = await currentUser.getIdToken();
            const res = await fetch(
                `/api/admin/users?uid=${encodeURIComponent(deletingUser.id)}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${idToken}`,
                    },
                }
            );

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data?.error || "Failed to delete user.");
            }

            const previousFileId = data?.photoFileId || deletingUser.photoFileId || "";

            let cleanupWarning = false;
            if (previousFileId) {
                try {
                    const deleteResult = await deleteFromImageKit(previousFileId);
                    cleanupWarning = !deleteResult.ok;
                } catch {
                    cleanupWarning = true;
                }
            }

            setDeletingUser(null);
            setMessage({
                type: "success",
                text: cleanupWarning
                    ? `Deleted account and profile for ${targetName}, but please check and delete their old photo manually in ImageKit.`
                    : `Deleted account and profile for ${targetName}.`,
            });
        } catch (err) {
            console.error("Failed to delete user:", err);
            setDeleteError(err?.message || "Failed to delete user.");
        } finally {
            setDeleting(false);
        }
    }

    if (!isAdmin) {
        return null;
    }

    const editingSelf = Boolean(editingUser && editingUser.id === currentUser?.uid);

    return (
        <main className="container mx-auto px-4 py-10 sm:px-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0d4a85]/20 bg-[#0d4a85]/5 px-3 py-1 text-xs font-semibold text-[#0d4a85]">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Admin Only
                    </span>
                    <h1 className="mt-3 text-2xl font-bold text-[#0d4a85] sm:text-3xl">
                        Users Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        View all registered members, add new accounts, update user details,
                        and manage Admin, Editor, or Reader roles.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openAddModal}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0d4a85] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#093866]"
                >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    Add New User
                </button>
            </div>

            {/* Status message */}
            {message.text && (
                <div
                    role={message.type === "error" ? "alert" : "status"}
                    className={`mt-6 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${message.type === "error"
                        ? "border-red-200 bg-red-50 text-red-700"
                        : message.type === "warning"
                            ? "border-amber-200 bg-amber-50 text-amber-800"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700"
                        }`}
                >
                    {message.type === "success" ? (
                        <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />
                    ) : (
                        <AlertCircle
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />
                    )}
                    <div className="flex flex-1 flex-wrap items-center justify-between gap-2">
                        <p>{message.text}</p>
                        {retryEmail && (
                            <button
                                type="button"
                                onClick={handleRetrySendEmail}
                                disabled={retryingEmail}
                                className="cursor-pointer rounded-lg border border-amber-300 bg-white px-3 py-1 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 disabled:opacity-50"
                            >
                                {retryingEmail ? "Sending..." : "Retry Email"}
                            </button>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setMessage({ type: "", text: "" });
                            setRetryEmail("");
                        }}
                        aria-label="Dismiss message"
                        className="cursor-pointer rounded p-0.5 hover:bg-black/5"
                    >
                        <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>
            )}

            {/* Summary stats */}
            <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-slate-600">Total Users</p>
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-[#0d4a85]">
                            <Users className="h-4 w-4" aria-hidden="true" />
                        </span>
                    </div>
                    <p className="mt-2.5 text-2xl font-bold text-slate-900">
                        {loading ? "..." : stats.total}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm font-medium text-slate-600">Admins</p>
                    <p className="mt-2.5 text-2xl font-bold text-[#0d4a85]">
                        {loading ? "..." : stats.admin}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm font-medium text-slate-600">Editors</p>
                    <p className="mt-2.5 text-2xl font-bold text-sky-800">
                        {loading ? "..." : stats.editor}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm font-medium text-slate-600">Readers</p>
                    <p className="mt-2.5 text-2xl font-bold text-slate-700">
                        {loading ? "..." : stats.reader}
                    </p>
                </div>
            </section>

            {/* Search and filter controls */}
            <section className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="relative w-full lg:max-w-md">
                        <Search className={iconClass} aria-hidden="true" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by name, email, phone, or designation..."
                            className={`${inputClass} pr-9`}
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                aria-label="Clear search"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                            >
                                <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {ROLE_FILTERS.map((filterKey) => {
                            const active = roleFilter === filterKey;
                            const label =
                                filterKey === "all"
                                    ? `All (${stats.total})`
                                    : `${formatRoleLabel(filterKey)} (${stats[filterKey]})`;

                            return (
                                <button
                                    key={filterKey}
                                    type="button"
                                    onClick={() => setRoleFilter(filterKey)}
                                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${active
                                        ? "border-[#0d4a85] bg-[#0d4a85] text-white"
                                        : "border-slate-200 bg-white text-slate-700 hover:border-[#0d4a85] hover:text-[#0d4a85]"
                                        }`}
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Users list */}
            <section className="mt-6">
                {loading ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16 text-slate-500">
                        <span
                            className="loading loading-spinner loading-md text-[#0d4a85]"
                            aria-hidden="true"
                        />
                        <p className="mt-3 text-sm font-medium">Loading users...</p>
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
                        <Users
                            className="mx-auto h-10 w-10 text-slate-300"
                            aria-hidden="true"
                        />
                        <h2 className="mt-3 text-base font-semibold text-slate-900">
                            No users found
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            {users.length === 0
                                ? "Click Add New User to create your first member account."
                                : "Try changing your search text or role filter."}
                        </p>
                        {(searchQuery || roleFilter !== "all") && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery("");
                                    setRoleFilter("all");
                                }}
                                className="mt-4 cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                Reset filters
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Desktop table */}
                        <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                                            <th className="px-5 py-3.5">User</th>
                                            <th className="px-5 py-3.5">Role</th>
                                            <th className="px-5 py-3.5">Designation</th>
                                            <th className="px-5 py-3.5">Phone</th>
                                            <th className="px-5 py-3.5">Joined</th>
                                            <th className="px-5 py-3.5 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                        {filteredUsers.map((item) => {
                                            const isSelf = item.id === currentUser?.uid;
                                            const displayName = item.name || "Unnamed User";
                                            const sendingReset = sendingResetUid === item.id;

                                            return (
                                                <tr
                                                    key={item.id}
                                                    className="transition-colors hover:bg-slate-50/70"
                                                >
                                                    <td className="px-5 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#0d4a85]/20 bg-[#0d4a85]/10">
                                                                {item.photoURL ? (
                                                                    <Image
                                                                        src={item.photoURL}
                                                                        alt={displayName}
                                                                        fill
                                                                        sizes="40px"
                                                                        unoptimized
                                                                        className="object-cover"
                                                                    />
                                                                ) : (
                                                                    <div className="flex h-full w-full items-center justify-center text-xs font-bold text-[#0d4a85]">
                                                                        {getInitials(displayName, item.email)}
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <div className="flex items-center gap-2">
                                                                    <p className="truncate font-semibold text-slate-900">
                                                                        {displayName}
                                                                    </p>
                                                                    {isSelf && (
                                                                        <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                                                            You
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <p className="truncate text-xs text-slate-500">
                                                                    {item.email || "No email"}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <span
                                                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getRoleBadgeClass(item.role)}`}
                                                        >
                                                            {formatRoleLabel(item.role)}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-4 text-slate-700">
                                                        {item.designation || "—"}
                                                    </td>
                                                    <td className="px-5 py-4 text-slate-700">
                                                        {item.phone || "—"}
                                                    </td>
                                                    <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                                                        {formatJoinDate(item.createdAt)}
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleSendResetEmail(item)}
                                                                disabled={!item.email || Boolean(sendingResetUid)}
                                                                title="Send password setup / reset link"
                                                                aria-label={`Send password reset link to ${displayName}`}
                                                                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                                            >
                                                                {sendingReset ? (
                                                                    <span
                                                                        className="loading loading-spinner loading-xs text-[#0d4a85]"
                                                                        aria-hidden="true"
                                                                    />
                                                                ) : (
                                                                    <KeyRound
                                                                        className="h-3.5 w-3.5"
                                                                        aria-hidden="true"
                                                                    />
                                                                )}
                                                                Reset Link
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => openEditModal(item)}
                                                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85]"
                                                            >
                                                                <Pencil
                                                                    className="h-3.5 w-3.5"
                                                                    aria-hidden="true"
                                                                />
                                                                Edit
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => openDeleteModal(item)}
                                                                disabled={isSelf}
                                                                title={
                                                                    isSelf
                                                                        ? "You cannot delete your own account"
                                                                        : "Delete user account and profile"
                                                                }
                                                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                                            >
                                                                <Trash2
                                                                    className="h-3.5 w-3.5"
                                                                    aria-hidden="true"
                                                                />
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Mobile cards */}
                        <div className="space-y-3 md:hidden">
                            {filteredUsers.map((item) => {
                                const isSelf = item.id === currentUser?.uid;
                                const displayName = item.name || "Unnamed User";
                                const sendingReset = sendingResetUid === item.id;

                                return (
                                    <article
                                        key={item.id}
                                        className="rounded-xl border border-slate-200 bg-white p-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#0d4a85]/20 bg-[#0d4a85]/10">
                                                    {item.photoURL ? (
                                                        <Image
                                                            src={item.photoURL}
                                                            alt={displayName}
                                                            fill
                                                            sizes="44px"
                                                            unoptimized
                                                            className="object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full w-full items-center justify-center text-xs font-bold text-[#0d4a85]">
                                                            {getInitials(displayName, item.email)}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="truncate font-semibold text-slate-900">
                                                            {displayName}
                                                        </h3>
                                                        {isSelf && (
                                                            <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                                                You
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="truncate text-xs text-slate-500">
                                                        {item.email || "No email"}
                                                    </p>
                                                </div>
                                            </div>

                                            <span
                                                className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getRoleBadgeClass(item.role)}`}
                                            >
                                                {formatRoleLabel(item.role)}
                                            </span>
                                        </div>

                                        <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                                            {item.designation && (
                                                <p>
                                                    <span className="font-medium text-slate-700">
                                                        Designation:
                                                    </span>{" "}
                                                    {item.designation}
                                                </p>
                                            )}
                                            {item.phone && (
                                                <p>
                                                    <span className="font-medium text-slate-700">
                                                        Phone:
                                                    </span>{" "}
                                                    {item.phone}
                                                </p>
                                            )}
                                            <p>
                                                <span className="font-medium text-slate-700">
                                                    Joined:
                                                </span>{" "}
                                                {formatJoinDate(item.createdAt)}
                                            </p>
                                        </div>

                                        <div className="mt-4 grid grid-cols-3 gap-2">
                                            <button
                                                type="button"
                                                onClick={() => handleSendResetEmail(item)}
                                                disabled={!item.email || Boolean(sendingResetUid)}
                                                className="flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-200 px-2 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                {sendingReset ? (
                                                    <span
                                                        className="loading loading-spinner loading-xs text-[#0d4a85]"
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                                                )}
                                                Link
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(item)}
                                                className="flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-200 px-2 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85]"
                                            >
                                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => openDeleteModal(item)}
                                                disabled={isSelf}
                                                className="flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-red-200 px-2 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                Delete
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </>
                )}
            </section>

            {/* Add New User modal */}
            {addModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <button
                        type="button"
                        aria-label="Close add user dialog"
                        onClick={closeAddModal}
                        className="fixed inset-0 bg-slate-900/45"
                    />

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="add-user-title"
                        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6"
                    >
                        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                            <div>
                                <h2
                                    id="add-user-title"
                                    className="text-lg font-bold text-slate-900"
                                >
                                    Add New User
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Create an account and send a Firebase password setup link.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeAddModal}
                                disabled={creatingUser}
                                aria-label="Close"
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700 disabled:opacity-50"
                            >
                                <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>

                        <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs leading-5 text-sky-900">
                            No password is required here. After clicking{" "}
                            <span className="font-semibold">Create &amp; Send Link</span>,
                            Firebase will email a password reset link so the member can set
                            their own password and sign in.
                        </div>

                        {addError && (
                            <div
                                role="alert"
                                className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                <AlertCircle
                                    className="mt-0.5 h-4 w-4 shrink-0"
                                    aria-hidden="true"
                                />
                                <p>{addError}</p>
                            </div>
                        )}

                        <form
                            onSubmit={handleCreateUser}
                            autoComplete="off"
                            className="mt-5 space-y-4"
                        >
                            <div>
                                <label
                                    htmlFor="add-user-name"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Full name *
                                </label>
                                <div className="relative">
                                    <User className={iconClass} aria-hidden="true" />
                                    <input
                                        id="add-user-name"
                                        type="text"
                                        required
                                        maxLength={120}
                                        value={addName}
                                        onChange={(e) => setAddName(e.target.value)}
                                        disabled={creatingUser}
                                        placeholder="Member full name"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="add-user-email"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Email address *
                                </label>
                                <div className="relative">
                                    <Mail className={iconClass} aria-hidden="true" />
                                    <input
                                        id="add-user-email"
                                        type="email"
                                        required
                                        autoComplete="off"
                                        value={addEmail}
                                        onChange={(e) => setAddEmail(e.target.value)}
                                        disabled={creatingUser}
                                        placeholder="member@example.com"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="add-user-role"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Role *
                                </label>
                                <div className="relative">
                                    <ShieldCheck className={iconClass} aria-hidden="true" />
                                    <select
                                        id="add-user-role"
                                        value={addRole}
                                        onChange={(e) => setAddRole(e.target.value)}
                                        disabled={creatingUser}
                                        className={inputClass}
                                    >
                                        <option value="reader">Reader</option>
                                        <option value="editor">Editor</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="add-user-designation"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Designation (optional)
                                    </label>
                                    <div className="relative">
                                        <User className={iconClass} aria-hidden="true" />
                                        <input
                                            id="add-user-designation"
                                            type="text"
                                            maxLength={120}
                                            value={addDesignation}
                                            onChange={(e) => setAddDesignation(e.target.value)}
                                            disabled={creatingUser}
                                            placeholder="e.g. Editor, Secretary"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="add-user-phone"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Phone (optional)
                                    </label>
                                    <div className="relative">
                                        <Phone className={iconClass} aria-hidden="true" />
                                        <input
                                            id="add-user-phone"
                                            type="tel"
                                            maxLength={40}
                                            value={addPhone}
                                            onChange={(e) => setAddPhone(e.target.value)}
                                            disabled={creatingUser}
                                            placeholder="+880 1XXX-XXXXXX"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="mb-1.5 flex items-center justify-between">
                                    <label
                                        htmlFor="add-user-bio"
                                        className="block text-sm font-medium text-slate-700"
                                    >
                                        Bio (optional)
                                    </label>
                                    <span className="text-xs text-slate-400">
                                        {addBio.length}/{MAX_BIO_LENGTH}
                                    </span>
                                </div>
                                <textarea
                                    id="add-user-bio"
                                    rows={3}
                                    maxLength={MAX_BIO_LENGTH}
                                    value={addBio}
                                    onChange={(e) => setAddBio(e.target.value)}
                                    disabled={creatingUser}
                                    placeholder="Short introduction..."
                                    className={`${inter.className} w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 caret-[#0d4a85] [color-scheme:light] placeholder:font-normal placeholder:text-slate-400 transition-colors focus:border-[#0d4a85] focus:outline-none focus:ring-2 focus:ring-[#0d4a85]/20 disabled:cursor-not-allowed disabled:bg-slate-50`}
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
                                <button
                                    type="button"
                                    onClick={closeAddModal}
                                    disabled={creatingUser}
                                    className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={creatingUser}
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0d4a85] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#093866] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {creatingUser ? (
                                        <span
                                            className="loading loading-spinner loading-xs"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <UserPlus className="h-4 w-4" aria-hidden="true" />
                                    )}
                                    {creatingUser ? "Creating..." : "Create & Send Link"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit user modal */}
            {editingUser && (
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
                        aria-labelledby="edit-user-title"
                        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6"
                    >
                        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                            <div>
                                <h2
                                    id="edit-user-title"
                                    className="text-lg font-bold text-slate-900"
                                >
                                    Edit User
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Update profile information and role permissions.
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

                        {/* User summary */}
                        <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#0d4a85]/20 bg-[#0d4a85]/10">
                                {editingUser.photoURL ? (
                                    <Image
                                        src={editingUser.photoURL}
                                        alt={editingUser.name || "User"}
                                        fill
                                        sizes="48px"
                                        unoptimized
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center text-sm font-bold text-[#0d4a85]">
                                        {getInitials(editingUser.name, editingUser.email)}
                                    </div>
                                )}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-slate-900">
                                    {editingUser.name || "Unnamed User"}
                                </p>
                                <p className="truncate text-xs text-slate-500">
                                    UID: {editingUser.id}
                                </p>
                                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                                    <Calendar className="h-3 w-3" aria-hidden="true" />
                                    Joined {formatJoinDate(editingUser.createdAt)}
                                </p>
                            </div>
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
                            <div>
                                <label
                                    htmlFor="edit-user-name"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Full name
                                </label>
                                <div className="relative">
                                    <User className={iconClass} aria-hidden="true" />
                                    <input
                                        id="edit-user-name"
                                        type="text"
                                        required
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        disabled={savingEdit}
                                        placeholder="User full name"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="edit-user-email"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Email address (read-only)
                                </label>
                                <div className="relative">
                                    <Mail className={iconClass} aria-hidden="true" />
                                    <input
                                        id="edit-user-email"
                                        type="email"
                                        value={editingUser.email || ""}
                                        disabled
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="edit-user-role"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Role
                                </label>
                                <div className="relative">
                                    <ShieldCheck className={iconClass} aria-hidden="true" />
                                    <select
                                        id="edit-user-role"
                                        value={editRole}
                                        onChange={(e) => setEditRole(e.target.value)}
                                        disabled={savingEdit || editingSelf}
                                        className={inputClass}
                                    >
                                        <option value="reader">Reader</option>
                                        <option value="editor">Editor</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                                {editingSelf && (
                                    <p className="mt-1 text-xs text-slate-500">
                                        Your own role cannot be changed here to prevent locking
                                        yourself out of Admin access.
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="edit-user-designation"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Designation (optional)
                                    </label>
                                    <div className="relative">
                                        <User className={iconClass} aria-hidden="true" />
                                        <input
                                            id="edit-user-designation"
                                            type="text"
                                            value={editDesignation}
                                            onChange={(e) => setEditDesignation(e.target.value)}
                                            disabled={savingEdit}
                                            placeholder="e.g. Editor, Secretary"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="edit-user-phone"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Phone (optional)
                                    </label>
                                    <div className="relative">
                                        <Phone className={iconClass} aria-hidden="true" />
                                        <input
                                            id="edit-user-phone"
                                            type="tel"
                                            value={editPhone}
                                            onChange={(e) => setEditPhone(e.target.value)}
                                            disabled={savingEdit}
                                            placeholder="+880 1XXX-XXXXXX"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="mb-1.5 flex items-center justify-between">
                                    <label
                                        htmlFor="edit-user-bio"
                                        className="block text-sm font-medium text-slate-700"
                                    >
                                        Bio (optional)
                                    </label>
                                    <span className="text-xs text-slate-400">
                                        {editBio.length}/{MAX_BIO_LENGTH}
                                    </span>
                                </div>
                                <textarea
                                    id="edit-user-bio"
                                    rows={3}
                                    maxLength={MAX_BIO_LENGTH}
                                    value={editBio}
                                    onChange={(e) => setEditBio(e.target.value)}
                                    disabled={savingEdit}
                                    placeholder="Short introduction..."
                                    className={`${inter.className} w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 caret-[#0d4a85] [color-scheme:light] placeholder:font-normal placeholder:text-slate-400 transition-colors focus:border-[#0d4a85] focus:outline-none focus:ring-2 focus:ring-[#0d4a85]/20 disabled:cursor-not-allowed disabled:bg-slate-50`}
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

            {/* Delete confirmation modal */}
            {deletingUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <button
                        type="button"
                        aria-label="Close delete dialog"
                        onClick={closeDeleteModal}
                        className="fixed inset-0 bg-slate-900/45"
                    />

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-user-title"
                        className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600">
                            <Trash2 className="h-5 w-5" aria-hidden="true" />
                        </div>

                        <h2
                            id="delete-user-title"
                            className="mt-4 text-lg font-bold text-slate-900"
                        >
                            Delete user account?
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                            You are about to permanently remove{" "}
                            <span className="font-semibold text-slate-900">
                                {deletingUser.name || deletingUser.email || "this user"}
                            </span>
                            .
                        </p>

                        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-5 text-amber-800">
                            This permanently deletes their Firebase Authentication login
                            account, Firestore profile document, and uploaded ImageKit
                            profile photo. This action cannot be undone.
                        </div>

                        {deleteError && (
                            <div
                                role="alert"
                                className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                            >
                                {deleteError}
                            </div>
                        )}

                        <div className="mt-6 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={closeDeleteModal}
                                disabled={deleting}
                                className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                disabled={deleting}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {deleting && (
                                    <span
                                        className="loading loading-spinner loading-xs"
                                        aria-hidden="true"
                                    />
                                )}
                                {deleting ? "Deleting..." : "Delete account"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
