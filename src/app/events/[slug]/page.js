import { cache } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
    ArrowLeft,
    ArrowUp,
    CalendarClock,
    CalendarDays,
    ChevronRight,
    CircleCheck,
    Clock,
    MapPin,
    Radio,
    Tag,
} from "lucide-react";
import {
    formatEventDateRange,
    getDateBadgeParts,
    getEventBySlug,
    getEventStatus,
    isSafeHttpUrl,
} from "@/lib/events";
import { sanitizeEventHtml, stripHtmlToText } from "@/lib/sanitizeHtml";

// Render per request so status always reflects real server time
export const dynamic = "force-dynamic";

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

const getCachedEvent = cache(async (slug) => getEventBySlug(slug));

function normalizeSlug(slug) {
    const raw = String(slug || "");
    try {
        return decodeURIComponent(raw).trim();
    } catch {
        return raw.trim();
    }
}

function truncateText(value, maxLength = 160) {
    const clean = String(value || "").replace(/\s+/g, " ").trim();
    if (!clean) return "";
    if (clean.length <= maxLength) return clean;
    return `${clean.slice(0, maxLength - 3).trimEnd()}...`;
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const safeSlug = normalizeSlug(slug);
    const event = await getCachedEvent(safeSlug);

    if (!event) {
        return {
            title: "Event Not Found | BUFT Business Club",
            description: "The requested event could not be found.",
            robots: {
                index: false,
                follow: false,
            },
        };
    }

    const eventTitle = String(event.title || "").trim() || "Event Details";
    const pageTitle = `${eventTitle} | BUFT Business Club`;
    const description =
        truncateText(event.text) ||
        truncateText(stripHtmlToText(event.aboutHtml)) ||
        `Details for ${eventTitle} by BUFT Business Club.`;
    const safeImageUrl = isSafeHttpUrl(event.image) ? event.image.trim() : "";

    return {
        title: pageTitle,
        description,
        openGraph: {
            title: pageTitle,
            description,
            type: "article",
            siteName: "BUFT Business Club",
            ...(safeImageUrl
                ? {
                    images: [
                        {
                            url: safeImageUrl,
                            alt: eventTitle,
                        },
                    ],
                }
                : {}),
        },
        twitter: {
            card: safeImageUrl ? "summary_large_image" : "summary",
            title: pageTitle,
            description,
            ...(safeImageUrl ? { images: [safeImageUrl] } : {}),
        },
    };
}

