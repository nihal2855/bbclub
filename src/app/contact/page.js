import Link from "next/link";
import {
    ArrowUp,
    ArrowUpRight,
    Building2,
    ChevronRight,
    Mail,
    MapPin,
    MessageSquare,
    Users,
} from "lucide-react";
import CopyInfoButton from "@/components/contact/CopyInfoButton";

export const revalidate = false;

const CLUB_EMAIL = "businessclubbuft@gmail.com";
const CLUB_ADDRESS = "V9P6+284, Nishatnagar, Turag, Dhaka 1230, Bangladesh";
const MAP_QUERY =
    "BGMEA University of Fashion & Technology (BUFT), Dhaka, Bangladesh";

const MAP_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=16&output=embed`;
const MAP_DIRECTIONS_URL = "https://maps.app.goo.gl/m2n5gJkgienS8XMw9";

export const metadata = {
    title: "Contact Us | BUFT Business Club",
    description:
        "Contact BUFT Business Club at BGMEA University of Fashion & Technology (BUFT), Nishatnagar, Turag, Dhaka 1230 for inquiries, partnerships, events, or membership support.",
};

const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85] focus-visible:ring-offset-2";

const headerMeta = [
    { Icon: Mail, label: CLUB_EMAIL },
    { Icon: MapPin, label: "Nishatnagar, Turag, Dhaka 1230" },
    { Icon: Building2, label: "BGMEA University of Fashion & Technology" },
];

const inquiryTopics = [
    {
        label: "Membership & Recruitment",
        subject: "[BBC Website] Membership & Recruitment",
    },
    {
        label: "Event Partnerships & Sponsorships",
        subject: "[BBC Website] Event Partnerships & Sponsorships",
    },
    {
        label: "Media & Collaborations",
        subject: "[BBC Website] Media & Collaborations",
    },
    {
        label: "Profile / Photo Update Request",
        subject: "[BBC Website] Profile / Photo Update Request",
    },
];

const helpfulLinks = [
    {
        href: "/membership",
        label: "Membership & Recruitment",
        desc: "Eligibility, joining steps, and live registration status.",
    },
    {
        href: "/events",
        label: "Events & Activities",
        desc: "Explore upcoming, running, and past club programs.",
    },
    {
        href: "/executive-board",
        label: "Executive Committee",
        desc: "Meet our current leadership team and past terms.",
    },
    {
        href: "/faculty-advisor",
        label: "Faculty Advisors",
        desc: "Connect with the mentors guiding BUFT Business Club.",
    },
];

export default function ContactPage() {
    return (
        <main className="bg-white text-slate-900">
            {/* Hero Section (matches site-wide 44px grid background) */}
            <section className="relative overflow-hidden border-b border-slate-200 bg-white py-14 sm:py-16 lg:py-20">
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
                                    className={`rounded-sm transition-colors hover:text-[#0d4a85] ${focusRing}`}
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
                                Contact Us
                            </li>
                        </ol>
                    </nav>

                    <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
                        {/* Left Title */}
                        <div className="lg:col-span-7">
                            <span className="inline-flex items-center gap-2 rounded-full border border-[#0d4a85]/15 bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0d4a85]">
                                <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0d4a85]"
                                />
                                Get in Touch
                            </span>

                            <h1 className="mt-5 text-balance text-3xl font-bold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl">
                                Contact{" "}
                                <span className="text-[#0d4a85]">Us</span>
                            </h1>

                            <p className="mt-4 max-w-xl text-pretty text-base font-medium leading-7 text-slate-600 sm:text-lg sm:leading-8">
                                Reach out to BUFT Business Club directly by
                                email or visit us on campus for inquiries,
                                partnerships, and collaborations.
                            </p>
                        </div>

                        {/* Right Intro */}
                        <div className="border-l-2 border-[#0d4a85]/25 pl-5 lg:col-span-5 lg:pl-7">
                            <p className="text-pretty text-sm leading-7 text-slate-600 sm:text-base">
                                Whether you are a prospective member, university
                                partner, alumnus, or sponsor, connect with us
                                via our official inbox or locate us at the BUFT
                                campus in Nishatnagar, Turag.
                            </p>
                        </div>
                    </div>

                    {/* Metadata Strip */}
                    <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                        {headerMeta.map(({ Icon, label }) => (
                            <li
                                key={label}
                                className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-600 sm:text-sm"
                            >
                                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[#0d4a85]/15 bg-white text-[#0d4a85]">
                                    <Icon
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <span className="break-all sm:break-normal">
                                    {label}
                                </span>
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

            {/* Direct Contact Cards + Map & Sidebar */}
            <section className="bg-[#f9fbfc] py-14 sm:py-16 lg:py-20">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    {/* 2 Featured Direct Contact Cards */}
                    <div className="mb-8 grid gap-5 md:grid-cols-2 lg:mb-10">
                        {/* Email Card */}
                        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
                            <div className="flex items-start justify-between gap-3">
                                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/[0.06] text-[#0d4a85]">
                                    <Mail
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <CopyInfoButton value={CLUB_EMAIL} />
                            </div>

                            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0d4a85]">
                                Official Email
                            </p>
                            <h2 className="mt-1 break-all text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                                <a
                                    href={`mailto:${CLUB_EMAIL}`}
                                    className={`rounded-sm transition-colors hover:text-[#0d4a85] ${focusRing}`}
                                >
                                    {CLUB_EMAIL}
                                </a>
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                Best for general questions, sponsorship
                                proposals, event collaborations, and official
                                club requests.
                            </p>

                            <div className="mt-auto pt-6">
                                <a
                                    href={`mailto:${CLUB_EMAIL}`}
                                    className={`inline-flex h-10 items-center justify-center gap-2 rounded-full border-2 border-[#0d4a85] bg-[#0d4a85] px-5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#0d4a85] ${focusRing}`}
                                >
                                    <Mail
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    Send an Email
                                </a>
                            </div>
                        </div>

                        {/* Address Card */}
                        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
                            <div className="flex items-start justify-between gap-3">
                                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/[0.06] text-[#0d4a85]">
                                    <MapPin
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <CopyInfoButton value={CLUB_ADDRESS} />
                            </div>

                            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0d4a85]">
                                Campus Address
                            </p>
                            <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                                BGMEA University of Fashion &amp; Technology
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                {CLUB_ADDRESS}
                            </p>

                            <div className="mt-auto pt-6">
                                <a
                                    href={MAP_DIRECTIONS_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:border-[#0d4a85] hover:text-[#0d4a85] ${focusRing}`}
                                >
                                    Open in Google Maps
                                    <ArrowUpRight
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Main Split Grid: Large Campus Map + Inquiry Guide & Quick Links */}
                    <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
                        {/* Left: Campus Map */}
                        <div
                            id="campus-map"
                            className="flex scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-7"
                        >
                            <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/75 px-5 py-4 sm:px-6">
                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0d4a85]">
                                        Location
                                    </p>
                                    <h2 className="mt-0.5 text-base font-bold text-slate-900 sm:text-lg">
                                        Find Us on Campus
                                    </h2>
                                </div>
                                <a
                                    href={MAP_DIRECTIONS_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#0d4a85] transition-colors hover:border-[#0d4a85] hover:bg-[#0d4a85] hover:text-white ${focusRing}`}
                                >
                                    Directions
                                    <ArrowUpRight
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                </a>
                            </div>

                            <div className="relative aspect-[16/10] w-full bg-slate-100 lg:aspect-auto lg:min-h-[360px] lg:flex-1">
                                <iframe
                                    title="BUFT Business Club campus location map"
                                    src={MAP_EMBED_URL}
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    className="absolute inset-0 h-full w-full border-0"
                                    allowFullScreen
                                />
                            </div>

                            <div className="border-t border-slate-100 px-5 py-4 sm:px-6">
                                <p className="text-sm font-semibold text-slate-900">
                                    BGMEA University of Fashion &amp; Technology
                                    (BUFT)
                                </p>
                                <p className="mt-1 flex items-start gap-2 text-xs leading-5 text-slate-600 sm:text-sm">
                                    <MapPin
                                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0d4a85]"
                                        aria-hidden="true"
                                    />
                                    <span>{CLUB_ADDRESS}</span>
                                </p>
                            </div>
                        </div>

                        {/* Right: Inquiry Guide & Helpful Links */}
                        <aside className="flex flex-col gap-6 lg:col-span-5">
                            {/* One-click Subject Links */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <div className="flex items-center gap-2.5">
                                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#0d4a85]/15 bg-[#0d4a85]/[0.06] text-[#0d4a85]">
                                        <MessageSquare
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Common Inquiries
                                    </h2>
                                </div>
                                <p className="mt-2.5 text-xs leading-5 text-slate-500 sm:text-sm">
                                    Select a topic below to open your email app
                                    with the subject pre-filled.
                                </p>

                                <ul className="mt-4 space-y-2">
                                    {inquiryTopics.map(({ label, subject }) => (
                                        <li key={label}>
                                            <a
                                                href={`mailto:${CLUB_EMAIL}?subject=${encodeURIComponent(subject)}`}
                                                className={`group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/75 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:border-[#0d4a85]/35 hover:bg-[#0d4a85]/[0.04] hover:text-[#0d4a85] ${focusRing}`}
                                            >
                                                <span className="truncate">
                                                    {label}
                                                </span>
                                                <ArrowUpRight
                                                    className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0d4a85] motion-reduce:transform-none"
                                                    aria-hidden="true"
                                                />
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Useful Club Pages */}
                            <div className="flex flex-1 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <div className="flex items-center gap-2.5">
                                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#0d4a85]/15 bg-[#0d4a85]/[0.06] text-[#0d4a85]">
                                        <Users
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Quick Links
                                    </h2>
                                </div>

                                <ul className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
                                    {helpfulLinks.map(({ href, label, desc }) => (
                                        <li key={href}>
                                            <Link
                                                href={href}
                                                className={`group flex items-start justify-between gap-3 py-3 transition-colors hover:text-[#0d4a85] ${focusRing}`}
                                            >
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold text-slate-900 group-hover:text-[#0d4a85]">
                                                        {label}
                                                    </p>
                                                    <p className="mt-0.5 text-xs leading-5 text-slate-500">
                                                        {desc}
                                                    </p>
                                                </div>
                                                <ChevronRight
                                                    className="mt-1 h-4 w-4 shrink-0 text-slate-300 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#0d4a85] motion-reduce:transform-none"
                                                    aria-hidden="true"
                                                />
                                            </Link>
                                        </li>
                                    ))}
                                </ul>

                                <p className="mt-auto border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
                                    Review our{" "}
                                    <Link
                                        href="/privacy-policy"
                                        className={`font-semibold text-[#0d4a85] underline-offset-4 hover:underline ${focusRing}`}
                                    >
                                        Privacy Policy
                                    </Link>{" "}
                                    and{" "}
                                    <Link
                                        href="/terms-of-service"
                                        className={`font-semibold text-[#0d4a85] underline-offset-4 hover:underline ${focusRing}`}
                                    >
                                        Terms of Service
                                    </Link>
                                    .
                                </p>
                            </div>
                        </aside>
                    </div>
                </div>
            </section>

            {/* Pre-footer CTA */}
            <section
                aria-label="Join BUFT Business Club call to action"
                className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20"
            >
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm sm:px-10 sm:py-12">
                        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#0d4a85]">
                            BUFT Business Club
                        </p>
                        <h2 className="mx-auto mt-3 max-w-2xl text-balance text-2xl font-semibold leading-snug tracking-tight text-slate-900 sm:text-3xl">
                            Ready to grow with{" "}
                            <span className="text-[#0d4a85]">
                                BUFT Business Club?
                            </span>
                        </h2>
                        <p className="mx-auto mt-3 max-w-xl text-pretty text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                            Explore our upcoming events or check the latest
                            membership recruitment updates.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                            <Link
                                href="/membership"
                                className={`group relative isolate inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full border-2 border-[#0d4a85] bg-[#0d4a85] py-1 pl-5 pr-1.5 text-sm font-semibold text-white transition-colors duration-300 hover:text-[#0d4a85] before:absolute before:-inset-[2px] before:-z-10 before:-translate-x-full before:bg-white before:transition-transform before:duration-300 hover:before:translate-x-0 sm:text-base motion-reduce:before:transition-none ${focusRing}`}
                            >
                                Explore Membership
                                <ArrowUp
                                    className="h-7 w-7 rotate-45 rounded-full bg-white p-1.5 text-[#0d4a85] transition-all duration-300 group-hover:rotate-90 group-hover:bg-[#0d4a85] group-hover:text-white motion-reduce:transform-none motion-reduce:transition-none"
                                    aria-hidden="true"
                                />
                            </Link>

                            <Link
                                href="/events"
                                className={`inline-flex h-11 items-center justify-center rounded-full border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-700 transition-colors hover:border-[#0d4a85] hover:text-[#0d4a85] ${focusRing}`}
                            >
                                Browse Events
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
