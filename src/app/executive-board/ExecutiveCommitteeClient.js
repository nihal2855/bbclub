"use client";

import { Fragment, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowUp,
    Calendar,
    ChevronRight,
    Mail,
    Users,
} from "lucide-react";

function getInitials(name) {
    return (name || "M")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase();
}

function formatPanelLabel(year) {
    const cleanYear = String(year || "").trim();
    if (!cleanYear) return "EC Panel";
    return cleanYear.toUpperCase().startsWith("EC-")
        ? cleanYear
        : `EC-${cleanYear}`;
}

function getSafeLinkedinUrl(url) {
    const trimmed = String(url || "").trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return "";
}

function SocialLinks({ linkedin, email, name = "Member", compact = false }) {
    const safeLinkedin = getSafeLinkedinUrl(linkedin);
    const safeEmail = String(email || "").trim();
    if (!safeLinkedin && !safeEmail) return null;

    const btnSize = compact ? "h-8 w-8" : "h-9 w-9";
    const iconSize = compact ? "h-3.5 w-3.5" : "h-4 w-4";
    const base = `grid ${btnSize} place-items-center rounded-full border border-slate-200 bg-white text-[#0d4a85] transition-colors duration-200 hover:border-[#0d4a85] hover:bg-[#0d4a85] hover:text-white`;

    return (
        <div className="flex shrink-0 items-center gap-1.5">
            {safeLinkedin && (
                <a
                    href={safeLinkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${name} on LinkedIn`}
                    title="LinkedIn"
                    className={base}
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className={iconSize}
                        aria-hidden="true"
                    >
                        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.6h.06c.53-1 1.82-2.05 3.75-2.05 4 0 4.75 2.6 4.75 6V21h-4v-4.9c0-1.2 0-2.7-1.7-2.7s-1.95 1.3-1.95 2.6V21h-4V9.75Z" />
                    </svg>
                </a>
            )}
            {safeEmail && (
                <a
                    href={`mailto:${safeEmail}`}
                    aria-label={`Email ${name}`}
                    title={safeEmail}
                    className={base}
                >
                    <Mail className={iconSize} aria-hidden="true" />
                </a>
            )}
        </div>
    );
}

function Portrait({
    person,
    aspectClass = "aspect-[4/5]",
    textSize = "text-4xl sm:text-5xl",
    sizes = "(min-width: 1024px) 25vw, 50vw",
}) {
    return (
        <div
            className={`relative ${aspectClass} overflow-hidden bg-gradient-to-br from-[#0d4a85] to-[#072b4f]`}
        >
            {person.image ? (
                <>
                    <Image
                        src={person.image}
                        alt={person.name || "Committee member"}
                        fill
                        sizes={sizes}
                        className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#072b4f]/25 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                </>
            ) : (
                <span
                    aria-hidden="true"
                    className={`absolute inset-0 grid place-items-center font-semibold text-white/30 ${textSize}`}
                >
                    {getInitials(person.name)}
                </span>
            )}
        </div>
    );
}

// Tier 1: Executive Board spotlight portrait card
function BoardCard({ person }) {
    const hasSocial = Boolean(
        getSafeLinkedinUrl(person.linkedin) || String(person.email || "").trim()
    );

    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#0d4a85] motion-reduce:transform-none motion-reduce:transition-none">
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-10 h-1 origin-left scale-x-0 bg-[#0d4a85] transition-transform duration-300 group-hover:scale-x-100"
            />
            <Portrait
                person={person}
                aspectClass="aspect-[4/5]"
                sizes="(min-width: 1024px) 25vw, 50vw"
            />
            <div className="flex flex-1 flex-col justify-between gap-3 p-3.5 sm:p-5">
                <div className="min-w-0">
                    <span className="inline-flex max-w-full items-center rounded-md border border-[#0d4a85]/15 bg-[#0d4a85]/[0.05] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#0d4a85]">
                        <span className="truncate">{person.role || "Board Member"}</span>
                    </span>
                    <h4 className="mt-2.5 text-sm font-bold leading-snug text-slate-900 sm:text-base lg:text-[17px]">
                        {person.name}
                    </h4>
                </div>

                {hasSocial && (
                    <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                        <span className="hidden text-[11px] font-medium text-slate-400 sm:inline">
                            Connect
                        </span>
                        <SocialLinks
                            linkedin={person.linkedin}
                            email={person.email}
                            name={person.name}
                        />
                    </div>
                )}
            </div>
        </article>
    );
}

// Tier 2: Executive Member portrait card
function ExecutiveCard({ person }) {
    const hasSocial = Boolean(
        getSafeLinkedinUrl(person.linkedin) || String(person.email || "").trim()
    );

    return (
        <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#0d4a85]/70 motion-reduce:transform-none motion-reduce:transition-none">
            <Portrait
                person={person}
                aspectClass="aspect-[4/5]"
                sizes="(min-width: 1024px) 25vw, 50vw"
            />
            <div className="flex flex-1 flex-col gap-3 p-3.5 sm:flex-row sm:items-end sm:justify-between sm:p-4">
                <div className="min-w-0">
                    <h4 className="text-sm font-semibold leading-snug text-slate-900 sm:text-[15px]">
                        {person.name}
                    </h4>
                    <p className="mt-1 text-xs font-medium leading-5 text-[#0d4a85]">
                        {person.role}
                    </p>
                </div>
                {hasSocial && (
                    <SocialLinks
                        linkedin={person.linkedin}
                        email={person.email}
                        name={person.name}
                        compact
                    />
                )}
            </div>
        </article>
    );
}

// Tier 3: Sub-Executive compact card
function CompactCard({ person }) {
    const hasSocial = Boolean(
        getSafeLinkedinUrl(person.linkedin) || String(person.email || "").trim()
    );

    return (
        <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0d4a85]/70 motion-reduce:transform-none motion-reduce:transition-none">
            <Portrait
                person={person}
                aspectClass="aspect-square"
                textSize="text-2xl sm:text-3xl"
                sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
            />
            <div className="flex flex-1 flex-col p-3.5">
                <h4 className="text-sm font-semibold leading-snug text-slate-900">
                    {person.name}
                </h4>
                <p className="mt-1 text-xs leading-5 text-[#0d4a85]">{person.role}</p>
                {hasSocial && (
                    <div className="mt-auto border-t border-slate-100 pt-3">
                        <SocialLinks
                            linkedin={person.linkedin}
                            email={person.email}
                            name={person.name}
                            compact
                        />
                    </div>
                )}
            </div>
        </article>
    );
}

function GroupSection({
    indexLabel,
    title,
    highlight,
    text,
    people,
    Card,
    widthClass,
    gapClass = "gap-3 sm:gap-5",
}) {
    if (!people?.length) return null;

    return (
        <div>
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
                <div className="flex items-start gap-3 sm:gap-4">
                    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#0d4a85]/20 bg-[#0d4a85]/[0.06] text-xs font-bold text-[#0d4a85] sm:h-9 sm:w-9">
                        {indexLabel}
                    </span>
                    <div>
                        <h3 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                            {title} <span className="text-[#0d4a85]">{highlight}</span>
                        </h3>
                        <p className="mt-1 text-sm text-slate-600">{text}</p>
                    </div>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                    <Users className="h-3.5 w-3.5 text-[#0d4a85]" aria-hidden="true" />
                    {people.length} {people.length === 1 ? "Member" : "Members"}
                </span>
            </div>

            {/* Center cards cleanly when the final row has fewer items */}
            <ul className={`mt-7 flex flex-wrap justify-center ${gapClass}`}>
                {people.map((person, index) => (
                    <li
                        key={person.id || `${person.role}-${index}`}
                        className={`w-[calc(50%-0.375rem)] sm:w-[calc(50%-0.625rem)] ${widthClass}`}
                    >
                        <Card person={person} />
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function ExecutiveCommitteeClient({ committees = [] }) {
    const [selectedIndex, setSelectedIndex] = useState(0);

    const safeIndex =
        committees.length > 0 && selectedIndex < committees.length
            ? selectedIndex
            : 0;
    const selectedPanel = committees[safeIndex] || null;

    const selectedLabel = selectedPanel ? formatPanelLabel(selectedPanel.year) : "";
    const selectedBoardCount = selectedPanel?.board?.length || 0;
    const selectedExecutiveCount = selectedPanel?.executive?.length || 0;
    const selectedSubCount = selectedPanel?.sub?.length || 0;
    const selectedTotalCount =
        selectedBoardCount + selectedExecutiveCount + selectedSubCount;

    const summaryStats = [
        { value: selectedBoardCount, label: "Executive Board" },
        { value: selectedExecutiveCount, label: "Executive Members" },
        { value: selectedSubCount, label: "Sub-Executive" },
        { value: selectedTotalCount, label: "Total Members" },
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
                    <nav aria-label="Breadcrumb">
                        <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
                            <li>
                                <Link
                                    href="/"
                                    className="rounded-sm transition-colors hover:text-[#0d4a85] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85]"
                                >
                                    Home
                                </Link>
                            </li>
                            <li aria-hidden="true">
                                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                            </li>
                            <li
                                aria-current="page"
                                className="font-semibold text-[#0d4a85]"
                            >
                                Executive Committee
                            </li>
                        </ol>
                    </nav>

                    <div className="mt-6 grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
                        <div className="lg:col-span-7">
                            <span className="inline-flex items-center gap-2 rounded-full border border-[#0d4a85]/15 bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0d4a85]">
                                <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 rounded-full bg-[#0d4a85]"
                                />
                                Our Leaders
                            </span>

                            <h1 className="mt-5 text-balance text-3xl font-bold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl">
                                Executive{" "}
                                <span className="text-[#0d4a85]">Committee</span>
                            </h1>

                            <p className="mt-4 max-w-xl text-pretty text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                                The students who lead BUFT Business Club, plan our events and
                                work every day to serve our members.
                            </p>
                        </div>

                        {selectedPanel && (
                            <div
                                aria-live="polite"
                                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-5"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/75 px-5 py-3">
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0d4a85]">
                                        {selectedLabel} Overview
                                    </p>
                                    {safeIndex === 0 && (
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                                            <span
                                                aria-hidden="true"
                                                className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                                            />
                                            Current
                                        </span>
                                    )}
                                </div>

                                <dl className="grid grid-cols-2">
                                    <div className="border-b border-r border-slate-200 px-4 py-4 sm:px-6 sm:py-5">
                                        <dt className="flex items-start gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500 sm:items-center sm:text-[11px] sm:tracking-[0.14em]">
                                            <span
                                                aria-hidden="true"
                                                className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0d4a85] sm:mt-0"
                                            />
                                            Executive Board
                                        </dt>
                                        <dd className="mt-2 text-2xl font-bold leading-none tabular-nums tracking-tight text-[#0d4a85] sm:text-3xl">
                                            {selectedBoardCount}
                                        </dd>
                                    </div>

                                    <div className="border-b border-slate-200 px-4 py-4 sm:px-6 sm:py-5">
                                        <dt className="flex items-start gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500 sm:items-center sm:text-[11px] sm:tracking-[0.14em]">
                                            <span
                                                aria-hidden="true"
                                                className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500 sm:mt-0"
                                            />
                                            Executive Members
                                        </dt>
                                        <dd className="mt-2 text-2xl font-bold leading-none tabular-nums tracking-tight text-slate-900 sm:text-3xl">
                                            {selectedExecutiveCount}
                                        </dd>
                                    </div>

                                    <div className="border-r border-slate-200 px-4 py-4 sm:px-6 sm:py-5">
                                        <dt className="flex items-start gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500 sm:items-center sm:text-[11px] sm:tracking-[0.14em]">
                                            <span
                                                aria-hidden="true"
                                                className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400 sm:mt-0"
                                            />
                                            Sub-Executive
                                        </dt>
                                        <dd className="mt-2 text-2xl font-bold leading-none tabular-nums tracking-tight text-slate-900 sm:text-3xl">
                                            {selectedSubCount}
                                        </dd>
                                    </div>

                                    <div className="px-4 py-4 sm:px-6 sm:py-5">
                                        <dt className="flex items-start gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500 sm:items-center sm:text-[11px] sm:tracking-[0.14em]">
                                            <span
                                                aria-hidden="true"
                                                className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#072b4f] sm:mt-0"
                                            />
                                            Total Members
                                        </dt>
                                        <dd className="mt-2 text-2xl font-bold leading-none tabular-nums tracking-tight text-[#0d4a85] sm:text-3xl">
                                            {selectedTotalCount}
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        )}
                    </div>
                </div>

                {/* Bottom Accent */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[#0d4a85]/35 via-[#0d4a85]/10 to-transparent"
                />
            </section>

            {/* Committee Panel Tabs (original background color) */}
            <section className="bg-[#f9fbfc] py-16 sm:py-20 lg:py-24">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    {committees.length > 0 ? (
                        <>
                            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0d4a85]">
                                        Archive &amp; Current Team
                                    </p>
                                    <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                                        Select a committee term
                                    </h2>
                                </div>
                                <p className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600">
                                    <Calendar
                                        className="h-3.5 w-3.5 text-[#0d4a85]"
                                        aria-hidden="true"
                                    />
                                    Showing {committees.length}{" "}
                                    {committees.length === 1 ? "term" : "terms"}
                                </p>
                            </div>

                            <div
                                role="radiogroup"
                                aria-label="Select committee year"
                                className="tabs tabs-lift [--tab-bg:white] [--tab-border-color:#e2e8f0]"
                            >
                                {committees.map((committee, index) => {
                                    const label = formatPanelLabel(committee.year);
                                    const boardCount = committee.board?.length || 0;
                                    const executiveCount = committee.executive?.length || 0;
                                    const subCount = committee.sub?.length || 0;
                                    const totalCount =
                                        boardCount + executiveCount + subCount;
                                    const hasMembers = totalCount > 0;
                                    const isFirst = index === 0;

                                    return (
                                        <Fragment key={committee.id || committee.year || index}>
                                            <input
                                                type="radio"
                                                name="committee_tabs"
                                                className="tab h-12 whitespace-nowrap px-5 text-sm font-semibold text-slate-500 transition-colors hover:text-[#0d4a85] checked:text-[#0d4a85] sm:px-6 sm:text-base"
                                                aria-label={label}
                                                checked={safeIndex === index}
                                                onChange={() => setSelectedIndex(index)}
                                            />
                                            <div className="tab-content rounded-b-2xl rounded-tr-2xl border-slate-200 bg-white p-5 sm:p-8 lg:p-10">
                                                {/* Panel Summary Header */}
                                                <div className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-[#f9fbfc] p-4 sm:p-5">
                                                    <div className="flex flex-wrap items-center gap-2.5">
                                                        <h3 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                                                            {label}
                                                        </h3>
                                                        {isFirst && (
                                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                                                <span
                                                                    aria-hidden="true"
                                                                    className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                                                                />
                                                                Current Panel
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-2 text-xs">
                                                        <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-800">
                                                            Total: {totalCount}
                                                        </span>
                                                        {boardCount > 0 && (
                                                            <span className="rounded-lg border border-[#0d4a85]/15 bg-[#0d4a85]/[0.06] px-2.5 py-1 font-medium text-[#0d4a85]">
                                                                Board: {boardCount}
                                                            </span>
                                                        )}
                                                        {executiveCount > 0 && (
                                                            <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-600">
                                                                Executive: {executiveCount}
                                                            </span>
                                                        )}
                                                        {subCount > 0 && (
                                                            <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-600">
                                                                Sub-Exec: {subCount}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {hasMembers ? (
                                                    <div className="space-y-14 sm:space-y-16">
                                                        <GroupSection
                                                            indexLabel="01"
                                                            title="Executive Board"
                                                            highlight="Members"
                                                            text="The president, vice president, general secretary and treasurer who lead the club."
                                                            people={committee.board}
                                                            Card={BoardCard}
                                                            gapClass="gap-3 sm:gap-6"
                                                            widthClass="lg:w-[calc(25%-1.125rem)]"
                                                        />
                                                        <GroupSection
                                                            indexLabel="02"
                                                            title="Executive"
                                                            highlight="Members"
                                                            text="The directors and executive members who run our departments and activities."
                                                            people={committee.executive}
                                                            Card={ExecutiveCard}
                                                            gapClass="gap-3 sm:gap-5"
                                                            widthClass="lg:w-[calc(25%-0.9375rem)]"
                                                        />
                                                        <GroupSection
                                                            indexLabel="03"
                                                            title="Sub -"
                                                            highlight="Executive"
                                                            text="Dedicated members supporting the executive team in every activity."
                                                            people={committee.sub}
                                                            Card={CompactCard}
                                                            gapClass="gap-3 sm:gap-4"
                                                            widthClass="md:w-[calc(33.333%-0.667rem)] lg:w-[calc(20%-0.8rem)]"
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className="rounded-xl border border-dashed border-slate-200 py-14 text-center text-sm text-slate-500">
                                                        No members added to {label} yet.
                                                    </div>
                                                )}
                                            </div>
                                        </Fragment>
                                    );
                                })}
                            </div>
                        </>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                            <Users
                                className="mx-auto h-10 w-10 text-slate-300"
                                aria-hidden="true"
                            />
                            <h2 className="mt-3 text-base font-semibold text-slate-900">
                                No executive committee published yet
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Committee panels will appear here once they are added from the
                                dashboard.
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* Pre-footer stats & CTA card matching AboutStatsCta & EventsClient */}
            <section
                aria-label="Committee summary and call to action"
                className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20"
            >
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                        {/* Top live selected panel counts strip */}
                        {selectedPanel && (
                            <dl
                                aria-live="polite"
                                className="grid grid-cols-2 border-b border-slate-200 bg-slate-50/70 sm:grid-cols-4"
                            >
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
                        )}

                        {/* Closing tagline + Become a Member button */}
                        <div className="px-6 py-10 text-center sm:px-10 sm:py-12">
                            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#0d4a85]">
                                Join the Club
                            </p>
                            <h2 className="mx-auto mt-3 max-w-2xl text-balance text-2xl font-semibold leading-snug tracking-tight text-slate-900 sm:text-3xl">
                                Want to lead with the next{" "}
                                <span className="text-[#0d4a85]">committee?</span>
                            </h2>
                            <p className="mx-auto mt-3 max-w-xl text-pretty text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                                Become a BUFT Business Club member to build real
                                leadership experience and collaborate on campus-wide
                                events.
                            </p>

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
