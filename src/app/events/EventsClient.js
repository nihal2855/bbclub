"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowUp,
    CalendarClock,
    CalendarDays,
    ChevronRight,
    CircleCheck,
    Clock,
    MapPin,
    Radio,
    RotateCcw,
} from "lucide-react";
import { getDateBadgeParts } from "@/lib/events";

const STATUS = {
    upcoming: {
        label: "Upcoming",
        Icon: CalendarClock,
        style: "bg-amber-100 text-amber-800",
    },
    running: {
        label: "Running",
        Icon: Radio,
        style: "bg-emerald-100 text-emerald-800",
    },
    ended: {
        label: "Ended",
        Icon: CircleCheck,
        style: "bg-slate-200 text-slate-700",
    },
};

const TABS = [
    { key: "all", label: "All", dot: "" },
    { key: "upcoming", label: "Upcoming", dot: "bg-amber-400" },
    { key: "running", label: "Running", dot: "bg-emerald-500" },
    { key: "ended", label: "Ended", dot: "bg-slate-400" },
];

const SUMMARY_ITEMS = [
    { key: "all", label: "Total", dot: "bg-[#0d4a85]" },
    { key: "upcoming", label: "Upcoming", dot: "bg-amber-400" },
    { key: "running", label: "Running", dot: "bg-emerald-500" },
    { key: "ended", label: "Ended", dot: "bg-slate-400" },
];

