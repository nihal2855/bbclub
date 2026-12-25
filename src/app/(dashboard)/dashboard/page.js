"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
    Activity,
    AlertCircle,
    AlertTriangle,
    ArrowRight,
    Award,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    ExternalLink,
    Globe,
    GraduationCap,
    Handshake,
    HardDrive,
    History,
    Images,
    Megaphone,
    RefreshCw,
    ShieldCheck,
    UserCircle,
    UsersRound,
    XCircle,
} from "lucide-react";
import {
    collection,
    doc,
    getCountFromServer,
    getDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

async function safeCollectionCount(collectionName) {
    try {
        const snap = await getCountFromServer(collection(db, collectionName));
        return snap.data().count;
    } catch (err) {
        console.error(`Failed to count ${collectionName}:`, err);
        return null;
    }
}

async function safeArrayDocCount(collectionName, docId, fieldName) {
    try {
        const snap = await getDoc(doc(db, collectionName, docId));
        if (!snap.exists()) return 0;
        const list = snap.data()?.[fieldName];
        return Array.isArray(list) ? list.length : 0;
    } catch (err) {
        console.error(`Failed to count ${collectionName}/${docId}:`, err);
        return null;
    }
}

async function safeJoiningFormStatus() {
    try {
        const snap = await getDoc(doc(db, "joiningForm", "main"));
        if (!snap.exists()) return "Not set";
        const data = snap.data() || {};
        if (data.isOpen !== true) return "Closed";
        const deadlineMs = data.deadline ? Date.parse(data.deadline) : NaN;
        if (Number.isFinite(deadlineMs) && deadlineMs <= Date.now()) {
            return "Expired";
        }
        return "Open";
    } catch (err) {
        console.error("Failed to load joiningForm status:", err);
        return null;
    }
}

async function safePopupStatus() {
    try {
        const snap = await getDoc(doc(db, "popup", "main"));
        if (!snap.exists()) return "Not set";
        const data = snap.data() || {};
        if (
            data.isEnabled === true &&
            typeof data.image === "string" &&
            data.image.trim()
        ) {
            return "On";
        }
        return "Off";
    } catch (err) {
        console.error("Failed to load popup status:", err);
        return null;
    }
}

function getStatusBadgeClass(status) {
    if (status === "Open" || status === "On") {
        return "border-emerald-200 bg-emerald-50 text-emerald-700";
    }
    if (status === "Expired") {
        return "border-amber-200 bg-amber-50 text-amber-700";
    }
    return "border-slate-200 bg-slate-100 text-slate-600";
}

function formatBytes(bytes) {
    const num = Number(bytes);
    if (!Number.isFinite(num) || num < 0) return "—";
    if (num < 1024) return `${num} B`;
    if (num < 1024 ** 2) return `${(num / 1024).toFixed(1)} KB`;
    if (num < 1024 ** 3) return `${(num / 1024 ** 2).toFixed(1)} MB`;
    return `${(num / 1024 ** 3).toFixed(2)} GB`;
}

function formatCount(value) {
    if (typeof value !== "number" || !Number.isFinite(value)) return "—";
    return value.toLocaleString("en-US");
}

function formatMs(ms) {
    if (typeof ms !== "number" || !Number.isFinite(ms)) return "—";
    if (ms >= 1000) return `${(ms / 1000).toFixed(2)} s`;
    return `${Math.round(ms)} ms`;
}

function getBarClass(percent) {
    if (percent >= 90) return "bg-red-500";
    if (percent >= 75) return "bg-amber-500";
    return "bg-[#0d4a85]";
}

function getHealthBadge(status) {
    if (status === "healthy") {
        return {
            label: "Healthy",
            className: "border-emerald-200 bg-emerald-50 text-emerald-700",
            Icon: CheckCircle2,
        };
    }
    if (status === "degraded") {
        return {
            label: "Degraded",
            className: "border-amber-200 bg-amber-50 text-amber-700",
            Icon: AlertTriangle,
        };
    }
    if (status === "down") {
        return {
            label: "Issue",
            className: "border-red-200 bg-red-50 text-red-700",
            Icon: XCircle,
        };
    }
    return {
        label: "Checking",
        className: "border-slate-200 bg-slate-100 text-slate-600",
        Icon: Activity,
    };
}

function getLatencyClass(ms) {
    if (typeof ms !== "number" || !Number.isFinite(ms)) return "text-slate-500";
    if (ms < 600) return "text-emerald-700";
    if (ms < 1500) return "text-amber-700";
    return "text-red-600";
}

function getCacheBadgeClass(cache) {
    const val = String(cache || "").toUpperCase();
    if (val === "HIT" || val === "PRERENDER") {
        return "border-emerald-200 bg-emerald-50 text-emerald-700";
    }
    if (val === "STALE" || val === "REVALIDATED") {
        return "border-amber-200 bg-amber-50 text-amber-700";
    }
    return "border-slate-200 bg-white text-slate-600";
}

function UsageBar({ label, valueText, limitText, value = 0, limit = 1 }) {
    const rawPct = limit > 0 ? (value / limit) * 100 : 0;
    const pct = Math.max(0, Math.min(100, rawPct));

    return (
        <div>
            <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-600">{label}</span>
                <span className="font-semibold tabular-nums text-slate-900">
                    {valueText}{" "}
                    <span className="font-normal text-slate-400">/ {limitText}</span>
                </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                    className={`h-full rounded-full transition-all duration-300 ${getBarClass(
                        pct
                    )}`}
                    style={{ width: `${pct}%` }}
                />
            </div>
        </div>
    );
}

export default function DashboardOverviewPage() {
    const { user, profile, role, loading, isAdmin, isEditor, isAdminOrEditor } =
        useAuth();

    const resolvedRole = String(role || profile?.role || "reader").toLowerCase();
    const hasAdminAccess = Boolean(isAdmin || resolvedRole === "admin");
    const canManageContent = Boolean(
        isAdminOrEditor ||
        isAdmin ||
        isEditor ||
        resolvedRole === "admin" ||
        resolvedRole === "editor"
    );

    const [stats, setStats] = useState({
        slider: null,
        partners: null,
        timeline: null,
        committees: null,
        advisors: null,
        permanentMembers: null,
        joiningForm: null,
        events: null,
        popup: null,
        users: null,
    });
    const [loadingStats, setLoadingStats] = useState(true);

    const [usage, setUsage] = useState(null);
    const [loadingUsage, setLoadingUsage] = useState(false);
    const [usageError, setUsageError] = useState("");

    const [siteHealth, setSiteHealth] = useState(null);
    const [loadingHealth, setLoadingHealth] = useState(false);
    const [healthError, setHealthError] = useState("");

    const loadStats = useCallback(async () => {
        if (!canManageContent) {
            setLoadingStats(false);
            return;
        }

        setLoadingStats(true);
        try {
            const [
                slider,
                partners,
                timeline,
                committees,
                advisors,
                permanentMembers,
                joiningForm,
                events,
                popup,
                users,
            ] = await Promise.all([
                safeCollectionCount("heroSliders"),
                safeCollectionCount("partners"),
                safeCollectionCount("timeline"),
                safeCollectionCount("committees"),
                safeArrayDocCount("facultyAdvisors", "main", "advisors"),
                safeArrayDocCount("permanentMembers", "main", "members"),
                safeJoiningFormStatus(),
                safeCollectionCount("events"),
                safePopupStatus(),
                hasAdminAccess ? safeCollectionCount("users") : Promise.resolve(null),
            ]);

            setStats({
                slider,
                partners,
                timeline,
                committees,
                advisors,
                permanentMembers,
                joiningForm,
                events,
                popup,
                users,
            });
        } finally {
            setLoadingStats(false);
        }
    }, [canManageContent, hasAdminAccess]);

    const loadUsage = useCallback(
        async (force = false) => {
            if (!hasAdminAccess || !user) return;
            setLoadingUsage(true);
            setUsageError("");
            try {
                const token = await user.getIdToken();
                const res = await fetch(
                    `/api/dashboard-usage${force ? "?force=1" : ""}`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                        cache: "no-store",
                    }
                );
                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    setUsageError(data?.error || "Failed to load ImageKit usage.");
                    return;
                }
                setUsage(data);
            } catch (err) {
                console.error("Failed to fetch cloud usage:", err);
                setUsageError("Network error while loading ImageKit usage.");
            } finally {
                setLoadingUsage(false);
            }
        },
        [hasAdminAccess, user]
    );

    const loadSiteHealth = useCallback(async () => {
        if (!hasAdminAccess || !user) return;
        setLoadingHealth(true);
        setHealthError("");
        try {
            const token = await user.getIdToken();
            const res = await fetch("/api/site-health", {
                headers: { Authorization: `Bearer ${token}` },
                cache: "no-store",
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setHealthError(data?.error || "Failed to check site health.");
                return;
            }
            setSiteHealth(data);
        } catch (err) {
            console.error("Failed to fetch site health:", err);
            setHealthError("Network error while checking site health.");
        } finally {
            setLoadingHealth(false);
        }
    }, [hasAdminAccess, user]);

    const handleRefreshMonitoring = useCallback(() => {
        loadUsage(true);
        loadSiteHealth();
    }, [loadUsage, loadSiteHealth]);

    useEffect(() => {
        if (loading || !user || !user.emailVerified) return;
        loadStats();
        if (hasAdminAccess) {
            loadUsage(false);
            loadSiteHealth();
        }
    }, [loading, user, hasAdminAccess, loadStats, loadUsage, loadSiteHealth]);

    const displayName =
        profile?.name || user?.displayName || user?.email?.split("@")[0] || "Member";

    const cards = [
        ...(canManageContent
            ? [
                {
                    title: "Hero Slider",
                    description: "Manage homepage banner slides, order, and images.",
                    href: "/dashboard/slider",
                    action: "Manage Slides",
                    count: stats.slider,
                    countLabel: stats.slider === 1 ? "slide" : "slides",
                    icon: Images,
                },
                {
                    title: "Partners",
                    description: "Add, reorder, or remove club partner logos.",
                    href: "/dashboard/partners",
                    action: "Manage Partners",
                    count: stats.partners,
                    countLabel: stats.partners === 1 ? "partner" : "partners",
                    icon: Handshake,
                },
                {
                    title: "Timeline",
                    description: "Update club milestones across the years.",
                    href: "/dashboard/timeline",
                    action: "Manage Timeline",
                    count: stats.timeline,
                    countLabel: stats.timeline === 1 ? "milestone" : "milestones",
                    icon: History,
                },
                {
                    title: "Committee",
                    description:
                        "Manage Executive Board, Executive, and Sub-Executive members.",
                    href: "/dashboard/committee",
                    action: "Manage Committees",
                    count: stats.committees,
                    countLabel: stats.committees === 1 ? "committee" : "committees",
                    icon: UsersRound,
                },
                {
                    title: "Faculty Advisors",
                    description:
                        "Add, reorder, edit, or remove Executive Mentors and advisors.",
                    href: "/dashboard/faculty-advisors",
                    action: "Manage Advisors",
                    count: stats.advisors,
                    countLabel: stats.advisors === 1 ? "advisor" : "advisors",
                    icon: GraduationCap,
                },
                {
                    title: "Permanent Members",
                    description:
                        "Add, reorder, edit, or remove former club leaders and EC batches.",
                    href: "/dashboard/permanent-members",
                    action: "Manage Members",
                    count: stats.permanentMembers,
                    countLabel:
                        stats.permanentMembers === 1 ? "member" : "members",
                    icon: Award,
                },
                {
                    title: "Joining Form",
                    description:
                        "Update membership poster, apply link, deadline, and open/closed status.",
                    href: "/dashboard/joining-form",
                    action: "Update Form",
                    statusText: stats.joiningForm,
                    icon: ClipboardList,
                },
                {
                    title: "Events",
                    description:
                        "Create and manage single or multi-day events, sponsors, and details.",
                    href: "/dashboard/events",
                    action: "Manage Events",
                    count: stats.events,
                    countLabel: stats.events === 1 ? "event" : "events",
                    icon: CalendarDays,
                },
                {
                    title: "Popup",
                    description:
                        "Manage the homepage popup image, redirect link, and on/off switch.",
                    href: "/dashboard/popup",
                    action: "Manage Popup",
                    statusText: stats.popup,
                    icon: Megaphone,
                },
            ]
            : []),
        ...(hasAdminAccess
            ? [
                {
                    title: "Users",
                    description: "Manage Admin, Editor, and Reader account roles.",
                    href: "/dashboard/users",
                    action: "Manage Users",
                    count: stats.users,
                    countLabel: stats.users === 1 ? "user" : "users",
                    icon: ShieldCheck,
                },
            ]
            : []),
        {
            title: "My Profile",
            description: "View your account info, role, and profile details.",
            href: "/dashboard/profile",
            action: "Open Profile",
            count: null,
            countLabel: "",
            icon: UserCircle,
        },
    ];

    const ik = usage?.imagekit;
    const isMonitoringBusy = loadingUsage || loadingHealth;
    const healthBadge = getHealthBadge(siteHealth?.overallStatus);
    const HealthIcon = healthBadge.Icon;
    const lastUpdatedAt = siteHealth?.checkedAt || usage?.fetchedAt || null;

    return (
        <main className="container mx-auto px-4 py-10 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-[#0d4a85] sm:text-3xl">
                        Welcome back, {displayName}
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        {canManageContent
                            ? "Manage BUFT Business Club content, events, leadership, advisors, and membership form from one place."
                            : "You are signed in as a Reader. You can view and manage your profile below."}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    {canManageContent && (
                        <button
                            type="button"
                            onClick={loadStats}
                            disabled={loadingStats}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <RefreshCw
                                className={`h-4 w-4 ${loadingStats ? "animate-spin" : ""}`}
                                aria-hidden="true"
                            />
                            {loadingStats ? "Refreshing..." : "Refresh Stats"}
                        </button>
                    )}

                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#0d4a85] px-4 py-2 text-sm font-semibold text-[#0d4a85] transition hover:bg-[#0d4a85] hover:text-white"
                    >
                        View Website
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </Link>
                </div>
            </div>

            {hasAdminAccess && (
                <section className="mt-8">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <Activity className="h-5 w-5 text-[#0d4a85]" aria-hidden="true" />
                            <h2 className="text-lg font-bold text-slate-900">
                                Usage &amp; Site Health
                            </h2>
                            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                                Admin Only
                            </span>
                        </div>

                        <div className="flex items-center gap-3">
                            {lastUpdatedAt && (
                                <span className="text-xs text-slate-500">
                                    Updated{" "}
                                    {new Date(lastUpdatedAt).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </span>
                            )}
                            <button
                                type="button"
                                onClick={handleRefreshMonitoring}
                                disabled={isMonitoringBusy}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <RefreshCw
                                    className={`h-3.5 w-3.5 ${isMonitoringBusy ? "animate-spin" : ""
                                        }`}
                                    aria-hidden="true"
                                />
                                Refresh Status
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        {/* ImageKit Card */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-5">
                            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/5 text-[#0d4a85]">
                                        <HardDrive className="h-5 w-5" aria-hidden="true" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-bold text-slate-900">
                                            ImageKit
                                        </h3>
                                        <p className="text-xs text-slate-500">
                                            {ik?.period || "Current month (Forever Free)"}
                                        </p>
                                    </div>
                                </div>

                                <a
                                    href="https://imagekit.io/dashboard"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0d4a85] hover:underline"
                                >
                                    Console
                                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                            </div>

                            {loadingUsage && !usage ? (
                                <div className="mt-4 space-y-4" aria-hidden="true">
                                    {[0, 1].map((i) => (
                                        <div key={i} className="space-y-1.5">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="skeleton h-3 w-28 rounded" />
                                                <div className="skeleton h-3 w-24 rounded" />
                                            </div>
                                            <div className="skeleton h-2 w-full rounded-full" />
                                        </div>
                                    ))}
                                    <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-4">
                                        {[0, 1, 2].map((i) => (
                                            <div
                                                key={i}
                                                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
                                            >
                                                <div className="skeleton h-2.5 w-14 rounded" />
                                                <div className="skeleton mt-2 h-4 w-12 rounded" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : usageError ? (
                                <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span>{usageError}</span>
                                </div>
                            ) : ik?.error ? (
                                <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-5 text-amber-800">
                                    {ik.error}
                                </p>
                            ) : ik ? (
                                <div className="mt-4 space-y-4">
                                    <UsageBar
                                        label="Bandwidth"
                                        value={ik.bandwidthBytes}
                                        limit={ik.limits?.bandwidthBytes ?? 1}
                                        valueText={formatBytes(ik.bandwidthBytes)}
                                        limitText="20 GB"
                                    />
                                    <UsageBar
                                        label="Media Library Storage"
                                        value={ik.mediaLibraryStorageBytes}
                                        limit={ik.limits?.storageBytes ?? 1}
                                        valueText={formatBytes(ik.mediaLibraryStorageBytes)}
                                        limitText="3 GB"
                                    />

                                    <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-4">
                                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                                            <p className="text-[11px] font-medium text-slate-500">
                                                Requests
                                            </p>
                                            <p className="mt-1 text-sm font-bold tabular-nums text-slate-900">
                                                {formatCount(ik.requestCount)}
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                                            <p className="text-[11px] font-medium text-slate-500">
                                                Video Units
                                            </p>
                                            <p className="mt-1 text-sm font-bold tabular-nums text-slate-900">
                                                {formatCount(ik.videoProcessingUnitsCount)} / 500
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                                            <p className="text-[11px] font-medium text-slate-500">
                                                Extensions
                                            </p>
                                            <p className="mt-1 text-sm font-bold tabular-nums text-slate-900">
                                                {formatCount(ik.extensionUnitsCount)} / 650
                                            </p>
                                        </div>
                                    </div>

                                    {ik.note && (
                                        <p className="text-[11px] text-slate-500">{ik.note}</p>
                                    )}
                                </div>
                            ) : (
                                <p className="mt-4 text-xs text-slate-500">
                                    No ImageKit usage data yet.
                                </p>
                            )}
                        </div>

                        {/* Site Health Card */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-5">
                            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/5 text-[#0d4a85]">
                                        <Globe className="h-5 w-5" aria-hidden="true" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-bold text-slate-900">
                                            Site Health
                                        </h3>
                                        <p className="text-xs capitalize text-slate-500">
                                            {siteHealth
                                                ? `${siteHealth.environment} environment`
                                                : "Live routes & connection check"}
                                        </p>
                                    </div>
                                </div>

                                <span
                                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${healthBadge.className}`}
                                >
                                    <HealthIcon className="h-3 w-3" aria-hidden="true" />
                                    {healthBadge.label}
                                </span>
                            </div>

                            {loadingHealth && !siteHealth ? (
                                <div className="mt-4 space-y-4" aria-hidden="true">
                                    <div className="grid grid-cols-3 gap-3">
                                        {[0, 1, 2].map((i) => (
                                            <div
                                                key={i}
                                                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
                                            >
                                                <div className="skeleton h-2.5 w-16 rounded" />
                                                <div className="skeleton mt-2 h-4 w-12 rounded" />
                                            </div>
                                        ))}
                                    </div>
                                    <div className="space-y-2">
                                        {[0, 1, 2, 3].map((i) => (
                                            <div key={i} className="skeleton h-8 w-full rounded-lg" />
                                        ))}
                                    </div>
                                </div>
                            ) : healthError ? (
                                <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span>{healthError}</span>
                                </div>
                            ) : siteHealth ? (
                                <div className="mt-4 space-y-4">
                                    <div className="grid grid-cols-3 gap-3">
                                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                                            <p className="text-[11px] font-medium text-slate-500">
                                                Pages Online
                                            </p>
                                            <p className="mt-1 text-sm font-bold tabular-nums text-slate-900">
                                                {siteHealth.summary.pagesUp} /{" "}
                                                {siteHealth.summary.pagesTotal}
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                                            <p className="text-[11px] font-medium text-slate-500">
                                                Avg Response
                                            </p>
                                            <p
                                                className={`mt-1 text-sm font-bold tabular-nums ${getLatencyClass(
                                                    siteHealth.summary.avgLatencyMs
                                                )}`}
                                            >
                                                {formatMs(siteHealth.summary.avgLatencyMs)}
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                                            <p className="text-[11px] font-medium text-slate-500">
                                                Database
                                            </p>
                                            <p className="mt-1 text-sm font-bold tabular-nums text-emerald-700">
                                                {formatMs(siteHealth.services?.firestore?.latencyMs)}
                                            </p>
                                        </div>
                                    </div>

                                    <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50/50">
                                        {siteHealth.pages.map((page) => (
                                            <li
                                                key={page.path}
                                                className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 text-xs"
                                            >
                                                <div className="flex min-w-0 items-center gap-2">
                                                    <span
                                                        aria-hidden="true"
                                                        className={`h-2 w-2 shrink-0 rounded-full ${page.ok
                                                            ? "bg-emerald-500"
                                                            : "bg-red-500"
                                                            }`}
                                                    />
                                                    <span className="truncate font-semibold text-slate-800">
                                                        {page.label}
                                                    </span>
                                                    <span className="hidden truncate font-mono text-[11px] text-slate-400 sm:inline">
                                                        {page.path}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-2 tabular-nums">
                                                    {page.cache && (
                                                        <span
                                                            className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase ${getCacheBadgeClass(
                                                                page.cache
                                                            )}`}
                                                        >
                                                            {page.cache}
                                                        </span>
                                                    )}
                                                    <span
                                                        className={`font-semibold ${page.ok
                                                            ? "text-emerald-700"
                                                            : "text-red-600"
                                                            }`}
                                                    >
                                                        {page.ok ? page.status : page.error}
                                                    </span>
                                                    <span className="w-14 text-right text-slate-500">
                                                        {formatMs(page.latencyMs)}
                                                    </span>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                                        <span className="truncate">
                                            URL:{" "}
                                            <span className="font-medium text-slate-700">
                                                {siteHealth.siteUrl}
                                            </span>
                                        </span>
                                        <span
                                            className={`font-semibold ${siteHealth.services?.siteUrlConfigured
                                                ? "text-emerald-700"
                                                : "text-amber-700"
                                                }`}
                                        >
                                            {siteHealth.services?.siteUrlConfigured
                                                ? "NEXT_PUBLIC_SITE_URL set"
                                                : "Using fallback origin"}
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                <p className="mt-4 text-xs text-slate-500">
                                    No site health data yet.
                                </p>
                            )}
                        </div>
                    </div>
                </section>
            )}

            <section className="mt-8">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900">Quick Access</h2>
                    <span className="rounded-full border border-[#0d4a85]/20 bg-[#0d4a85]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#0d4a85]">
                        {resolvedRole}
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {cards.map((card) => {
                        const Icon = card.icon;
                        const hasStatus = "statusText" in card;
                        const hasCount =
                            !hasStatus &&
                            card.href !== "/dashboard/profile" &&
                            canManageContent;

                        return (
                            <Link
                                key={card.href}
                                href={card.href}
                                className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#0d4a85]/40"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/5 text-[#0d4a85] transition group-hover:bg-[#0d4a85] group-hover:text-white">
                                        <Icon className="h-5 w-5" aria-hidden="true" />
                                    </div>

                                    {hasStatus && (
                                        <div className="text-right">
                                            {loadingStats ? (
                                                <div
                                                    className="skeleton h-5 w-14 rounded-full"
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                <span
                                                    className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${getStatusBadgeClass(
                                                        card.statusText
                                                    )}`}
                                                >
                                                    {card.statusText || "—"}
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    {hasCount && (
                                        <div className="text-right">
                                            {loadingStats ? (
                                                <div
                                                    className="flex flex-col items-end gap-1.5"
                                                    aria-hidden="true"
                                                >
                                                    <div className="skeleton h-6 w-10 rounded-md" />
                                                    <div className="skeleton h-2.5 w-12 rounded" />
                                                </div>
                                            ) : (
                                                <>
                                                    <p className="text-2xl font-bold leading-none text-slate-900">
                                                        {card.count === null ? "—" : card.count}
                                                    </p>
                                                    {card.count !== null && (
                                                        <p className="mt-1 text-[11px] font-medium text-slate-500">
                                                            {card.countLabel}
                                                        </p>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-[#0d4a85]">
                                    {card.title}
                                </h3>
                                <p className="mt-1 flex-1 text-xs leading-5 text-slate-600">
                                    {card.description}
                                </p>

                                <div className="mt-5 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-xs font-semibold text-[#0d4a85]">
                                    <span>{card.action}</span>
                                    <ArrowRight
                                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                                        aria-hidden="true"
                                    />
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>
        </main>
    );
}
