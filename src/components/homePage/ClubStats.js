"use client";

import { useEffect, useRef, useState } from "react";
import CountUp from "react-countup";
import { CalendarDays, GraduationCap, History, UsersRound } from "lucide-react";

function buildStats(eventCount) {
    return [
        {
            id: "01",
            label: "Established",
            caption: "20 April 2015",
            value: 2015,
            start: 2000,
            Icon: History,
        },
        {
            id: "02",
            label: "Active Members",
            caption: "Student community",
            value: 500,
            suffix: "+",
            Icon: UsersRound,
        },
        {
            id: "03",
            label: "Events",
            caption: "Club initiatives",
            value: eventCount,
            Icon: CalendarDays,
        },
        {
            id: "04",
            label: "Alumni",
            caption: "Graduated network",
            value: 600,
            suffix: "+",
            Icon: GraduationCap,
        },
    ];
}

export default function ClubStats({ eventCount = 0 }) {
    const sectionRef = useRef(null);
    const [hasEntered, setHasEntered] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(false);

    const parsedCount = Number(eventCount);
    const safeEventCount =
        Number.isFinite(parsedCount) && parsedCount >= 0
            ? Math.floor(parsedCount)
            : 0;
    const stats = buildStats(safeEventCount);

    useEffect(() => {
        const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

        if (motionQuery.matches) {
            const rafId = window.requestAnimationFrame(() => {
                setReducedMotion(true);
                setHasEntered(true);
            });
            return () => window.cancelAnimationFrame(rafId);
        }

        const el = sectionRef.current;
        if (!el) return;

        if (typeof IntersectionObserver === "undefined") {
            const rafId = window.requestAnimationFrame(() => {
                setHasEntered(true);
            });
            return () => window.cancelAnimationFrame(rafId);
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setHasEntered(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.2 }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <section
            ref={sectionRef}
            className="relative overflow-hidden bg-white py-20 lg:py-24"
        >
            {/* Subtle top hairline matching Footer and Popup accents */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#0d4a85]/15 to-transparent"
            />

            <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex flex-col gap-5 border-b border-slate-100 pb-10 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#0d4a85]/15 bg-[#0d4a85]/[0.05] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0d4a85]">
                            <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-[#0d4a85]"
                            />
                            Our Impact
                        </span>
                        <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                            Our journey in{" "}
                            <span className="text-[#0d4a85]">numbers</span>
                        </h2>
                    </div>

                    <p className="max-w-md text-sm leading-6 text-slate-500 sm:text-base sm:leading-7 lg:text-right">
                        Milestones that reflect our community, growth, and
                        continued commitment to student leadership.
                    </p>
                </div>

                {/* Stats grid */}
                <dl className="mt-10 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4 lg:gap-6">
                    {stats.map(({ id, label, caption, value, start = 0, suffix = "", Icon }) => (
                        <div
                            key={label}
                            className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#0d4a85]/40 hover:shadow-lg hover:shadow-[#0d4a85]/10 sm:p-6 lg:p-7 motion-reduce:transform-none motion-reduce:transition-none"
                        >
                            {/* Top hover accent bar */}
                            <div
                                aria-hidden="true"
                                className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#0d4a85] via-sky-500 to-[#072b4f] transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transform-none motion-reduce:transition-none"
                            />

                            {/* Icon & index */}
                            <div className="flex items-start justify-between gap-3">
                                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/[0.06] text-[#0d4a85] transition-colors duration-300 group-hover:border-[#0d4a85] group-hover:bg-[#0d4a85] group-hover:text-white motion-reduce:transition-none">
                                    <Icon className="h-5 w-5" aria-hidden="true" />
                                </span>

                                <span
                                    aria-hidden="true"
                                    className="font-mono text-xs font-semibold tabular-nums text-slate-300 transition-colors duration-300 group-hover:text-[#0d4a85]/45"
                                >
                                    {id}
                                </span>
                            </div>

                            {/* Counter */}
                            <dd className="order-2 mt-7 text-3xl font-bold leading-none tabular-nums tracking-tight text-[#0d4a85] sm:mt-8 sm:text-4xl xl:text-5xl">
                                {hasEntered ? (
                                    reducedMotion || value === start ? (
                                        value
                                    ) : (
                                        <CountUp
                                            start={start}
                                            end={value}
                                            separator=""
                                            duration={2.2}
                                        />
                                    )
                                ) : (
                                    start
                                )}
                                {suffix && (
                                    <span className="ml-0.5 font-semibold text-sky-500">
                                        {suffix}
                                    </span>
                                )}
                            </dd>

                            {/* Label & caption */}
                            <div className="order-3 mt-3 border-t border-slate-100 pt-3">
                                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-900 sm:text-[13px]">
                                    {label}
                                </dt>
                                <p className="mt-0.5 text-[11px] text-slate-500 sm:text-xs">
                                    {caption}
                                </p>
                            </div>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}
