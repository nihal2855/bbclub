"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Inter } from "next/font/google";
import {
    EmailAuthProvider,
    reauthenticateWithCredential,
    updatePassword,
    updateProfile,
} from "firebase/auth";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import {
    AlertCircle,
    ArrowLeft,
    Calendar,
    Camera,
    CheckCircle2,
    Eye,
    EyeOff,
    Lock,
    LogOut,
    Mail,
    Phone,
    ShieldCheck,
    Trash2,
    User,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { auth, db } from "@/lib/firebase";

// Use Inter font with larger size and darker text for clear input readability
const inter = Inter({ subsets: ["latin"], display: "swap" });

const MAX_AVATAR_SIZE_MB = 2;
const MAX_BIO_LENGTH = 300;

const inputClass = `${inter.className} h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-4 text-base font-medium text-slate-900 caret-[#0d4a85] [color-scheme:light] placeholder:font-normal placeholder:text-slate-400 transition-colors focus:border-[#0d4a85] focus:outline-none focus:ring-2 focus:ring-[#0d4a85]/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500`;

const iconClass =
    "pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400";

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

function formatJoinDate(timestamp) {
    if (!timestamp) return "Recently joined";
    try {
        const date =
            typeof timestamp.toDate === "function"
                ? timestamp.toDate()
                : new Date(timestamp);
        if (Number.isNaN(date.getTime())) return "Recently joined";
        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    } catch {
        return "Recently joined";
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

function getPasswordErrorMessage(error) {
    switch (error?.code) {
        case "auth/wrong-password":
        case "auth/invalid-credential":
            return "Current password is incorrect.";
        case "auth/weak-password":
            return "New password is too weak. Please choose a stronger password.";
        case "auth/requires-recent-login":
            return "For security reasons, please sign out and sign in again before changing your password.";
        case "auth/too-many-requests":
            return "Too many attempts. Please try again later.";
        case "auth/network-request-failed":
            return "Network error. Please check your internet connection.";
        default:
            return error?.message || "Failed to update password.";
    }
}

function PasswordInput({
    id,
    label,
    value,
    onChange,
    disabled,
    placeholder,
    autoComplete,
}) {
    const [show, setShow] = useState(false);

    return (
        <div>
            <label
                htmlFor={id}
                className="mb-2 block text-sm font-medium text-slate-700"
            >
                {label}
            </label>
            <div className="relative">
                <Lock className={iconClass} aria-hidden="true" />
                <input
                    id={id}
                    name={id}
                    type={show ? "text" : "password"}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    autoComplete={autoComplete}
                    required
                    placeholder={placeholder}
                    className={`${inputClass} pr-14`}
                />
                <button
                    type="button"
                    onClick={() => setShow((prev) => !prev)}
                    aria-label={show ? "Hide password" : "Show password"}
                    aria-pressed={show}
                    className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-[#0d4a85]/10 hover:text-[#0d4a85]"
                >
                    {show ? (
                        <EyeOff className="h-5 w-5" aria-hidden="true" />
                    ) : (
                        <Eye className="h-5 w-5" aria-hidden="true" />
                    )}
                </button>
            </div>
        </div>
    );
}

export default function DashboardProfilePage() {
    const router = useRouter();
    const fileInputRef = useRef(null);
    const { user, profile, role, loading: authLoading, logOut } = useAuth();

    // Profile form state
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [designation, setDesignation] = useState("");
    const [bio, setBio] = useState("");

    // Avatar upload state
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");

    // Action states
    const [savingProfile, setSavingProfile] = useState(false);
    const [removingPhoto, setRemovingPhoto] = useState(false);
    const [signingOut, setSigningOut] = useState(false);
    const [profileMessage, setProfileMessage] = useState({ type: "", text: "" });

    // Password form state
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [savingPassword, setSavingPassword] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState({
        type: "",
        text: "",
    });

    // Redirect signed-out visitors to sign in
    useEffect(() => {
        if (!authLoading && !user && !signingOut) {
            router.replace("/sign-in");
        }
    }, [authLoading, user, signingOut, router]);

    // Populate profile fields when Firestore profile loads or updates
    useEffect(() => {
        if (!user) return;
        setName(profile?.name ?? user.displayName ?? "");
        setPhone(profile?.phone ?? "");
        setDesignation(profile?.designation ?? "");
        setBio(profile?.bio ?? "");
    }, [
        user,
        profile?.id,
        profile?.name,
        profile?.phone,
        profile?.designation,
        profile?.bio,
    ]);

    // Create and clean up local avatar preview URL
    useEffect(() => {
        if (!selectedFile) {
            setPreviewUrl("");
            return;
        }
        const url = URL.createObjectURL(selectedFile);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [selectedFile]);

    async function deleteFromImageKit(fileId) {
        if (!fileId) return { ok: true };
        const res = await fetch("/api/imagekit-delete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileId }),
        });
        return { ok: res.ok };
    }

    function handleFileChange(event) {
        setProfileMessage({ type: "", text: "" });
        const file = event.target.files?.[0];
        if (!file) {
            setSelectedFile(null);
            return;
        }

        if (!file.type.startsWith("image/")) {
            setProfileMessage({
                type: "error",
                text: "Please select a valid image file (JPG, PNG, WebP, or AVIF).",
            });
            event.target.value = "";
            return;
        }

        if (file.size > MAX_AVATAR_SIZE_MB * 1024 * 1024) {
            setProfileMessage({
                type: "error",
                text: `Profile photo size must be under ${MAX_AVATAR_SIZE_MB} MB.`,
            });
            event.target.value = "";
            return;
        }

        setSelectedFile(file);
    }

    function handleCancelSelectedFile() {
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    async function handleProfileSubmit(event) {
        event.preventDefault();
        setProfileMessage({ type: "", text: "" });

        const activeUser = auth.currentUser || user;
        if (!activeUser) {
            setProfileMessage({
                type: "error",
                text: "Your session has expired. Please sign in again.",
            });
            return;
        }

        if (!profile) {
            setProfileMessage({
                type: "error",
                text: "User profile document was not found. Please sign out and sign in again.",
            });
            return;
        }

        const cleanName = name.trim();
        const cleanPhone = phone.trim();
        const cleanDesignation = designation.trim();
        const cleanBio = bio.trim();

        if (!cleanName) {
            setProfileMessage({
                type: "error",
                text: "Full name is required.",
            });
            return;
        }

        if (cleanBio.length > MAX_BIO_LENGTH) {
            setProfileMessage({
                type: "error",
                text: `Bio must be ${MAX_BIO_LENGTH} characters or fewer.`,
            });
            return;
        }

        setSavingProfile(true);
        let uploadedFileId = "";
        const previousFileId = profile.photoFileId || "";
        let nextPhotoURL = profile.photoURL || activeUser.photoURL || "";
        let nextPhotoFileId = previousFileId;

        try {
            // 1) Upload new avatar to ImageKit if selected
            if (selectedFile) {
                const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
                if (!publicKey) {
                    throw new Error(
                        "NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY is not set in your .env file."
                    );
                }

                const authRes = await fetch("/api/imagekit-auth", {
                    cache: "no-store",
                });
                if (!authRes.ok) {
                    throw new Error("Failed to get ImageKit upload signature.");
                }
                const { token, expire, signature } = await authRes.json();

                const formData = new FormData();
                formData.append("file", selectedFile);
                formData.append("fileName", selectedFile.name);
                formData.append("publicKey", publicKey);
                formData.append("signature", signature);
                formData.append("expire", String(expire));
                formData.append("token", token);
                formData.append("folder", "/avatars");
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
                nextPhotoURL = uploadData.url;
                nextPhotoFileId = uploadedFileId;
            }

            // 2) Update Firestore user document without modifying the role field
            await updateDoc(doc(db, "users", activeUser.uid), {
                name: cleanName,
                phone: cleanPhone,
                designation: cleanDesignation,
                bio: cleanBio,
                photoURL: nextPhotoURL,
                photoFileId: nextPhotoFileId,
                updatedAt: serverTimestamp(),
            });

            // 3) Keep Firebase Auth profile fields in sync
            await updateProfile(activeUser, {
                displayName: cleanName,
                photoURL: nextPhotoURL,
            });

            // 4) Remove old avatar from ImageKit after Firestore update succeeds
            let cleanupWarning = false;
            if (
                uploadedFileId &&
                previousFileId &&
                previousFileId !== uploadedFileId
            ) {
                try {
                    const deleteResult = await deleteFromImageKit(previousFileId);
                    cleanupWarning = !deleteResult.ok;
                } catch {
                    cleanupWarning = true;
                }
            }

            handleCancelSelectedFile();
            setProfileMessage({
                type: "success",
                text: cleanupWarning
                    ? "Profile updated successfully. Your previous photo may need to be removed manually from ImageKit."
                    : "Profile updated successfully.",
            });
        } catch (err) {
            // Clean up newly uploaded avatar if saving to Firestore failed
            if (uploadedFileId) {
                try {
                    await deleteFromImageKit(uploadedFileId);
                } catch {
                    // Keep original error visible
                }
            }
            setProfileMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. Please verify your email and try again."
                        : err.message || "Failed to update profile.",
            });
        } finally {
            setSavingProfile(false);
        }
    }

    async function handleRemovePhoto() {
        if (selectedFile) {
            handleCancelSelectedFile();
            return;
        }

        const activeUser = auth.currentUser || user;
        if (!activeUser || !profile?.photoURL) return;

        const confirmed = window.confirm(
            "Are you sure you want to remove your profile photo?"
        );
        if (!confirmed) return;

        setRemovingPhoto(true);
        setProfileMessage({ type: "", text: "" });
        const previousFileId = profile.photoFileId || "";

        try {
            await updateDoc(doc(db, "users", activeUser.uid), {
                photoURL: "",
                photoFileId: "",
                updatedAt: serverTimestamp(),
            });

            await updateProfile(activeUser, {
                photoURL: "",
            });

            let cleanupWarning = false;
            if (previousFileId) {
                try {
                    const deleteResult = await deleteFromImageKit(previousFileId);
                    cleanupWarning = !deleteResult.ok;
                } catch {
                    cleanupWarning = true;
                }
            }

            setProfileMessage({
                type: "success",
                text: cleanupWarning
                    ? "Profile photo removed, but please check and delete the old file manually in ImageKit."
                    : "Profile photo removed.",
            });
        } catch (err) {
            setProfileMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied while removing photo."
                        : err.message || "Failed to remove profile photo.",
            });
        } finally {
            setRemovingPhoto(false);
        }
    }

    async function handlePasswordSubmit(event) {
        event.preventDefault();
        setPasswordMessage({ type: "", text: "" });

        const activeUser = auth.currentUser || user;
        if (!activeUser?.email) {
            setPasswordMessage({
                type: "error",
                text: "Unable to verify your current account.",
            });
            return;
        }

        if (newPassword.length < 8) {
            setPasswordMessage({
                type: "error",
                text: "New password must be at least 8 characters.",
            });
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordMessage({
                type: "error",
                text: "New passwords do not match.",
            });
            return;
        }

        if (currentPassword === newPassword) {
            setPasswordMessage({
                type: "error",
                text: "New password must be different from your current password.",
            });
            return;
        }

        setSavingPassword(true);
        try {
            const credential = EmailAuthProvider.credential(
                activeUser.email,
                currentPassword
            );
            await reauthenticateWithCredential(activeUser, credential);
            await updatePassword(activeUser, newPassword);

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setPasswordMessage({
                type: "success",
                text: "Password changed successfully.",
            });
        } catch (err) {
            setPasswordMessage({
                type: "error",
                text: getPasswordErrorMessage(err),
            });
        } finally {
            setSavingPassword(false);
        }
    }

    async function handleSignOut() {
        setSigningOut(true);
        try {
            await logOut();
            router.replace("/sign-in");
        } catch (err) {
            setSigningOut(false);
            setProfileMessage({
                type: "error",
                text: err.message || "Failed to sign out.",
            });
        }
    }

    if (authLoading || !user) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-white px-4">
                <div className="flex flex-col items-center gap-3 text-slate-600">
                    <span
                        className="loading loading-spinner loading-md text-[#0d4a85]"
                        aria-hidden="true"
                    />
                    <p className="text-sm font-medium">Loading profile...</p>
                </div>
            </main>
        );
    }

    const savedPhotoUrl = profile?.photoURL || user.photoURL || "";
    const displayPhotoUrl = previewUrl || savedPhotoUrl;
    const displayName = profile?.name || user.displayName || "User";
    const hasPasswordProvider = Boolean(
        user.providerData?.some((provider) => provider.providerId === "password")
    );
    const isFormBusy = savingProfile || removingPhoto;

    return (
        <main className="container mx-auto px-4 py-10 sm:px-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                    <div className="mb-3 flex flex-wrap items-center gap-3">
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85]"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            Dashboard
                        </Link>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85]"
                        >
                            Website
                        </Link>
                    </div>
                    <h1 className="text-2xl font-bold text-[#0d4a85] sm:text-3xl">
                        My Profile
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Manage your personal information, profile photo, and account
                        security.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    {signingOut ? "Signing out..." : "Sign out"}
                </button>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
                {/* Left column: account overview */}
                <aside className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-1">
                    <div className="flex flex-col items-center text-center">
                        <div className="relative h-28 w-28 overflow-hidden rounded-full border-2 border-[#0d4a85]/20 bg-[#0d4a85]/10">
                            {displayPhotoUrl ? (
                                <Image
                                    src={displayPhotoUrl}
                                    alt={displayName}
                                    fill
                                    sizes="112px"
                                    unoptimized
                                    className="object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-[#0d4a85]">
                                    {getInitials(displayName, user.email)}
                                </div>
                            )}
                        </div>

                        {selectedFile && (
                            <span className="mt-3 rounded-full border border-amber-200 bg-amber-50 px-3 py-0.5 text-xs font-medium text-amber-800">
                                Unsaved preview
                            </span>
                        )}

                        <h2 className="mt-4 text-lg font-bold text-slate-900">
                            {displayName}
                        </h2>
                        {profile?.designation && (
                            <p className="mt-0.5 text-sm text-slate-600">
                                {profile.designation}
                            </p>
                        )}

                        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                            <span
                                className={`rounded-full border px-3 py-1 text-xs font-semibold ${getRoleBadgeClass(role)}`}
                            >
                                {formatRoleLabel(role)}
                            </span>
                            {user.emailVerified && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                    Verified
                                </span>
                            )}
                        </div>

                        {/* Photo controls */}
                        <div className="mt-6 flex w-full flex-col gap-2">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                disabled={isFormBusy}
                                className="hidden"
                            />
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isFormBusy}
                                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#0d4a85] bg-white px-4 py-2 text-sm font-semibold text-[#0d4a85] transition hover:bg-[#0d4a85]/5 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Camera className="h-4 w-4" aria-hidden="true" />
                                {displayPhotoUrl ? "Change photo" : "Upload photo"}
                            </button>

                            {(selectedFile || savedPhotoUrl) && (
                                <button
                                    type="button"
                                    onClick={handleRemovePhoto}
                                    disabled={isFormBusy}
                                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    {selectedFile
                                        ? "Cancel selection"
                                        : removingPhoto
                                            ? "Removing..."
                                            : "Remove photo"}
                                </button>
                            )}

                            <p className="mt-1 text-xs text-slate-500">
                                JPG, PNG, WebP, or AVIF. Max {MAX_AVATAR_SIZE_MB} MB.
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 space-y-3 border-t border-slate-200 pt-5 text-sm">
                        <div className="flex items-start gap-2.5 text-slate-600">
                            <Mail
                                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                                aria-hidden="true"
                            />
                            <span className="break-all">{user.email}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-slate-600">
                            <Calendar
                                className="h-4 w-4 shrink-0 text-slate-400"
                                aria-hidden="true"
                            />
                            <span>Joined {formatJoinDate(profile?.createdAt)}</span>
                        </div>
                    </div>
                </aside>

                {/* Right column: edit forms */}
                <div className="space-y-6 lg:col-span-2">
                    {/* Personal information form */}
                    <form
                        onSubmit={handleProfileSubmit}
                        className="rounded-xl border border-slate-200 bg-white p-6"
                    >
                        <h2 className="text-lg font-semibold text-slate-900">
                            Profile Details
                        </h2>
                        <p className="mt-1 text-sm text-slate-600">
                            Update your display details and click Save Changes to apply
                            updates including a new photo.
                        </p>

                        {profileMessage.text && (
                            <div
                                role={profileMessage.type === "error" ? "alert" : "status"}
                                className={`mt-5 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${profileMessage.type === "error"
                                        ? "border-red-200 bg-red-50 text-red-700"
                                        : "border-emerald-200 bg-emerald-50 text-emerald-700"
                                    }`}
                            >
                                {profileMessage.type === "error" ? (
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
                                <p>{profileMessage.text}</p>
                            </div>
                        )}

                        <div className="mt-6 grid gap-5 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label
                                    htmlFor="profile-name"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Full name
                                </label>
                                <div className="relative">
                                    <User className={iconClass} aria-hidden="true" />
                                    <input
                                        id="profile-name"
                                        type="text"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        disabled={isFormBusy}
                                        placeholder="Your full name"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="profile-email"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Email address
                                </label>
                                <div className="relative">
                                    <Mail className={iconClass} aria-hidden="true" />
                                    <input
                                        id="profile-email"
                                        type="email"
                                        value={user.email || ""}
                                        disabled
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="profile-role"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Account role
                                </label>
                                <div className="relative">
                                    <ShieldCheck className={iconClass} aria-hidden="true" />
                                    <input
                                        id="profile-role"
                                        type="text"
                                        value={formatRoleLabel(role)}
                                        disabled
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="profile-phone"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Phone number (optional)
                                </label>
                                <div className="relative">
                                    <Phone className={iconClass} aria-hidden="true" />
                                    <input
                                        id="profile-phone"
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        disabled={isFormBusy}
                                        placeholder="e.g. +880 1XXX-XXXXXX"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="profile-designation"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Designation (optional)
                                </label>
                                <div className="relative">
                                    <User className={iconClass} aria-hidden="true" />
                                    <input
                                        id="profile-designation"
                                        type="text"
                                        value={designation}
                                        onChange={(e) => setDesignation(e.target.value)}
                                        disabled={isFormBusy}
                                        placeholder="e.g. Event Secretary, Editor"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-2">
                                <div className="mb-2 flex items-center justify-between">
                                    <label
                                        htmlFor="profile-bio"
                                        className="block text-sm font-medium text-slate-700"
                                    >
                                        Bio (optional)
                                    </label>
                                    <span className="text-xs text-slate-400">
                                        {bio.length}/{MAX_BIO_LENGTH}
                                    </span>
                                </div>
                                <textarea
                                    id="profile-bio"
                                    rows={4}
                                    maxLength={MAX_BIO_LENGTH}
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    disabled={isFormBusy}
                                    placeholder="Write a short introduction about yourself..."
                                    className={`${inter.className} w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-medium text-slate-900 caret-[#0d4a85] [color-scheme:light] placeholder:font-normal placeholder:text-slate-400 transition-colors focus:border-[#0d4a85] focus:outline-none focus:ring-2 focus:ring-[#0d4a85]/20 disabled:cursor-not-allowed disabled:bg-slate-50`}
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-200 pt-5">
                            <button
                                type="submit"
                                disabled={isFormBusy}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0d4a85] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#093866] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {savingProfile && (
                                    <span
                                        className="loading loading-spinner loading-xs"
                                        aria-hidden="true"
                                    />
                                )}
                                {savingProfile ? "Saving changes..." : "Save changes"}
                            </button>
                        </div>
                    </form>

                    {/* Security / change password section */}
                    <section className="rounded-xl border border-slate-200 bg-white p-6">
                        <h2 className="text-lg font-semibold text-slate-900">
                            Change Password
                        </h2>

                        {hasPasswordProvider ? (
                            <form onSubmit={handlePasswordSubmit} className="mt-4 space-y-5">
                                <p className="text-sm text-slate-600">
                                    Enter your current password to verify your identity before
                                    setting a new password.
                                </p>

                                {passwordMessage.text && (
                                    <div
                                        role={passwordMessage.type === "error" ? "alert" : "status"}
                                        className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${passwordMessage.type === "error"
                                                ? "border-red-200 bg-red-50 text-red-700"
                                                : "border-emerald-200 bg-emerald-50 text-emerald-700"
                                            }`}
                                    >
                                        {passwordMessage.type === "error" ? (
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
                                        <p>{passwordMessage.text}</p>
                                    </div>
                                )}

                                <PasswordInput
                                    id="current-password"
                                    label="Current password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    disabled={savingPassword}
                                    autoComplete="current-password"
                                    placeholder="Enter your current password"
                                />

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <PasswordInput
                                        id="new-password"
                                        label="New password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        disabled={savingPassword}
                                        autoComplete="new-password"
                                        placeholder="At least 8 characters"
                                    />
                                    <PasswordInput
                                        id="confirm-new-password"
                                        label="Confirm new password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        disabled={savingPassword}
                                        autoComplete="new-password"
                                        placeholder="Re-enter new password"
                                    />
                                </div>

                                <div className="flex items-center justify-end border-t border-slate-200 pt-5">
                                    <button
                                        type="submit"
                                        disabled={savingPassword}
                                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#0d4a85] bg-white px-5 py-2.5 text-sm font-semibold text-[#0d4a85] transition hover:bg-[#0d4a85] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {savingPassword && (
                                            <span
                                                className="loading loading-spinner loading-xs"
                                                aria-hidden="true"
                                            />
                                        )}
                                        {savingPassword ? "Updating..." : "Update password"}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <p className="mt-2 text-sm text-slate-600">
                                Your account uses an external sign-in provider (such as Google),
                                so password changes are managed through that provider.
                            </p>
                        )}
                    </section>
                </div>
            </div>
        </main>
    );
}
