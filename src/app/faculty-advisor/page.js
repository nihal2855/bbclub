import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PermanentMembers from "@/components/faculty-advisor/PermanentMembers";
import ExecutiveMentor from "@/components/faculty-advisor/ExecutiveMentor";
import JoinUs from "@/components/homePage/JoinUs";

export const revalidate = false;

export const metadata = {
    title: "Faculty Advisors | BUFT Business Club",
    description:
        "Meet the faculty members who guide BUFT Business Club and mentor its students.",
};

const JOIN_LINK = "/membership";
const CONTACT_LINK = "/contact";

const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85] focus-visible:ring-offset-2";

export default function FacultyAdvisorPage() {
    return (
        <main className="bg-white text-slate-900">
            {/* Hero Section */}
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
                        <ol className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <li>
                                <Link
                                    href="/"
                                    className={`transition-colors hover:text-[#0d4a85] ${focusRing}`}
                                >
                                    Home
                                </Link>
                            </li>

                            <li aria-hidden="true">/</li>

                            <li aria-current="page" className="text-[#0d4a85]">
                                Faculty Advisors
                            </li>
                        </ol>
                    </nav>

                    <div className="mt-8 grid grid-cols-1 gap-8 sm:mt-10 lg:grid-cols-12 lg:items-end lg:gap-12">
                        {/* Left Content */}
                        <div className="lg:col-span-7">
                            <p className="inline-flex items-center gap-2 rounded-full border border-[#0d4a85]/20 bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#0d4a85]">
                                <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 rounded-full bg-[#0d4a85]"
                                />
                                Our Mentors
                            </p>

                            <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                                Faculty <span className="text-[#0d4a85]">Advisors</span>
                            </h1>
                        </div>

                        {/* Right Content */}
                        <div className="border-l-2 border-[#0d4a85]/25 pl-5 lg:col-span-5">
                            <p className="text-pretty text-sm leading-7 text-slate-600 sm:text-base">
                                Meet the dedicated faculty advisors who guide BUFT Business Club
                                and mentor our students in their academic and professional
                                journey.
                            </p>

                            <div className="mt-5 flex flex-wrap items-center gap-2.5">
                                <a
                                    href="#executive-mentor"
                                    className={`inline-flex h-9 items-center rounded-full border border-[#0d4a85] bg-[#0d4a85] px-4 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#0d4a85] ${focusRing}`}
                                >
                                    Executive Mentor
                                </a>

                                <a
                                    href="#permanent-members"
                                    className={`inline-flex h-9 items-center rounded-full border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0d4a85] hover:text-[#0d4a85] ${focusRing}`}
                                >
                                    Permanent Members
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Accent */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[#0d4a85]/35 via-[#0d4a85]/10 to-transparent"
                />
            </section>

            {/* Executive Mentor Component */}
            <ExecutiveMentor />

            {/* Permanent Members Component */}
            <PermanentMembers />

            {/* CTA Section */}
            <JoinUs />
        </main>
    );
}