export default async function EventDetailsPage({ params }) {
    const { slug } = await params;
    const safeSlug = normalizeSlug(slug);
    const event = await getCachedEvent(safeSlug);

    if (!event) {
        notFound();
    }

    const serverNow = Date.now();
    const statusKey = getEventStatus(event.start, event.end, serverNow);
    const status = STATUS[statusKey] || STATUS.upcoming;
    const dateRange = formatEventDateRange(event.start, event.end, event.dateMode);
    const badge = getDateBadgeParts(event.start);
    const safeAboutHtml = sanitizeEventHtml(event.aboutHtml);
    const hasRichAbout = Boolean(stripHtmlToText(safeAboutHtml));
    const safeFacebookUrl = isSafeHttpUrl(event.facebookUrl)
        ? event.facebookUrl.trim()
        : "";

    return (
        <main className="bg-white">
            {/* Banner */}
            <section className="bg-gradient-to-b from-[#0d4a85] to-[#072b4f] py-14 text-white sm:py-20">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <nav aria-label="Breadcrumb">
                        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/70">
                            <li>
                                <Link href="/" className="transition-colors hover:text-white">
                                    Home
                                </Link>
                            </li>
                            <li aria-hidden="true">
                                <ChevronRight className="h-4 w-4" />
                            </li>
                            <li>
                                <Link
                                    href="/events"
                                    className="transition-colors hover:text-white"
                                >
                                    Events
                                </Link>
                            </li>
                            <li aria-hidden="true">
                                <ChevronRight className="h-4 w-4" />
                            </li>
                            <li aria-current="page" className="max-w-xs truncate text-white sm:max-w-md">
                                {event.title}
                            </li>
                        </ol>
                    </nav>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                        {event.category && (
                            <span className="rounded-full border border-white/25 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em]">
                                {event.category}
                            </span>
                        )}
                        <span
                            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${status.style}`}
                        >
                            <status.Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            {status.label}
                        </span>
                    </div>

                    <h1 className="mt-5 max-w-4xl text-balance text-3xl font-bold tracking-tight sm:text-5xl">
                        {event.title}
                    </h1>

                    <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-white/85">
                        {dateRange && (
                            <li className="flex items-center gap-2">
                                <CalendarDays
                                    className="h-5 w-5 text-sky-300"
                                    aria-hidden="true"
                                />
                                {dateRange}
                            </li>
                        )}
                        {event.time && (
                            <li className="flex items-center gap-2">
                                <Clock className="h-5 w-5 text-sky-300" aria-hidden="true" />
                                {event.time}
                            </li>
                        )}
                        {event.venue && (
                            <li className="flex items-center gap-2">
                                <MapPin className="h-5 w-5 text-sky-300" aria-hidden="true" />
                                {event.venue}
                            </li>
                        )}
                    </ul>
                </div>
            </section>

            {/* Content */}
            <section className="py-14 sm:py-20">
                <div className="container mx-auto grid gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_22rem] lg:gap-14 lg:px-8">
                    <div className="min-w-0">
                        {/* Cover */}
                        <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-gradient-to-br from-[#0d4a85] to-[#072b4f] shadow-xl shadow-[#0d4a85]/10">
                            {event.image && (
                                <Image
                                    src={event.image}
                                    alt={event.title}
                                    fill
                                    priority
                                    sizes="(min-width: 1024px) 65vw, 100vw"
                                    className="object-cover"
                                />
                            )}

                            <div className="absolute left-5 top-5 z-10 rounded-xl bg-white px-4 py-2 text-center shadow-md">
                                <p className="text-2xl font-bold leading-none text-[#0d4a85]">
                                    {badge.day}
                                </p>
                                <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    {badge.monthYear}
                                </p>
                            </div>
                        </div>

                        {/* About this event (Sanitized Rich Text HTML) */}
                        <h2 className="mt-12 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                            About this <span className="text-[#0d4a85]">event</span>
                        </h2>

                        {hasRichAbout ? (
                            <div
                                className="mt-5 text-base leading-8 text-slate-600 sm:text-lg [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-slate-900 [&_h4]:mt-4 [&_h4]:mb-1.5 [&_h4]:text-lg [&_h4]:font-semibold [&_h4]:text-slate-900 [&_p]:mb-4 [&_p:last-child]:mb-0 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-6 [&_blockquote]:my-5 [&_blockquote]:border-l-4 [&_blockquote]:border-[#0d4a85] [&_blockquote]:bg-slate-50 [&_blockquote]:px-4 [&_blockquote]:py-3 [&_blockquote]:italic [&_blockquote]:text-slate-700 [&_a]:font-medium [&_a]:text-[#0d4a85] [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-[#093866] [&_strong]:font-semibold [&_strong]:text-slate-900 [&_b]:font-semibold [&_b]:text-slate-900 [&_hr]:my-6 [&_hr]:border-slate-200"
                                dangerouslySetInnerHTML={{ __html: safeAboutHtml }}
                            />
                        ) : (
                            <p className="mt-5 text-lg leading-8 text-slate-600">
                                {event.text || "Event details will be updated soon."}
                            </p>
                        )}

                        {/* Sponsors */}
                        {event.sponsors.length > 0 && (
                            <>
                                <h2 className="mt-12 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                                    Our <span className="text-[#0d4a85]">sponsors</span>
                                </h2>
                                <p className="mt-3 text-slate-600">
                                    The organizations that support this event.
                                </p>
                                <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                    {event.sponsors.map((sponsor) => (
                                        <li
                                            key={sponsor.id}
                                            className="flex h-24 items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-center text-sm font-semibold text-[#0d4a85] transition-colors duration-200 hover:border-[#0d4a85]/40 hover:bg-[#0d4a85]/5"
                                        >
                                            {sponsor.logo ? (
                                                <div className="relative h-full w-full">
                                                    <Image
                                                        src={sponsor.logo}
                                                        alt={sponsor.name || "Event sponsor"}
                                                        fill
                                                        sizes="(min-width: 640px) 180px, 45vw"
                                                        className="object-contain"
                                                    />
                                                </div>
                                            ) : (
                                                <span className="line-clamp-2">{sponsor.name}</span>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </div>

                    {/* Sidebar */}
                    <aside className="lg:sticky lg:top-24 lg:self-start">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-[#0d4a85]/5">
                            <h2 className="text-lg font-semibold text-slate-900">
                                Event details
                            </h2>

                            <dl className="mt-6 space-y-5">
                                {dateRange && (
                                    <div className="flex items-start gap-3">
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0d4a85]/10 text-[#0d4a85]">
                                            <CalendarDays className="h-5 w-5" aria-hidden="true" />
                                        </span>
                                        <div>
                                            <dt className="text-xs uppercase tracking-wider text-slate-500">
                                                Date
                                            </dt>
                                            <dd className="mt-0.5 font-medium text-slate-900">
                                                {dateRange}
                                            </dd>
                                        </div>
                                    </div>
                                )}

                                {event.time && (
                                    <div className="flex items-start gap-3">
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0d4a85]/10 text-[#0d4a85]">
                                            <Clock className="h-5 w-5" aria-hidden="true" />
                                        </span>
                                        <div>
                                            <dt className="text-xs uppercase tracking-wider text-slate-500">
                                                Time
                                            </dt>
                                            <dd className="mt-0.5 font-medium text-slate-900">
                                                {event.time}
                                            </dd>
                                        </div>
                                    </div>
                                )}

                                {event.venue && (
                                    <div className="flex items-start gap-3">
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0d4a85]/10 text-[#0d4a85]">
                                            <MapPin className="h-5 w-5" aria-hidden="true" />
                                        </span>
                                        <div>
                                            <dt className="text-xs uppercase tracking-wider text-slate-500">
                                                Venue
                                            </dt>
                                            <dd className="mt-0.5 font-medium text-slate-900">
                                                {event.venue}
                                            </dd>
                                        </div>
                                    </div>
                                )}

                                {event.category && (
                                    <div className="flex items-start gap-3">
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0d4a85]/10 text-[#0d4a85]">
                                            <Tag className="h-5 w-5" aria-hidden="true" />
                                        </span>
                                        <div>
                                            <dt className="text-xs uppercase tracking-wider text-slate-500">
                                                Category
                                            </dt>
                                            <dd className="mt-0.5 font-medium text-slate-900">
                                                {event.category}
                                            </dd>
                                        </div>
                                    </div>
                                )}
                            </dl>

                            {safeFacebookUrl && (
                                <div className="mt-7 border-t border-slate-100 pt-6">
                                    <p className="mb-4 text-sm leading-6 text-slate-600">
                                        Find the schedule, updates and registration details on our
                                        Facebook event page.
                                    </p>
                                    <a
                                        href={safeFacebookUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group relative isolate inline-flex w-full items-center justify-between gap-2 overflow-hidden whitespace-nowrap rounded-full border-2 border-[#0d4a85] bg-[#0d4a85] py-1 pl-5 pr-1.5 text-base font-semibold text-white transition-colors duration-500 hover:text-[#0d4a85] before:absolute before:-inset-[2px] before:-z-10 before:-translate-x-full before:bg-white before:transition-transform before:duration-500 hover:before:translate-x-0"
                                    >
                                        View on Facebook
                                        <ArrowUp
                                            className="h-8 w-8 rotate-45 rounded-full bg-white p-1.5 text-[#0d4a85] transition-all duration-300 group-hover:rotate-90 group-hover:bg-[#0d4a85] group-hover:text-white"
                                            aria-hidden="true"
                                        />
                                        <span className="sr-only"> (opens in a new tab)</span>
                                    </a>
                                </div>
                            )}
                        </div>

                        <Link
                            href="/events"
                            className="mt-4 flex h-11 w-fit items-center gap-2 rounded-full px-4 text-sm font-semibold text-[#0d4a85] transition-colors duration-200 hover:bg-[#0d4a85]/10 active:bg-[#0d4a85]/15"
                        >
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            Back to all events
                        </Link>
                    </aside>
                </div>
            </section>
        </main>
    );
}
