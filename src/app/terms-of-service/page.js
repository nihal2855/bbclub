import Link from "next/link";
import {
    ArrowUp,
    CalendarDays,
    ChevronRight,
    ExternalLink,
    FileText,
    MapPin,
    Scale,
    ShieldAlert,
    ShieldCheck,
    UserCheck,
} from "lucide-react";

export const revalidate = false;

export const metadata = {
    title: "Terms of Service | BUFT Business Club",
    description:
        "Read the Terms of Service governing access to the BUFT Business Club website, club content, membership applications, events, and external links.",
};

const CONTACT_LINK = "/contact";
const PRIVACY_LINK = "/privacy-policy";
const LAST_UPDATED = "December 24, 2026";

const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85] focus-visible:ring-offset-2";

const headerMeta = [
    { Icon: CalendarDays, label: `Last Updated: ${LAST_UPDATED}` },
    { Icon: Scale, label: "BUFT Business Club (BBC)" },
    { Icon: MapPin, label: "BUFT, Dhaka, Bangladesh" },
];

const quickHighlights = [
    {
        Icon: FileText,
        title: "Informational Use",
        text: "Our website provides club news, events, leadership directories, and membership updates.",
    },
    {
        Icon: ShieldAlert,
        title: "Respect Club Content",
        text: "Logos, posters, photos, and written materials may not be reused commercially without permission.",
    },
    {
        Icon: UserCheck,
        title: "Honest Submissions",
        text: "Please provide accurate details when contacting the club or applying for membership.",
    },
    {
        Icon: ExternalLink,
        title: "External Platforms",
        text: "Linked sites such as Facebook, LinkedIn, and external forms follow their own terms.",
    },
];

