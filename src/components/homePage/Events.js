import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowRight,
    ArrowUp,
    CalendarClock,
    CircleCheck,
    Clock,
    MapPin,
    Radio,
} from "lucide-react";
import {
    getAllEvents,
    getDateBadgeParts,
    getEventStatus,
    sortEventsWithStatus,
} from "@/lib/events";

const MAX_HOME_EVENTS = 3;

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

export default async function Events() {
    // Opt into request-time rendering so status always uses the real server clock
    await headers();
    const serverNow = Date.now();

    const rawEvents = await getAllEvents();
    const eventsWithStatus = rawEvents.map((event) => ({
        slug: event.slug,
        title: event.title,
        category: event.category,
        text: event.text,
        start: event.start,
        end: event.end,
        time: event.time,
        venue: event.venue,
        image: event.image,
        status: getEventStatus(event.start, event.end, serverNow),
    }));

    const latestEvents = sortEventsWithStatus(eventsWithStatus).slice(
        0,
        MAX_HOME_EVENTS
    );

    return (
        <section
            id="events"
            aria-labelledby="events-heading"
            className="bg-[#f9fbfc] py-16 sm:py-20 lg:py-20"
        >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section title header */}
                <div>
                    <div className="max-w-2xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#0d4a85]/15 bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0d4a85]">
                            <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-[#0d4a85]"
                            />
                            Events
                        </span>
                        <h2
                            id="events-heading"
                            className="mt-4 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-4xl"
                        >
                            Our <span className="text-[#0d4a85]">Events</span>
                        </h2>
                        <p className="mt-3 text-pretty text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                            Moments where our members learn, compete and connect.
                        </p>
                    </div>
                </div>

                {latestEvents.length === 0 ? (
                    <p className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-slate-500">
                        No events published yet. Check back soon.
                    </p>
                ) : (
                    <>
                        <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {latestEvents.map((event) => {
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
                                                <status.Icon
                                                    className="h-3.5 w-3.5"
                                                    aria-hidden="true"
                                                />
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
                                                    {event.venue && (
                                                        <p className="flex items-center gap-2">
                                                            <MapPin
                                                                className="h-4 w-4 shrink-0"
                                                                aria-hidden="true"
                                                            />
                                                            <span className="truncate">{event.venue}</span>
                                                        </p>
                                                    )}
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

                        {/* Centered bottom View all events button */}
                        <div className="mt-10 flex justify-center sm:mt-12">
                            <Link
                                href="/events"
                                className="group relative isolate inline-flex items-center justify-center gap-3 overflow-hidden whitespace-nowrap rounded-full border-2 border-[#0d4a85] bg-white py-1.5 pl-6 pr-1.5 text-sm font-semibold text-[#0d4a85] transition-colors duration-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85] focus-visible:ring-offset-2 before:absolute before:-inset-[2px] before:-z-10 before:-translate-x-full before:bg-[#0d4a85] before:transition-transform before:duration-300 hover:before:translate-x-0 sm:text-base motion-reduce:before:transition-none"
                            >
                                View all events
                                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#0d4a85] text-white transition-all duration-300 group-hover:bg-white group-hover:text-[#0d4a85] motion-reduce:transition-none">
                                    <ArrowRight
                                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transform-none"
                                        aria-hidden="true"
                                    />
                                </span>
                            </Link>
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}
