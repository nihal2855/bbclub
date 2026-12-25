"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, Clock } from "lucide-react";
import Link from "next/link";

function parseDeadlineMs(raw) {
    const str = String(raw || "").trim();
    if (!str) return NaN;

    // Date only: treat as end of day in Bangladesh Time (+06:00)
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
        return Date.parse(`${str}T23:59:59.999+06:00`);
    }

    // datetime-local without timezone: treat as Bangladesh Time (+06:00)
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(str)) {
        return Date.parse(`${str}+06:00`);
    }

    return Date.parse(str);
}

function formatDeadlineDisplay(ms) {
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

const applyButtonClass =
    "group relative isolate mt-6 inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full border-2 border-[#0d4a85] bg-[#0d4a85] py-1 pl-5 pr-1.5 text-base font-semibold text-white transition-colors duration-500 hover:text-[#0d4a85] before:absolute before:-inset-[2px] before:-z-10 before:-translate-x-full before:bg-white before:transition-transform before:duration-500 hover:before:translate-x-0";

const closedButtonClass =
    "mt-6 inline-flex cursor-not-allowed items-center justify-center rounded-full border-2 border-slate-300 bg-slate-100 px-6 py-2.5 text-center text-sm font-semibold text-slate-500 sm:text-base";

export default function JoiningFormActions({
    isOpen,
    href,
    isExternal,
    deadline,
    serverNowMs,
}) {
    const router = useRouter();
    const deadlineMs = parseDeadlineMs(deadline);
    const hasDeadline = Number.isFinite(deadlineMs);
    const hasServerNow = Number.isFinite(serverNowMs);
    const baseEligible = Boolean(isOpen && href);

    const [tick, setTick] = useState({ base: serverNowMs, elapsed: 0 });
    const elapsed = tick.base === serverNowMs ? tick.elapsed : 0;
    const now = hasServerNow ? serverNowMs + elapsed : null;

    // Refresh server timestamp if the browser restores a cached page via Back/Forward
    useEffect(() => {
        const handlePageShow = (event) => {
            if (event.persisted) {
                router.refresh();
            }
        };

        window.addEventListener("pageshow", handlePageShow);
        return () => window.removeEventListener("pageshow", handlePageShow);
    }, [router]);

    // Tick strictly with monotonic performance.now() so device clock changes cannot affect the timer
    useEffect(() => {
        if (!baseEligible || !hasDeadline || !hasServerNow) return;
        if (serverNowMs >= deadlineMs) return;

        const startPerf = performance.now();
        let intervalId = null;

        const syncElapsed = () => {
            const nextElapsed = Math.max(0, performance.now() - startPerf);
            setTick({ base: serverNowMs, elapsed: nextElapsed });
            if (serverNowMs + nextElapsed >= deadlineMs && intervalId !== null) {
                clearInterval(intervalId);
                intervalId = null;
            }
        };

        intervalId = setInterval(syncElapsed, 1000);

        const handleVisibility = () => {
            if (document.visibilityState === "visible") {
                syncElapsed();
            }
        };

        window.addEventListener("focus", syncElapsed);
        document.addEventListener("visibilitychange", handleVisibility);

        return () => {
            if (intervalId !== null) clearInterval(intervalId);
            window.removeEventListener("focus", syncElapsed);
            document.removeEventListener("visibilitychange", handleVisibility);
        };
    }, [baseEligible, hasDeadline, hasServerNow, deadlineMs, serverNowMs]);

    const isCheckingDeadline = baseEligible && hasDeadline && now === null;
    const isExpired = baseEligible && hasDeadline && now !== null && now >= deadlineMs;
    const canApply = baseEligible && (!hasDeadline || (now !== null && now < deadlineMs));
    const showCountdown = baseEligible && hasDeadline && !isExpired;
    const formattedDeadline = hasDeadline ? formatDeadlineDisplay(deadlineMs) : "";

    const remainingParts =
        showCountdown && now !== null
            ? getRemainingParts(deadlineMs - now)
            : { days: "--", hours: "--", minutes: "--", seconds: "--" };

    const units = [
        { label: "Days", value: remainingParts.days },
        { label: "Hours", value: remainingParts.hours },
        { label: "Minutes", value: remainingParts.minutes },
        { label: "Seconds", value: remainingParts.seconds },
    ];

    return (
        <div className="lg:col-span-7">
            {/* Status Badge */}
            <p
                className={`inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] ${canApply ? "text-[#0d4a85]" : "text-slate-600"
                    }`}
            >
                <span
                    className={`h-1.5 w-1.5 rounded-full ${canApply ? "bg-[#0d4a85]" : "bg-slate-400"
                        }`}
                />
                {isCheckingDeadline
                    ? "Checking status"
                    : canApply
                        ? "Membership open"
                        : "Registration closed"}
            </p>

            <h2 className="mt-6 text-balance text-4xl font-semibold leading-[1.15] tracking-tight text-slate-900 xl:text-5xl">
                Join <span className="text-[#0d4a85]">BUFT Business Club</span>
            </h2>

            <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-slate-600">
                This is the beginning of your journey with the club. We look for
                students who show curiosity, leadership potential and a strong sense of
                commitment to excellence.
            </p>

            <p className="mt-4 max-w-2xl text-pretty leading-7 text-slate-500">
                Learn from practitioners, compete with the best and build friendships
                that last.
            </p>

            {/* Live Countdown (until deadline) */}
            {showCountdown && (
                <div
                    aria-live="polite"
                    className="mt-6 max-w-md rounded-2xl border border-[#0d4a85]/15 bg-slate-50 p-4"
                >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#0d4a85]">
                        <span className="inline-flex items-center gap-1.5 uppercase tracking-[0.16em]">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            Deadline Countdown
                        </span>
                        {formattedDeadline && (
                            <span className="font-medium normal-case tracking-normal text-slate-500">
                                Closes {formattedDeadline} (BST)
                            </span>
                        )}
                    </div>

                    <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
                        {units.map((unit) => (
                            <div
                                key={unit.label}
                                className="rounded-xl border border-slate-200 bg-white px-2 py-2.5 text-center"
                            >
                                <p className="font-mono text-2xl font-bold leading-none tabular-nums text-[#0d4a85] sm:text-3xl">
                                    {unit.value}
                                </p>
                                <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                    {unit.label}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Deadline ended notice */}
            {isExpired && formattedDeadline && (
                <p className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                    <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    Deadline ended on {formattedDeadline} (BST)
                </p>
            )}

            {/* Action Button */}
            <div>
                {isCheckingDeadline ? (
                    <div
                        aria-hidden="true"
                        className="mt-6 h-[46px] w-44 rounded-full border-2 border-slate-200 bg-slate-100"
                    />
                ) : canApply ? (
                    isExternal ? (
                        <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={applyButtonClass}
                        >
                            Apply Now
                            <ArrowUp
                                className="h-8 w-8 rotate-45 rounded-full bg-white p-1.5 text-[#0d4a85] transition-all duration-300 group-hover:rotate-90 group-hover:bg-[#0d4a85] group-hover:text-white"
                                aria-hidden="true"
                            />
                        </a>
                    ) : (
                        <Link href={href} className={applyButtonClass}>
                            Apply Now
                            <ArrowUp
                                className="h-8 w-8 rotate-45 rounded-full bg-white p-1.5 text-[#0d4a85] transition-all duration-300 group-hover:rotate-90 group-hover:bg-[#0d4a85] group-hover:text-white"
                                aria-hidden="true"
                            />
                        </Link>
                    )
                ) : (
                    <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className={closedButtonClass}
                    >
                        Wait for registration to begin
                    </button>
                )}
            </div>
        </div>
    );
}
