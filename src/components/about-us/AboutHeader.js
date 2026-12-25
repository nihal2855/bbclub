import Link from "next/link";
import { CalendarDays, ChevronRight, MapPin, UsersRound } from "lucide-react";

const headerMeta = [
    { Icon: CalendarDays, label: "Established 20 April 2015" },
    { Icon: UsersRound, label: "Student-Led Organization" },
    { Icon: MapPin, label: "BUFT, Dhaka" },
];

export default function AboutHeader() {
    return (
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
                {/* Breadcrumb */}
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
                            About Us
                        </li>
                    </ol>
                </nav>

                <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
                    {/* Left Content */}
                    <div className="lg:col-span-7">
                        <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#0d4a85]/15 bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0d4a85] sm:tracking-[0.2em]">
                            <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0d4a85]"
                            />
                            <span>BGMEA University of Fashion &amp; Technology</span>
                        </span>

                        <h1 className="mt-5 text-balance text-3xl font-bold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl">
                            About{" "}
                            <span className="text-[#0d4a85]">
                                BUFT Business Club
                            </span>
                        </h1>

                        <p className="mt-4 max-w-xl text-pretty text-base font-medium leading-7 text-slate-600 sm:text-lg sm:leading-8">
                            Developing Leaders. Inspiring Innovation. Creating
                            Opportunities.
                        </p>
                    </div>

                    {/* Right Content */}
                    <div className="border-l-2 border-[#0d4a85]/25 pl-5 lg:col-span-5 lg:pl-7">
                        <p className="text-pretty text-sm leading-7 text-slate-600 sm:text-base">
                            BUFT Business Club is a student community of BGMEA
                            University of Fashion &amp; Technology.
                        </p>
                    </div>
                </div>

                {/* Metadata Strip */}
                <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                    {headerMeta.map(({ Icon, label }) => (
                        <li
                            key={label}
                            className="flex items-center gap-2 text-xs font-medium text-slate-600 sm:text-sm"
                        >
                            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[#0d4a85]/15 bg-white text-[#0d4a85]">
                                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                            <span>{label}</span>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Bottom Accent */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[#0d4a85]/35 via-[#0d4a85]/10 to-transparent"
            />
        </section>
    );
}