const termsSections = [
    {
        id: "acceptance-of-terms",
        index: "01",
        title: "Acceptance of Terms",
        paragraphs: [
            "Welcome to the official website of BUFT Business Club (BBC), a student-led professional development organization at BGMEA University of Fashion & Technology (BUFT), Dhaka, Bangladesh, established on 20 April 2015.",
            "By accessing, browsing, or using this website, you agree to comply with these Terms of Service and our Privacy Policy. If you do not agree with any part of these terms, please refrain from using the website.",
        ],
        hasPrivacyCallout: true,
    },
    {
        id: "purpose-of-website",
        index: "02",
        title: "About & Purpose of the Website",
        paragraphs: [
            "This platform is operated to represent BUFT Business Club, share information about seminars, workshops, competitions, networking sessions, and club milestones, showcase current and past Executive Committees and Faculty Advisors, and publish membership recruitment announcements.",
            "All features and content are intended for students, faculty, alumni, partners, and visitors engaging with the club in good faith.",
        ],
    },
    {
        id: "acceptable-use",
        index: "03",
        title: "Acceptable Use & Prohibited Conduct",
        paragraphs: [
            "You agree to use this website only for lawful, respectful, and legitimate purposes. When interacting with the site, you must not:",
        ],
        items: [
            {
                label: "Unauthorized Access",
                text: "Attempt to bypass security controls, probe vulnerabilities, or access restricted management routes (such as the club dashboard) without explicit authorization.",
            },
            {
                label: "Impersonation & Misrepresentation",
                text: "Submit false, misleading, or fraudulent details in contact messages or membership applications, or falsely claim to represent BUFT Business Club or BUFT.",
            },
            {
                label: "Abuse & Disruption",
                text: "Send spam, malicious code, or automated traffic designed to degrade performance, scrape directory records in bulk, or disrupt site availability.",
            },
            {
                label: "Harassment or Misuse of Profiles",
                text: "Harvest or misuse contact links, emails, LinkedIn profiles, or photographs published on our Executive Committee or Faculty Advisors pages.",
            },
        ],
    },
    {
        id: "membership-and-applications",
        index: "04",
        title: "Membership Applications & Recruitment",
        paragraphs: [
            "Recruitment availability, deadlines, countdown timers, and application links displayed on the Membership page are updated by club administrators during active recruitment periods.",
        ],
        items: [
            {
                label: "Eligibility",
                text: "Membership is open to current students of BGMEA University of Fashion & Technology (BUFT) meeting the guidelines announced for the relevant recruitment cycle.",
            },
            {
                label: "Review & Selection",
                text: "Submitting an application does not guarantee membership. All applications are reviewed by the club team in accordance with internal selection criteria and capacity.",
            },
            {
                label: "Fees & Notices",
                text: "Any applicable membership fee, payment instructions, or onboarding requirements are shared exclusively through the official joining form and club announcements.",
            },
            {
                label: "Member Conduct",
                text: "Accepted members are expected to uphold BUFT policies alongside the club’s values of innovation, integrity, collaboration, and professional conduct.",
            },
        ],
    },
    {
        id: "events-and-updates",
        index: "05",
        title: "Events, Schedules & Event Media",
        paragraphs: [
            "Event cards and detail pages display categories, dates, times, venues, sponsors, and status labels (Upcoming, Running, or Ended) to help visitors follow club activities.",
        ],
        items: [
            {
                label: "Schedule Changes",
                text: "Event timings, venues, speakers, partners, or registration deadlines may change due to university schedules or operational needs without prior notice.",
            },
            {
                label: "External Registration & Links",
                text: "Where an event links to Facebook or a third-party registration form, participation and submissions on that platform are subject to that service’s terms.",
            },
            {
                label: "Event Photography",
                text: "Photographs captured at BBC seminars, workshops, competitions, and campus programs may be published on this website to document club history. If you appear in a photo and wish to request removal, please contact us.",
            },
        ],
    },
    {
        id: "intellectual-property",
        index: "06",
        title: "Intellectual Property & Club Branding",
        paragraphs: [
            "Unless credited to a third party or partner sponsor, the BUFT Business Club name, logo, event posters, graphics, editorial copy, timelines, and custom site design elements belong to BUFT Business Club and/or BGMEA University of Fashion & Technology.",
            "Sponsor names, logos, and external trademarks displayed on event pages remain the property of their respective owners.",
        ],
        note: "You may share links to our public pages for non-commercial, academic, or promotional awareness. Reproducing, modifying, or distributing club branding, photographs, or posters for commercial or misleading use requires prior written permission from the club.",
    },
    {
        id: "directory-and-dashboard",
        index: "07",
        title: "Public Directory & Authorized Accounts",
        paragraphs: [
            "Names, roles, portraits, and optional contact links shown on our Executive Committee and Faculty Advisors pages are published solely to identify club leadership and mentors.",
            "Access to internal administrative tools and dashboard routes is restricted strictly to approved Admins and Editors assigned by BUFT Business Club. Authorized users are responsible for keeping their sign-in credentials confidential, acting within their assigned role permissions, and promptly reporting any suspected unauthorized access.",
        ],
    },
    {
        id: "third-party-links",
        index: "08",
        title: "External Links & Third-Party Services",
        paragraphs: [
            "For convenience, our website may link to external websites and social channels—including Facebook event pages, LinkedIn profiles, email links, and external application forms—and relies on cloud hosting, database, and media delivery services to operate.",
            "We do not control, endorse, or assume responsibility for the content, availability, accuracy, or terms of third-party websites or external platforms.",
        ],
    },
    {
        id: "disclaimers-and-liability",
        index: "09",
        title: "Disclaimer & Limitation of Liability",
        paragraphs: [
            "This website and all published content are provided on an “as is” and “as available” basis. While we make reasonable efforts to keep event details, timelines, member directories, and recruitment notices accurate and up to date, we do not guarantee that the site will always be error-free, uninterrupted, or completely current.",
            "To the fullest extent permitted by applicable law, BUFT Business Club, its student Executive Committee members, and its Faculty Advisors shall not be liable for any indirect, incidental, or consequential loss arising from your use of, or inability to use, this website or any linked external resource.",
        ],
    },
    {
        id: "changes-and-contact",
        index: "10",
        title: "Changes, Governing Context & Contact",
        paragraphs: [
            "We may revise these Terms of Service from time to time as club programs, university guidelines, or website features evolve. Updated versions take effect once posted on this page, with the revised date displayed at the top.",
            "These terms operate in alignment with the applicable policies of BGMEA University of Fashion & Technology (BUFT) and the laws of Bangladesh. If you have questions about these terms or wish to request permission to use club materials, please reach out through our Contact page.",
        ],
        hasContactAction: true,
    },
];

