import Link from "next/link";
import {
    ArrowUp,
    CalendarDays,
    ChevronRight,
    EyeOff,
    Lock,
    Mail,
    MapPin,
    ShieldCheck,
    UserCheck,
} from "lucide-react";

export const revalidate = false;

export const metadata = {
    title: "Privacy Policy | BUFT Business Club",
    description:
        "Learn how BUFT Business Club collects, uses, stores, and protects information across our website, events, directories, and membership process.",
};

const CONTACT_LINK = "/contact";
const LAST_UPDATED = "December 24, 2026";

const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85] focus-visible:ring-offset-2";

const headerMeta = [
    { Icon: CalendarDays, label: `Last Updated: ${LAST_UPDATED}` },
    { Icon: ShieldCheck, label: "BUFT Business Club (BBC)" },
    { Icon: MapPin, label: "BUFT, Dhaka, Bangladesh" },
];

const quickHighlights = [
    {
        Icon: EyeOff,
        title: "No Ad Tracking",
        text: "We do not sell personal information or run third-party advertising trackers.",
    },
    {
        Icon: ShieldCheck,
        title: "Club Purpose Only",
        text: "Information is used strictly for club communication, events, and leadership activities.",
    },
    {
        Icon: Lock,
        title: "Protected Access",
        text: "Management tools are restricted to authorized admins and editors via secure sign-in.",
    },
    {
        Icon: UserCheck,
        title: "Your Control",
        text: "Request updates or removal of your submitted or published details anytime.",
    },
];

const policySections = [
    {
        id: "overview",
        index: "01",
        title: "Overview",
        paragraphs: [
            "BUFT Business Club (BBC) is a student-led professional development organization at BGMEA University of Fashion & Technology (BUFT), Dhaka, Bangladesh. This Privacy Policy explains what information may be collected, displayed, or processed when you visit our website, explore club events, apply for membership, or contact our team.",
            "By accessing or using this website, you agree to the practices described on this page.",
        ],
    },
    {
        id: "information-we-collect",
        index: "02",
        title: "Information We Collect",
        paragraphs: [
            "We limit data collection to what is genuinely needed to run club operations and respond to students, faculty, partners, and visitors:",
        ],
        items: [
            {
                label: "Voluntary Inquiries",
                text: "Information you choose to submit through our Contact page or official communication channels, such as your name, email address, subject, and message.",
            },
            {
                label: "Membership Applications",
                text: "Details provided when recruitment is open and you apply through our official joining form linked from the Membership page.",
            },
            {
                label: "Public Directory Details",
                text: "Names, roles or designations, profile photographs, event photos, email addresses, and LinkedIn profile links voluntarily provided by Executive Committee members and Faculty Advisors for publication on the site.",
            },
            {
                label: "Authorized Account Credentials",
                text: "Email and authentication data for approved club administrators and editors who sign in to the private management dashboard.",
            },
            {
                label: "Basic Technical Logs",
                text: "Standard request information processed automatically by web hosting and cloud infrastructure—such as IP address, browser type, device type, and access time—to maintain security and reliability.",
            },
        ],
    },
    {
        id: "how-we-use-information",
        index: "03",
        title: "How We Use Information",
        paragraphs: [
            "Information collected or maintained by BUFT Business Club is used solely for legitimate club activities:",
        ],
        items: [
            {
                label: "Communication & Support",
                text: "To read and respond to questions, sponsorship inquiries, feedback, and collaboration proposals.",
            },
            {
                label: "Recruitment & Event Updates",
                text: "To coordinate membership drives, share event schedules, and publish relevant announcements.",
            },
            {
                label: "Club Representation",
                text: "To showcase our current and past Executive Committees, Faculty Advisors, timeline milestones, and campus events.",
            },
            {
                label: "Security & Maintenance",
                text: "To protect the management portal from unauthorized access, troubleshoot issues, and keep pages running smoothly.",
            },
        ],
        note: "We do not sell, rent, or trade your personal information to marketers, advertisers, or unrelated third parties.",
    },
    {
        id: "third-party-services",
        index: "04",
        title: "Infrastructure & Third-Party Services",
        paragraphs: [
            "To operate reliably and manage content efficiently, our website uses reputable third-party cloud and hosting services:",
        ],
        items: [
            {
                label: "Google Firebase",
                text: "Used for structured content storage (such as events, committee records, timelines, and membership notices) and secure authentication for authorized dashboard users.",
            },
            {
                label: "Cloud Media & CDN Delivery",
                text: "Used to host, optimize, and deliver club images, event posters, and member portraits quickly across devices.",
            },
            {
                label: "Web Hosting & DNS Providers",
                text: "Used to serve the website over encrypted HTTPS connections and safeguard availability against abuse.",
            },
        ],
        note: "These providers process technical data only as needed to deliver their respective services and maintain their own privacy and security policies.",
    },
    {
        id: "cookies-and-storage",
        index: "05",
        title: "Cookies & Browser Storage",
        paragraphs: [
            "Our public pages do not place third-party advertising or behavioral tracking cookies on your device.",
            "Essential browser storage or session tokens may be used strictly to maintain secure sign-in sessions for authorized club administrators and editors, as well as to ensure core page functionality works properly. You can manage or clear cookies and site storage anytime from your browser settings.",
        ],
    },
    {
        id: "external-links",
        index: "06",
        title: "External Links & Social Platforms",
        paragraphs: [
            "Our website includes links to external platforms so you can learn more about our activities and connect with our community—for example, Facebook event pages, member or advisor LinkedIn profiles, email links, and external application forms during recruitment periods.",
            "We are not responsible for the privacy practices or content of third-party websites. Whenever you leave our site or submit information through an external form, please review that platform’s own privacy policy.",
        ],
    },
    {
        id: "public-directory",
        index: "07",
        title: "Public Profiles, Photos & Event Media",
        paragraphs: [
            "Names, roles, portraits, and optional contact links shown on our Executive Committee and Faculty Advisors pages—as well as photographs from seminars, workshops, competitions, and networking sessions—are published solely to document and represent BUFT Business Club activities.",
            "If you appear in a published photo or directory entry and would like an image, email address, LinkedIn link, or title updated or removed, please reach out to us via our Contact page.",
        ],
    },
    {
        id: "data-security-and-retention",
        index: "08",
        title: "Data Security & Retention",
        paragraphs: [
            "We apply practical safeguards to protect club records, including HTTPS encryption in transit, authenticated access, and role-based permissions restricting internal management actions to approved admins and editors.",
            "While we strive to protect all stored information, no online service or electronic storage system can guarantee absolute security.",
            "We retain operational records and inquiries only as long as reasonably necessary for club administration, responding to messages, or preserving official historical archives (such as past Executive Committee terms and completed events).",
        ],
    },
    {
        id: "your-choices-and-rights",
        index: "09",
        title: "Your Choices & Requests",
        paragraphs: [
            "Depending on your interaction with BUFT Business Club, you may contact us to request:",
        ],
        items: [
            {
                label: "Access & Correction",
                text: "Confirmation of inaccurate contact or directory details and updates to keep your profile accurate.",
            },
            {
                label: "Removal of Public Details",
                text: "Removal of optional contact links (such as email or LinkedIn) or event photographs depicting you where feasible.",
            },
            {
                label: "Inquiry Withdrawal",
                text: "Closure or removal of an inquiry message you submitted through our Contact page.",
            },
        ],
        note: "To protect club records from unauthorized changes, we may ask you to briefly verify your identity (for example, via your university affiliation or submitted email) before processing a request.",
    },
    {
        id: "changes-and-contact",
        index: "10",
        title: "Updates to This Policy & Contact",
        paragraphs: [
            "As BUFT Business Club introduces new features, events, or tools, we may update this Privacy Policy from time to time. Any revisions take effect once published on this page, with the updated date shown at the top.",
            "If you have any questions about this Privacy Policy, how information is handled, or would like to submit a correction or removal request, please reach out to our team through the Contact page or connect with us on campus at BGMEA University of Fashion & Technology (BUFT), Dhaka, Bangladesh.",
        ],
        hasContactAction: true,
    },
];

