"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    Award,
    CalendarDays,
    ClipboardList,
    ExternalLink,
    GraduationCap,
    Handshake,
    History,
    Images,
    LayoutDashboard,
    LogOut,
    MailWarning,
    Megaphone,
    Menu,
    RefreshCw,
    ShieldAlert,
    ShieldCheck,
    UserCircle,
    UsersRound,
    X,
} from "lucide-react";
import DashboardLoading from "@/app/(dashboard)/dashboard/loading";
import { useAuth } from "@/context/AuthContext";

const NAV_ITEMS = [
    {
        label: "Overview",
        href: "/dashboard",
        icon: LayoutDashboard,
        access: "all",
    },
    {
        label: "Hero Slider",
        href: "/dashboard/slider",
        icon: Images,
        access: "editor",
    },
    {
        label: "Partners",
        href: "/dashboard/partners",
        icon: Handshake,
        access: "editor",
    },
    {
        label: "Timeline",
        href: "/dashboard/timeline",
        icon: History,
        access: "editor",
    },
    {
        label: "Committee",
        href: "/dashboard/committee",
        icon: UsersRound,
        access: "editor",
    },
    {
        label: "Faculty Advisors",
        href: "/dashboard/faculty-advisors",
        icon: GraduationCap,
        access: "editor",
    },
    {
        label: "Permanent Members",
        href: "/dashboard/permanent-members",
        icon: Award,
        access: "editor",
    },
    {
        label: "Joining Form",
        href: "/dashboard/joining-form",
        icon: ClipboardList,
        access: "editor",
    },
    {
        label: "Events",
        href: "/dashboard/events",
        icon: CalendarDays,
        access: "editor",
    },
    {
        label: "Popup",
        href: "/dashboard/popup",
        icon: Megaphone,
        access: "editor",
    },
    {
        label: "Users",
        href: "/dashboard/users",
        icon: ShieldCheck,
        access: "admin",
    },
    {
        label: "Profile",
        href: "/dashboard/profile",
        icon: UserCircle,
        access: "all",
    },
];

function isRouteActive(pathname, href) {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
}

function getUserInitial(name = "") {
    const trimmed = String(name || "").trim();
    return trimmed ? trimmed[0].toUpperCase() : "U";
}

function getRoleBadgeStyle(role) {
    if (role === "admin") {
        return "border-[#0d4a85]/20 bg-[#0d4a85]/10 text-[#0d4a85]";
    }
    if (role === "editor") {
        return "border-sky-200 bg-sky-50 text-sky-800";
    }
    return "border-slate-200 bg-slate-100 text-slate-600";
}

