import {
    ArrowUp,
    Award,
    Briefcase,
    Flag,
    Lightbulb,
    MapPin,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const points = [
    {
        id: "01",
        title: "Leadership",
        text: "Take initiative, work in teams and lead with confidence.",
        Icon: Flag,
    },
    {
        id: "02",
        title: "Entrepreneurship",
        text: "Turn bright ideas into real ventures.",
        Icon: Lightbulb,
    },
    {
        id: "03",
        title: "Career Readiness",
        text: "Build the skills a competitive job market asks for.",
        Icon: Briefcase,
    },
];

export default function AboutUs() {
    return (
        <section
            id="about"
            className="relative overflow-hidden bg-slate-50/80 py-20 lg:py-28"
        >
            {/* Subtle section dividers matching ClubStats and Footer */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#0d4a85]/15 to-transparent"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#0d4a85]/15 to-transparent"
            />

            {/* Soft ambient glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-32 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-[#0d4a85]/[0.04] blur-3xl"
            />

            <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-20">
                    {/* Content column */}
                    <div className="lg:col-span-6">
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#0d4a85]/15 bg-[#0d4a85]/[0.05] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0d4a85]">
                            <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-[#0d4a85]"
                            />
                            About Us
                        </span>

                        <h2 className="mt-4 text-balance text-3xl font-semibold leading-[1.15] tracking-tight text-slate-900 sm:text-4xl xl:text-5xl">
                            Shaping the next generation of{" "}
                            <span className="text-[#0d4a85]">
                                business leaders
                            </span>
                        </h2>

                        <p className="mt-5 max-w-xl text-pretty text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                            BUFT Business Club is a student community of BGMEA
                            University of Fashion &amp; Technology, helping
                            students prepare for a competitive world under the
                            guidance of faculty moderators.
                        </p>

                        {/* Core pillar cards */}
                        <ul className="mt-8 space-y-3.5">
                            {points.map(({ id, title, text, Icon }) => (
                                <li
                                    key={title}
                                    className="group flex items-start gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 transition-all duration-300 hover:border-[#0d4a85]/35 hover:shadow-md hover:shadow-[#0d4a85]/[0.07] sm:items-center motion-reduce:transition-none"
                                >
                                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/[0.06] text-[#0d4a85] transition-colors duration-300 group-hover:border-[#0d4a85] group-hover:bg-[#0d4a85] group-hover:text-white motion-reduce:transition-none">
                                        <Icon
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>

                                    <div className="min-w-0 flex-1">
                                        <h3 className="text-sm font-semibold text-slate-900 sm:text-base">
                                            {title}
                                        </h3>
                                        <p className="mt-0.5 text-sm leading-6 text-slate-500">
                                            {text}
                                        </p>
                                    </div>

                                    <span
                                        aria-hidden="true"
                                        className="hidden font-mono text-xs font-semibold tabular-nums text-slate-300 transition-colors duration-300 group-hover:text-[#0d4a85]/45 sm:block"
                                    >
                                        {id}
                                    </span>
                                </li>
                            ))}
                        </ul>

                        <div className="mt-9">
                            <Link
                                href="/membership"
                                className="group relative isolate inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full border-2 border-[#0d4a85] bg-[#0d4a85] py-1 pl-5 pr-1.5 text-base font-semibold text-white transition-colors duration-500 hover:text-[#0d4a85] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85] focus-visible:ring-offset-2 before:absolute before:-inset-[2px] before:-z-10 before:-translate-x-full before:bg-white before:transition-transform before:duration-500 hover:before:translate-x-0 motion-reduce:before:transition-none"
                            >
                                More About Us
                                <ArrowUp
                                    className="h-8 w-8 rotate-45 rounded-full bg-white p-1.5 text-[#0d4a85] transition-all duration-300 group-hover:rotate-90 group-hover:bg-[#0d4a85] group-hover:text-white motion-reduce:transform-none motion-reduce:transition-none"
                                    aria-hidden="true"
                                />
                            </Link>
                        </div>
                    </div>

                    {/* Visual column */}
                    <div className="relative lg:col-span-6">
                        {/* Offset accent plate behind the media card */}
                        <div
                            aria-hidden="true"
                            className="absolute -bottom-3 -right-3 left-5 top-5 hidden rounded-3xl border border-[#0d4a85]/15 bg-gradient-to-br from-[#0d4a85]/10 via-sky-500/[0.06] to-transparent sm:block"
                        />

                        <div className="group/media relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-2.5 shadow-xl shadow-[#0d4a85]/[0.08] sm:p-3">
                            {/* Top brand hairline */}
                            <div
                                aria-hidden="true"
                                className="mb-2.5 h-1 w-full rounded-full bg-gradient-to-r from-[#0d4a85] via-sky-500 to-[#072b4f] sm:mb-3"
                            />

                            {/* Unobstructed landscape photo frame */}
                            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-100">
                                <Image
                                    src="/BBC_About_Us.jpg"
                                    alt="BUFT Business Club members"
                                    fill
                                    sizes="(min-width: 1024px) 48vw, 100vw"
                                    className="object-cover transition-transform duration-500 ease-out group-hover/media:scale-[1.03] motion-reduce:transform-none"
                                />
                            </div>

                            {/* Clean metadata footer below the photo */}
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1 pb-1 sm:mt-4 sm:px-2">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0d4a85] to-[#072b4f] text-white shadow-sm">
                                        <Award
                                            className="h-5 w-5 text-sky-300"
                                            aria-hidden="true"
                                        />
                                    </div>
                                    <div>
                                        <p className="text-xl font-bold leading-none tabular-nums text-[#0d4a85]">
                                            2018
                                        </p>
                                        <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                            Established
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                                    <MapPin
                                        className="h-3.5 w-3.5 shrink-0 text-[#0d4a85]"
                                        aria-hidden="true"
                                    />
                                    <span>BUFT, Dhaka</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