export default function PrivacyPolicyPage() {
    return (
        <main className="bg-white text-slate-900">
            {/* Hero Section (matches Faculty Advisors background design) */}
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
                                Privacy Policy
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
                                Legal &amp; Transparency
                            </span>

                            <h1 className="mt-5 text-balance text-3xl font-bold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl">
                                Privacy{" "}
                                <span className="text-[#0d4a85]">Policy</span>
                            </h1>

                            <p className="mt-4 max-w-xl text-pretty text-base font-medium leading-7 text-slate-600 sm:text-lg sm:leading-8">
                                Clear, straightforward information on how BUFT
                                Business Club handles data across our website
                                and activities.
                            </p>
                        </div>

                        {/* Right Content */}
                        <div className="border-l-2 border-[#0d4a85]/25 pl-5 lg:col-span-5 lg:pl-7">
                            <p className="text-pretty text-sm leading-7 text-slate-600 sm:text-base">
                                We respect the privacy of our students, faculty
                                advisors, alumni, and visitors. This policy
                                outlines what we collect, why we use it, and how
                                you can request updates or removal anytime.
                            </p>
                        </div>
                    </div>

                    {/* Metadata Strip */}
                    <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-200 pt-6">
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

            {/* Quick Summary Strip + Sticky TOC + Policy Sections */}
            <section className="bg-[#f9fbfc] py-14 sm:py-16 lg:py-20">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Quick Summary Highlights */}
                    <ul
                        aria-label="Privacy policy quick summary"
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
                                    {policySections.map((section) => (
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
                                            <Mail
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <div>
                                            <p className="text-sm font-semibold text-slate-900">
                                                Questions about your data?
                                            </p>
                                            <p className="mt-1 text-xs leading-5 text-slate-600">
                                                Reach our team to request an
                                                update or removal.
                                            </p>
                                            <Link
                                                href={CONTACT_LINK}
                                                className={`mt-2.5 inline-flex items-center gap-1 rounded-sm text-xs font-semibold text-[#0d4a85] underline-offset-4 hover:underline ${focusRing}`}
                                            >
                                                Go to Contact Page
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

                        {/* Main Policy Content Cards */}
                        <div className="space-y-6 lg:col-span-8">
                            {policySections.map((section) => (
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
                aria-label="Privacy inquiries call to action"
                className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20"
            >
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm sm:px-10 sm:py-12">
                        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#0d4a85]">
                            BUFT Business Club
                        </p>
                        <h2 className="mx-auto mt-3 max-w-2xl text-balance text-2xl font-semibold leading-snug tracking-tight text-slate-900 sm:text-3xl">
                            Need to update or remove your{" "}
                            <span className="text-[#0d4a85]">information?</span>
                        </h2>
                        <p className="mx-auto mt-3 max-w-xl text-pretty text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                            Send us a message through our official Contact page
                            and our team will review your request promptly.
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
                                href="/"
                                className={`inline-flex h-11 items-center justify-center rounded-full border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-700 transition-colors hover:border-[#0d4a85] hover:text-[#0d4a85] ${focusRing}`}
                            >
                                Back to Home
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