export default function DashboardShell({ children }) {
    const pathname = usePathname() || "/dashboard";
    const router = useRouter();

    const {
        user,
        profile,
        role,
        loading,
        isAdmin,
        isEditor,
        isAdminOrEditor,
        resendVerificationEmail,
        logOut,
    } = useAuth();

    const [mobileOpen, setMobileOpen] = useState(false);
    const [signingOut, setSigningOut] = useState(false);
    const [verifyStatus, setVerifyStatus] = useState({ type: "", text: "" });
    const [resending, setResending] = useState(false);

    const resolvedRole = String(role || profile?.role || "reader").toLowerCase();
    const hasAdminAccess = Boolean(isAdmin || resolvedRole === "admin");
    const canManageContent = Boolean(
        isAdminOrEditor ||
        isAdmin ||
        isEditor ||
        resolvedRole === "admin" ||
        resolvedRole === "editor"
    );

    // Redirect logged-out users from any /dashboard route directly to the homepage
    useEffect(() => {
        if (!loading && !user) {
            router.replace("/");
        }
    }, [loading, user, router]);

    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!mobileOpen) return;

        function handleKeyDown(event) {
            if (event.key === "Escape") {
                setMobileOpen(false);
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [mobileOpen]);

    const visibleNavItems = NAV_ITEMS.filter((item) => {
        if (item.access === "admin") return hasAdminAccess;
        if (item.access === "editor") return canManageContent;
        return true;
    });

    const activeNavItem = NAV_ITEMS.find((item) =>
        isRouteActive(pathname, item.href)
    );
    const isRouteAllowed = (() => {
        if (!activeNavItem) return true;
        if (activeNavItem.access === "admin") return hasAdminAccess;
        if (activeNavItem.access === "editor") return canManageContent;
        return true;
    })();

    const displayName =
        profile?.name || user?.displayName || user?.email?.split("@")[0] || "User";
    const displayEmail = user?.email || profile?.email || "";
    const avatarUrl = profile?.photoURL || user?.photoURL || "";

    async function handleSignOut() {
        if (signingOut) return;
        setSigningOut(true);
        try {
            await logOut();
            router.replace("/");
        } catch (err) {
            console.error("Failed to sign out:", err);
            setSigningOut(false);
        }
    }

    async function handleResendVerification() {
        if (resending || typeof resendVerificationEmail !== "function") return;
        setResending(true);
        setVerifyStatus({ type: "", text: "" });
        try {
            await resendVerificationEmail();
            setVerifyStatus({
                type: "success",
                text: "Verification email sent. Please check your inbox and spam folder.",
            });
        } catch (err) {
            setVerifyStatus({
                type: "error",
                text: err?.message || "Failed to send verification email.",
            });
        } finally {
            setResending(false);
        }
    }

    if (loading) {
        return (
            <div
                data-theme="light"
                className="flex min-h-screen bg-slate-50 text-slate-900"
            >
                <aside
                    aria-hidden="true"
                    className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white"
                >
                    <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5">
                        <div className="skeleton h-9 w-9 shrink-0 rounded-lg" />
                        <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="skeleton h-3.5 w-32 rounded" />
                            <div className="skeleton h-2.5 w-20 rounded" />
                        </div>
                    </div>

                    <div className="flex-1 space-y-2 px-3 py-4">
                        {Array.from({ length: 9 }).map((_, idx) => (
                            <div
                                key={idx}
                                className="flex items-center gap-3 rounded-xl px-3.5 py-2"
                            >
                                <div className="skeleton h-4 w-4 shrink-0 rounded" />
                                <div className="skeleton h-3.5 w-28 rounded" />
                            </div>
                        ))}
                    </div>

                    <div className="border-t border-slate-200 p-3">
                        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                            <div className="skeleton h-9 w-9 shrink-0 rounded-full" />
                            <div className="min-w-0 flex-1 space-y-1.5">
                                <div className="skeleton h-3 w-24 rounded" />
                                <div className="skeleton h-4 w-14 rounded-full" />
                            </div>
                        </div>
                    </div>
                </aside>

                <div className="flex min-w-0 flex-1 flex-col">
                    <header
                        aria-hidden="true"
                        className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden"
                    >
                        <div className="flex items-center gap-3">
                            <div className="skeleton h-9 w-9 rounded-lg" />
                            <div className="skeleton h-4 w-24 rounded" />
                        </div>
                        <div className="skeleton h-5 w-14 rounded-full" />
                    </header>

                    <div className="flex-1">
                        <DashboardLoading />
                    </div>
                </div>
            </div>
        );
    }

    if (!user) {
        return <div data-theme="light" className="min-h-screen bg-slate-50" />;
    }

    if (!user.emailVerified) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-amber-200 bg-amber-50 text-amber-600">
                        <MailWarning className="h-6 w-6" aria-hidden="true" />
                    </div>

                    <h1 className="mt-4 text-xl font-bold text-slate-900">
                        Verify your email
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                        We sent a verification link to{" "}
                        <span className="font-semibold text-slate-900">{displayEmail}</span>
                        . Please verify your email address before accessing the dashboard.
                    </p>

                    {verifyStatus.text && (
                        <p
                            className={`mt-4 rounded-lg border px-3 py-2 text-xs font-medium ${verifyStatus.type === "error"
                                ? "border-red-200 bg-red-50 text-red-700"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700"
                                }`}
                        >
                            {verifyStatus.text}
                        </p>
                    )}

                    <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0d4a85] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#093866]"
                        >
                            <RefreshCw className="h-4 w-4" aria-hidden="true" />
                            I verified my email
                        </button>
                        <button
                            type="button"
                            onClick={handleResendVerification}
                            disabled={resending}
                            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:opacity-50"
                        >
                            {resending ? "Sending..." : "Resend email"}
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={handleSignOut}
                        disabled={signingOut}
                        className="mt-5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-red-600"
                    >
                        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                        Sign out
                    </button>
                </div>
            </div>
        );
    }

    const sidebarContent = (
        <div className="flex h-full flex-col bg-white">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
                <Link
                    href="/dashboard"
                    className="flex min-w-0 items-center gap-2.5 text-[#0d4a85]"
                >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0d4a85] text-sm font-bold text-white">
                        BBC
                    </span>
                    <div className="min-w-0">
                        <p className="truncate text-sm font-bold leading-tight text-slate-900">
                            BUFT Business Club
                        </p>
                        <p className="text-[11px] font-medium text-slate-500">
                            Admin Dashboard
                        </p>
                    </div>
                </Link>

                <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
                >
                    <X className="h-4 w-4" aria-hidden="true" />
                </button>
            </div>

            <nav
                aria-label="Dashboard Navigation"
                className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
            >
                {visibleNavItems.map((item) => {
                    const Icon = item.icon;
                    const active = isRouteActive(pathname, item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${active
                                ? "bg-[#0d4a85] text-white shadow-sm"
                                : "text-slate-700 hover:bg-slate-100 hover:text-[#0d4a85]"
                                }`}
                        >
                            <Icon
                                className={`h-4 w-4 shrink-0 ${active ? "text-white" : "text-slate-400"
                                    }`}
                                aria-hidden="true"
                            />
                            <span className="truncate">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t border-slate-200 p-3">
                <div className="mb-3 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                    {avatarUrl ? (
                        <img
                            src={avatarUrl}
                            alt={displayName}
                            referrerPolicy="no-referrer"
                            className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
                        />
                    ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0d4a85] text-xs font-bold text-white">
                            {getUserInitial(displayName)}
                        </span>
                    )}
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-900">
                            {displayName}
                        </p>
                        <div className="mt-0.5 flex items-center gap-1.5">
                            <span
                                className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${getRoleBadgeStyle(
                                    resolvedRole
                                )}`}
                            >
                                {resolvedRole}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="space-y-1">
                    <Link
                        href="/"
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-[#0d4a85]"
                    >
                        <span>View Website</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>

                    <button
                        type="button"
                        onClick={handleSignOut}
                        disabled={signingOut}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                        {signingOut ? "Signing out..." : "Sign out"}
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div
            data-theme="light"
            className="flex min-h-screen bg-slate-50 text-slate-900"
        >
            <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0 lg:border-r lg:border-slate-200">
                {sidebarContent}
            </aside>

            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div className="relative z-10 h-full w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-xl">
                        {sidebarContent}
                    </div>
                    <button
                        type="button"
                        aria-label="Close navigation overlay"
                        onClick={() => setMobileOpen(false)}
                        className="fixed inset-0 cursor-default bg-slate-900/45"
                    />
                </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Open navigation menu"
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                        >
                            <Menu className="h-5 w-5" aria-hidden="true" />
                        </button>
                        <span className="text-sm font-bold text-[#0d4a85]">
                            {activeNavItem?.label || "Dashboard"}
                        </span>
                    </div>

                    <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${getRoleBadgeStyle(
                            resolvedRole
                        )}`}
                    >
                        {resolvedRole}
                    </span>
                </header>

                <div className="flex-1">
                    {isRouteAllowed ? (
                        children
                    ) : (
                        <main className="container mx-auto px-4 py-16 sm:px-6">
                            <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center">
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600">
                                    <ShieldAlert className="h-6 w-6" aria-hidden="true" />
                                </div>
                                <h1 className="mt-4 text-xl font-bold text-slate-900">
                                    Access Restricted
                                </h1>
                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    Your current role (
                                    <span className="font-semibold uppercase text-slate-900">
                                        {resolvedRole}
                                    </span>
                                    ) does not have permission to open this page.
                                </p>
                                <div className="mt-6 flex justify-center gap-2.5">
                                    <Link
                                        href="/dashboard"
                                        className="rounded-lg bg-[#0d4a85] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#093866]"
                                    >
                                        Go to Overview
                                    </Link>
                                    <Link
                                        href="/dashboard/profile"
                                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                    >
                                        My Profile
                                    </Link>
                                </div>
                            </div>
                        </main>
                    )}
                </div>
            </div>
        </div>
    );
}
