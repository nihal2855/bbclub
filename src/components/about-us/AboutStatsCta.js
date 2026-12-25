import Link from "next/link";
import { ArrowUp } from "lucide-react";

const highlights = [
    { value: "2015", label: "Established · 20 April" },
    { value: "06", label: "Mission Pillars" },
    { value: "04", label: "Core Values" },
    { value: "BUFT", label: "Dhaka, Bangladesh" },
];

export default function AboutStatsCta() {
    return (
        <section
            aria-label="Closing statement and call to action"
            className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20"
        >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                    {/* Top verified facts strip */}
                    <dl className="grid grid-cols-2 divide-x divide-y divide-slate-200 border-b border-slate-200 bg-slate-50/70 sm:grid-cols-4 sm:divide-y-0">
                        {highlights.map(({ value, label }) => (
                            <div key={label} className="px-5 py-6 text-center">
                                <dd className="text-2xl font-bold tabular-nums tracking-tight text-[#0d4a85] sm:text-3xl">
                                    {value}
                                </dd>
                                <dt className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                                    {label}
                                </dt>
                            </div>
                        ))}
                    </dl>

                    {/* Official closing tagline + day-mode CTA buttons */}
                    <div className="px-6 py-10 text-center sm:px-10 sm:py-12">
                        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#0d4a85]">
                            BUFT Business Club
                        </p>
                        <h2 className="mx-auto mt-3 max-w-2xl text-balance text-2xl font-semibold leading-snug tracking-tight text-slate-900 sm:text-3xl">
                            Connecting Knowledge, Business, and{" "}
                            <span className="text-[#0d4a85]">Future Leaders.</span>
                        </h2>

                        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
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

                            <Link
                                href="/activities"
                                className="inline-flex items-center justify-center rounded-full border-2 border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 transition-colors duration-200 hover:border-[#0d4a85] hover:text-[#0d4a85] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85] focus-visible:ring-offset-2 sm:text-base"
                            >
                                Explore Activities
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