export default function EventsClient({ events = [] }) {
    const [filter, setFilter] = useState("all");

    const counts = {
        all: events.length,
        upcoming: events.filter((e) => e.status === "upcoming").length,
        running: events.filter((e) => e.status === "running").length,
        ended: events.filter((e) => e.status === "ended").length,
    };

    const isFiltered = filter !== "all";
    const visible = events.filter((e) => filter === "all" || e.status === filter);

    const summaryStats = [
        { value: counts.all, label: "Total Events" },
        { value: counts.upcoming, label: "Upcoming" },
        { value: counts.running, label: "Running" },
        { value: counts.ended, label: "Ended" },
    ];

    return (
        <main className="bg-white">
            {/* Day-mode editorial header matching Faculty Advisors background */}
            <section className="relative overflow-hidden border-b border-slate-200 bg-white py-14 sm:py-16 lg:py-20">
                {/* Background Grid */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(13,74,133,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(13,74,133,0.055)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_80%_90%_at_50%_0%,#000_45%,transparent_100%)]"
                />

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_65%_100%_at_50%_0%,rgba(13,74,133,0.09),transparent_75%)]"
                />

                <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
                    <nav
                        aria-label="Breadcrumb"
                        className="flex items-center gap-1.5 text-xs font-medium text-slate-500"
                    >
                        <Link
                            href="/"
                            className="rounded-sm transition-colors hover:text-[#0d4a85] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85]"
                        >
                            Home
                        </Link>
                        <ChevronRight
                            className="h-3.5 w-3.5 text-slate-400"
                            aria-hidden="true"
                        />
                        <span
                            className="font-semibold text-[#0d4a85]"
                            aria-current="page"
                        >
                            Events
                        </span>
                    </nav>

                    <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
                        <div className="max-w-2xl">
                            <span className="inline-flex items-center gap-2 rounded-full border border-[#0d4a85]/15 bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0d4a85]">
                                <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 rounded-full bg-[#0d4a85]"
                                />
                                Events &amp; Programs
                            </span>

                            <h1 className="mt-5 text-balance text-3xl font-bold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl">
                                Our{" "}
                                <span className="text-[#0d4a85]">Events</span>
                            </h1>

                            <p className="mt-4 max-w-xl text-pretty text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                                Moments where our members learn, compete and
                                connect.
                            </p>
                        </div>

                        {/* Restored heading status summary card */}
                        <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:grid-cols-4 lg:shrink-0">
                            {SUMMARY_ITEMS.map(({ key, label, dot }, idx) => (
                                <div
                                    key={key}
                                    className={`border-slate-200 px-5 py-4 text-left sm:min-w-[108px] sm:text-center ${idx < 2 ? "border-b sm:border-b-0" : ""
                                        } ${idx % 2 === 0 ? "border-r" : ""} ${idx < 3 ? "sm:border-r" : "sm:border-r-0"
                                        }`}
                                >
                                    <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 sm:justify-center">
                                        <span
                                            aria-hidden="true"
                                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`}
                                        />
                                        {label}
                                    </dt>
                                    <dd className="mt-1.5 text-2xl font-bold leading-none tabular-nums tracking-tight text-[#0d4a85]">
                                        {counts[key]}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </div>

                {/* Bottom Accent */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[#0d4a85]/35 via-[#0d4a85]/10 to-transparent"
                />
            </section>

            {/* Filter toolbar & events grid */}
            <section className="bg-white py-12 sm:py-16 lg:py-20">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Framed day-mode filter bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/75 p-2.5 sm:gap-4">
                        <div
                            role="group"
                            aria-label="Filter events"
                            className="max-w-full overflow-x-auto pb-0.5 sm:pb-0"
                        >
                            <div className="inline-flex min-w-max items-center gap-1 rounded-xl bg-white p-1 ring-1 ring-slate-200/80">
                                {TABS.map((tab) => {
                                    const active = filter === tab.key;
                                    return (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => setFilter(tab.key)}
                                            className={`flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85] focus-visible:ring-offset-1 ${active
                                                ? "bg-[#0d4a85] text-white shadow-sm shadow-[#0d4a85]/25"
                                                : "text-slate-600 hover:bg-[#0d4a85]/[0.07] hover:text-[#0d4a85]"
                                                }`}
                                        >
                                            {tab.dot && (
                                                <span
                                                    aria-hidden="true"
                                                    className={`h-2 w-2 shrink-0 rounded-full ${active && tab.key === "ended"
                                                        ? "bg-slate-300"
                                                        : tab.dot
                                                        }`}
                                                />
                                            )}
                                            <span>{tab.label}</span>
                                            <span
                                                className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold leading-none tabular-nums ${active
                                                    ? "bg-white/15 text-white"
                                                    : "bg-slate-100 text-slate-500"
                                                    }`}
                                            >
                                                {counts[tab.key]}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 px-2 py-1 sm:px-3">
                            <p aria-live="polite" className="text-sm text-slate-500">
                                Showing{" "}
                                <span className="font-semibold tabular-nums text-slate-900">
                                    {visible.length}
                                </span>
                                {isFiltered && (
                                    <>
                                        {" "}
                                        of{" "}
                                        <span className="font-semibold tabular-nums text-slate-900">
                                            {events.length}
                                        </span>
                                    </>
                                )}{" "}
                                {visible.length === 1 ? "event" : "events"}
                            </p>

                            {isFiltered && (
                                <button
                                    type="button"
                                    onClick={() => setFilter("all")}
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-[#0d4a85] hover:text-[#0d4a85] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85]"
                                >
                                    <RotateCcw
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                    Reset
                                </button>
                            )}
                        </div>
                    </div>

                    {visible.length === 0 ? (
                        <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-16 text-center sm:py-20">
                            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[#0d4a85]/15 bg-white text-[#0d4a85] shadow-sm">
                                <CalendarDays
                                    className="h-6 w-6"
                                    aria-hidden="true"
                                />
                            </span>

                            <h2 className="mt-5 text-lg font-semibold text-slate-900">
                                {filter === "all"
                                    ? "No events published yet"
                                    : `No ${filter} events right now`}
                            </h2>

                            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                                {filter === "all"
                                    ? "Check back soon for upcoming seminars, workshops, competitions and networking sessions."
                                    : "There are no events in this category at the moment. You can browse all published events instead."}
                            </p>

                            {isFiltered && (
                                <button
                                    type="button"
                                    onClick={() => setFilter("all")}
                                    className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0d4a85] bg-[#0d4a85] px-5 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white hover:text-[#0d4a85] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85] focus-visible:ring-offset-2 motion-reduce:transition-none"
                                >
                                    <RotateCcw
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    View All Events
                                </button>
                            )}
                        </div>
                    ) : (
                        <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {visible.map((event) => {
                                const badge = getDateBadgeParts(event.start);
                                const status = STATUS[event.status] || STATUS.upcoming;

                                return (
                                    <li
                                        key={event.slug}
                                        className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-[#0d4a85] hover:shadow-lg hover:shadow-[#0d4a85]/10 motion-reduce:transform-none motion-reduce:transition-none"
                                    >
                                        <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-[#0d4a85] to-[#072b4f]">
                                            {event.image && (
                                                <Image
                                                    src={event.image}
                                                    alt={event.title}
                                                    fill
                                                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                                                    className="object-cover transition duration-500 group-hover:scale-105"
                                                />
                                            )}

                                            <div className="absolute left-4 top-4 rounded-xl bg-white px-4 py-2 text-center shadow-md">
                                                <p className="text-2xl font-bold leading-none text-[#0d4a85]">
                                                    {badge.day}
                                                </p>
                                                <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                                    {badge.monthYear}
                                                </p>
                                            </div>

                                            <span
                                                className={`absolute right-4 top-4 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-md ${status.style}`}
                                            >
                                                <status.Icon className="h-3.5 w-3.5" aria-hidden="true" />
                                                {status.label}
                                            </span>
                                        </div>

                                        <div className="flex flex-1 flex-col p-6">
                                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0d4a85]">
                                                {event.category}
                                            </p>
                                            <h3 className="mt-3 line-clamp-1 text-lg font-semibold text-slate-900">
                                                {event.title}
                                            </h3>
                                            <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
                                                {event.text}
                                            </p>

                                            <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                                                <div className="min-w-0 space-y-1.5 text-sm text-slate-500">
                                                    {event.time && (
                                                        <p className="flex items-center gap-2">
                                                            <Clock
                                                                className="h-4 w-4 shrink-0"
                                                                aria-hidden="true"
                                                            />
                                                            <span className="truncate">{event.time}</span>
                                                        </p>
                                                    )}
                                                    <p className="flex items-center gap-2">
                                                        <MapPin
                                                            className="h-4 w-4 shrink-0"
                                                            aria-hidden="true"
                                                        />
                                                        <span className="truncate">{event.venue}</span>
                                                    </p>
                                                </div>

                                                <Link
                                                    href={`/events/${event.slug}`}
                                                    className="group/btn relative isolate inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full border-2 border-[#0d4a85] bg-[#0d4a85] py-1 pl-5 pr-1.5 text-base font-semibold text-white transition-colors duration-500 hover:text-[#0d4a85] before:absolute before:-inset-[2px] before:-z-10 before:-translate-x-full before:bg-white before:transition-transform before:duration-500 hover:before:translate-x-0"
                                                >
                                                    Details
                                                    <ArrowUp
                                                        className="h-8 w-8 rotate-45 rounded-full bg-white p-1.5 text-[#0d4a85] transition-all duration-300 group-hover/btn:rotate-90 group-hover/btn:bg-[#0d4a85] group-hover/btn:text-white"
                                                        aria-hidden="true"
                                                    />
                                                </Link>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            </section>

            {/* Closing stats & CTA card matching AboutStatsCta (without Contact Us) */}
            <section
                aria-label="Event summary and call to action"
                className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20"
            >
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                        {/* Top live event counts strip */}
                        <dl className="grid grid-cols-2 border-b border-slate-200 bg-slate-50/70 sm:grid-cols-4">
                            {summaryStats.map(({ value, label }, idx) => (
                                <div
                                    key={label}
                                    className={`border-slate-200 px-5 py-6 text-center ${idx < 2 ? "border-b sm:border-b-0" : ""
                                        } ${idx % 2 === 0 ? "border-r" : ""} ${idx < 3 ? "sm:border-r" : "sm:border-r-0"
                                        }`}
                                >
                                    <dd className="text-2xl font-bold tabular-nums tracking-tight text-[#0d4a85] sm:text-3xl">
                                        {value}
                                    </dd>
                                    <dt className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                                        {label}
                                    </dt>
                                </div>
                            ))}
                        </dl>

                        {/* Closing tagline + Become a Member button */}
                        <div className="px-6 py-10 text-center sm:px-10 sm:py-12">
                            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#0d4a85]">
                                BUFT Business Club
                            </p>
                            <h2 className="mx-auto mt-3 max-w-2xl text-balance text-2xl font-semibold leading-snug tracking-tight text-slate-900 sm:text-3xl">
                                Ready to be part of our next{" "}
                                <span className="text-[#0d4a85]">event?</span>
                            </h2>

                            <div className="mt-8 flex justify-center">
                                <Link
                                    href="/membership"
                                    className="group relative isolate inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full border-2 border-[#0d4a85] bg-[#0d4a85] py-1 pl-5 pr-1.5 text-sm font-semibold text-white transition-colors duration-300 hover:text-[#0d4a85] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85] focus-visible:ring-offset-2 before:absolute before:-inset-[2px] before:-z-10 before:-translate-x-full before:bg-white before:transition-transform before:duration-300 hover:before:translate-x-0 sm:text-base motion-reduce:before:transition-none"
                                >
                                    Become a Member
                                    <ArrowUp
                                        className="h-7 w-7 rotate-45 rounded-full bg-white p-1.5 text-[#0d4a85] transition-all duration-300 group-hover:rotate-90 group-hover:bg-[#0d4a85] group-hover:text-white motion-reduce:transform-none motion-reduce:transition-none"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