export default function TermsOfServicePage() {
    return (
        <main className="bg-white text-slate-900">
            {/* Hero Section (matches Faculty Advisors & Privacy Policy design) */}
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
                                Terms of Service
                            </li>
                        </ol>
                    </nav>

                    <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
                        {/* Left Content */}
                        <div className="lg:col-span-7">
                            <span className="inline-flex items-center gap-2 rounded-full border border-[#0d4a85]/15 bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0d4a85]">
                                <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0d4a85]"
                                />
                                Legal &amp; Guidelines
                            </span>

                            <h1 className="mt-5 text-balance text-3xl font-bold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl">
                                Terms of{" "}
                                <span className="text-[#0d4a85]">Service</span>
                            </h1>

                            <p className="mt-4 max-w-xl text-pretty text-base font-medium leading-7 text-slate-600 sm:text-lg sm:leading-8">
                                Clear guidelines for using the BUFT Business
                                Club website, engaging with our events, and
                                applying for membership.
                            </p>
                        </div>

                        {/* Right Content */}
                        <div className="border-l-2 border-[#0d4a85]/25 pl-5 lg:col-span-5 lg:pl-7">
                            <p className="text-pretty text-sm leading-7 text-slate-600 sm:text-base">
                                These terms outline acceptable use, club content
                                ownership, event and recruitment policies, and
                                responsibilities for visitors, members, and
                                authorized site contributors.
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
                                    <Icon
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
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

            {/* Quick Summary Strip + Sticky TOC + Terms Sections */}
            <section className="bg-[#f9fbfc] py-14 sm:py-16 lg:py-20">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Quick Summary Highlights */}
                    <ul
                        aria-label="Terms of service quick summary"
                        className="mb-10 grid gap-4 sm:grid-cols-2 lg:mb-12 xl:grid-cols-4"
                    >
                        {quickHighlights.map(({ Icon, title, text }) => (
                            <li
                                key={title}
                                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                            >
                                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/[0.06] text-[#0d4a85]">
                                    <Icon
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <h2 className="mt-4 text-sm font-bold text-slate-900 sm:text-[15px]">
                                    {title}
                                </h2>
                                <p className="mt-1.5 text-sm leading-6 text-slate-600">
                                    {text}
                                </p>
                            </li>
                        ))}
                    </ul>

                    <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
                        {/* Sticky Table of Contents */}
                        <aside className="lg:sticky lg:top-24 lg:col-span-4">
                            <nav
                                aria-label="On this page"
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                            >
                                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0d4a85]">
                                    Contents
                                </p>
                                <h2 className="mt-1.5 text-lg font-bold tracking-tight text-slate-900">
                                    On This Page
                                </h2>

                                <ol className="mt-5 space-y-1 border-t border-slate-100 pt-4">
                                    {termsSections.map((section) => (
                                        <li key={section.id}>
                                            <a
                                                href={`#${section.id}`}
                                                className={`group flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-sm text-slate-600 transition-colors hover:bg-[#0d4a85]/[0.06] hover:text-[#0d4a85] ${focusRing}`}
                                            >
                                                <span className="flex min-w-0 items-center gap-2.5">
                                                    <span className="font-mono text-xs font-semibold tabular-nums text-[#0d4a85]/70 group-hover:text-[#0d4a85]">
                                                        {section.index}
                                                    </span>
                                                    <span className="truncate font-medium">
                                                        {section.title}
                                                    </span>
                                                </span>
                                                <ChevronRight
                                                    className="h-3.5 w-3.5 shrink-0 text-slate-300 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#0d4a85] motion-reduce:transform-none"
                                                    aria-hidden="true"
                                                />
                                            </a>
                                        </li>
                                    ))}
                                </ol>

                                <div className="mt-5 rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/[0.04] p-4">
                                    <div className="flex items-start gap-3">
                                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-[#0d4a85] shadow-sm">
                                            <ShieldCheck
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <div>
                                            <p className="text-sm font-semibold text-slate-900">
                                                Looking for data privacy?
                                            </p>
                                            <p className="mt-1 text-xs leading-5 text-slate-600">
                                                See how information is handled
                                                and protected across our site.
                                            </p>
                                            <Link
                                                href={PRIVACY_LINK}
                                                className={`mt-2.5 inline-flex items-center gap-1 rounded-sm text-xs font-semibold text-[#0d4a85] underline-offset-4 hover:underline ${focusRing}`}
                                            >
                                                Read Privacy Policy
                                                <ChevronRight
                                                    className="h-3.5 w-3.5"
                                                    aria-hidden="true"
                                                />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </nav>
                        </aside>

                        {/* Main Terms Content Cards */}
                        <div className="space-y-6 lg:col-span-8">
                            {termsSections.map((section) => (
                                <article
                                    key={section.id}
                                    id={section.id}
                                    className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
                                >
                                    <div className="flex items-start gap-3.5 border-b border-slate-100 pb-4">
                                        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#0d4a85]/20 bg-[#0d4a85]/[0.06] text-xs font-bold tabular-nums text-[#0d4a85] sm:h-9 sm:w-9">
                                            {section.index}
                                        </span>
                                        <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                                            {section.title}
                                        </h2>
                                    </div>

                                    <div className="mt-5 space-y-4">
                                        {section.paragraphs.map(
                                            (paragraph, idx) => (
                                                <p
                                                    key={idx}
                                                    className="text-pretty text-sm leading-7 text-slate-600 sm:text-[15px]"
                                                >
                                                    {paragraph}
                                                </p>
                                            )
                                        )}

                                        {section.hasPrivacyCallout && (
                                            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/[0.04] px-4 py-3.5">
                                                <p className="text-sm text-slate-700">
                                                    These terms work alongside
                                                    our Privacy Policy.
                                                </p>
                                                <Link
                                                    href={PRIVACY_LINK}
                                                    className={`inline-flex shrink-0 items-center gap-1 rounded-sm text-xs font-semibold text-[#0d4a85] underline-offset-4 hover:underline sm:text-sm ${focusRing}`}
                                                >
                                                    View Privacy Policy
                                                    <ChevronRight
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                </Link>
                                            </div>
                                        )}

                                        {section.items && (
                                            <ul className="space-y-3 pt-1">
                                                {section.items.map((item) => (
                                                    <li
                                                        key={item.label}
                                                        className="flex items-start gap-3 text-sm leading-7 text-slate-600 sm:text-[15px]"
                                                    >
                                                        <span
                                                            aria-hidden="true"
                                                            className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0d4a85]"
                                                        />
                                                        <span>
                                                            <strong className="font-semibold text-slate-900">
                                                                {item.label}:
                                                            </strong>{" "}
                                                            {item.text}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}

                                        {section.note && (
                                            <div className="rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/[0.04] px-4 py-3.5 text-sm leading-6 text-slate-700">
                                                {section.note}
                                            </div>
                                        )}

                                        {section.hasContactAction && (
                                            <div className="mt-2 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/75 p-4 sm:p-5">
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm font-semibold text-slate-900">
                                                        BUFT Business Club
                                                        (BBC)
                                                    </p>
                                                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600 sm:text-sm">
                                                        <MapPin
                                                            className="h-4 w-4 shrink-0 text-[#0d4a85]"
                                                            aria-hidden="true"
                                                        />
                                                        <span>
                                                            BGMEA University of
                                                            Fashion &amp;
                                                            Technology, Dhaka,
                                                            Bangladesh
                                                        </span>
                                                    </p>
                                                </div>

                                                <Link
                                                    href={CONTACT_LINK}
                                                    className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-[#0d4a85] bg-[#0d4a85] px-5 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#0d4a85] sm:text-sm ${focusRing}`}
                                                >
                                                    Contact Us
                                                    <ChevronRight
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Pre-footer CTA card */}
            <section
                aria-label="Terms inquiries call to action"
                className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20"
            >
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm sm:px-10 sm:py-12">
                        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#0d4a85]">
                            BUFT Business Club
                        </p>
                        <h2 className="mx-auto mt-3 max-w-2xl text-balance text-2xl font-semibold leading-snug tracking-tight text-slate-900 sm:text-3xl">
                            Have a question about these{" "}
                            <span className="text-[#0d4a85]">terms?</span>
                        </h2>
                        <p className="mx-auto mt-3 max-w-xl text-pretty text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                            Reach out via our Contact page for clarifications,
                            media requests, or permission to use official club
                            materials.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                            <Link
                                href={CONTACT_LINK}
                                className={`group relative isolate inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full border-2 border-[#0d4a85] bg-[#0d4a85] py-1 pl-5 pr-1.5 text-sm font-semibold text-white transition-colors duration-300 hover:text-[#0d4a85] before:absolute before:-inset-[2px] before:-z-10 before:-translate-x-full before:bg-white before:transition-transform before:duration-300 hover:before:translate-x-0 sm:text-base motion-reduce:before:transition-none ${focusRing}`}
                            >
                                Contact Us
                                <ArrowUp
                                    className="h-7 w-7 rotate-45 rounded-full bg-white p-1.5 text-[#0d4a85] transition-all duration-300 group-hover:rotate-90 group-hover:bg-[#0d4a85] group-hover:text-white motion-reduce:transform-none motion-reduce:transition-none"
                                    aria-hidden="true"
                                />
                            </Link>

                            <Link
                                href={PRIVACY_LINK}
                                className={`inline-flex h-11 items-center justify-center rounded-full border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-700 transition-colors hover:border-[#0d4a85] hover:text-[#0d4a85] ${focusRing}`}
                            >
                                Privacy Policy
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
