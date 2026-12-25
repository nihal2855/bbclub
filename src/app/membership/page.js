import CountStats from "@/components/membershipPage/CountStats";
import JoiningForm from "@/components/membershipPage/JoiningForm";
import {
    ArrowRight,
    ArrowUp,
    CalendarDays,
    ChevronRight,
    CircleCheck,
    FileText,
    Handshake,
    MapPin,
    Presentation,
    Search,
    Sparkles,
    TrendingUp,
    Trophy,
    UsersRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export const metadata = {
    title: "Membership | BUFT Business Club",
    description:
        "Join BUFT Business Club (BBC), a student-led professional development organization at BGMEA University of Fashion & Technology dedicated to bridging academic knowledge with real-world business experience.",
};

// Render per request so joining form countdown always uses the real server clock
export const dynamic = "force-dynamic";

const APPLY_URL = "#membership-open";

const headerMeta = [
    { Icon: CalendarDays, label: "Established 20 April 2015" },
    { Icon: UsersRound, label: "Student-Led Organization" },
    { Icon: MapPin, label: "BUFT, Dhaka" },
];

const areas = [
    {
        id: "01",
        tag: "Practical Learning",
        title: "Seminars & Workshops",
        text: "Practical sessions and industrial visits that connect classroom learning with real-world experience.",
        Icon: Presentation,
    },
    {
        id: "02",
        tag: "Case & Strategy",
        title: "Competitions",
        text: "Business competitions that challenge students to translate ideas into meaningful initiatives.",
        Icon: Trophy,
    },
    {
        id: "03",
        tag: "Industry Connect",
        title: "Networking",
        text: "Networking sessions and strategic collaborations with corporate organizations, professionals, and entrepreneurs.",
        Icon: Handshake,
    },
    {
        id: "04",
        tag: "Core Capabilities",
        title: "Skill Development",
        text: "Build leadership, managerial, communication, teamwork, and decision-making capabilities.",
        Icon: TrendingUp,
    },
];

const stories = [
    {
        id: "01",
        tag: "Our Culture",
        title: "Community & Culture",
        text: "BUFT Business Club fosters a culture of innovation, integrity, collaboration, and continuous development. As a student-led community, we encourage members to explore business concepts, exchange ideas, and grow into capable, responsible, and forward-thinking professionals.",
        highlights: [
            "Innovation",
            "Integrity",
            "Collaboration",
            "Continuous Growth",
        ],
        image: "/Community&Culture.jpg",
    },
    {
        id: "02",
        tag: "Academia & Industry",
        title: "Learning Together",
        text: "Recognizing the importance of practical knowledge alongside academic education, we strengthen connections between academia and industry through experiential learning, knowledge sharing, teamwork, research, and inter-university collaboration.",
        highlights: [
            "Industrial Visits",
            "Knowledge Sharing",
            "Research",
            "Inter-University Collaboration",
        ],
        image: "/LearningTogether.jpg",
    },
];

// Update if your club's selection process differs
const steps = [
    {
        title: "Apply",
        text: "Submit your application using the Apply Now button.",
        Icon: FileText,
    },
    {
        title: "Review",
        text: "Our team carefully reviews every application.",
        Icon: Search,
    },
    {
        title: "Selection",
        text: "Selected candidates are informed by the club.",
        Icon: CircleCheck,
    },
    {
        title: "Welcome",
        text: "Become a member and start your journey with us.",
        Icon: Sparkles,
    },
];

const faqs = [
    {
        q: "Who can join the club?",
        a: "Any current student of BGMEA University of Fashion & Technology (BUFT), from any department, eager to develop business acumen, leadership, and professional skills.",
    },
    {
        q: "Is there a membership fee?",
        a: "Any applicable membership fee and payment details are shared in the official joining form when recruitment is open.",
    },
    {
        q: "When does recruitment happen?",
        a: "Recruitment schedules and application deadlines are announced by BUFT Business Club and displayed live in the Joining Form section on this page.",
    },
    {
        q: "What will be expected from members?",
        a: "Active participation in club initiatives—including competitions, seminars, workshops, industrial visits, and networking sessions—along with teamwork, integrity, and a willingness to learn.",
    },
    {
        q: "What skills will I develop?",
        a: "Leadership, managerial, communication, and decision-making capabilities, alongside entrepreneurial thinking and practical professional competencies.",
    },
];

const preFooterStats = [
    { value: "2015", label: "Established · 20 April" },
    { value: "06", label: "Mission Pillars" },
    { value: "04", label: "Core Values" },
    { value: "BUFT", label: "Dhaka, Bangladesh" },
];

function ApplyButton({ className = "" }) {
    return (
        <a
            href={APPLY_URL}
            className={`group relative isolate inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full border-2 border-[#0d4a85] bg-[#0d4a85] py-1 pl-5 pr-1.5 text-sm font-semibold text-white transition-colors duration-300 hover:text-[#0d4a85] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85] focus-visible:ring-offset-2 before:absolute before:-inset-[2px] before:-z-10 before:-translate-x-full before:bg-white before:transition-transform before:duration-300 hover:before:translate-x-0 sm:text-base motion-reduce:before:transition-none ${className}`}
        >
            Apply Now
            <ArrowUp
                className="h-7 w-7 rotate-45 rounded-full bg-white p-1.5 text-[#0d4a85] transition-all duration-300 group-hover:rotate-90 group-hover:bg-[#0d4a85] group-hover:text-white motion-reduce:transform-none motion-reduce:transition-none"
                aria-hidden="true"
            />
        </a>
    );
}

function SectionBadge({ children, white = false }) {
    return (
        <span
            className={`inline-flex items-center gap-2 rounded-full border border-[#0d4a85]/15 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0d4a85] ${white ? "bg-white" : "bg-[#0d4a85]/[0.05]"
                }`}
        >
            <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#0d4a85]"
            />
            {children}
        </span>
    );
}

const Blue = ({ children }) => (
    <span className="text-[#0d4a85]">{children}</span>
);

export default function MembershipPage() {
    return (
        <main className="overflow-x-clip bg-white text-slate-900">
            {/* 1. Day-mode split editorial heading matching Faculty Advisors background */}
            <section className="relative overflow-hidden border-b border-slate-200 bg-white pb-28 pt-14 sm:pb-36 sm:pt-16 lg:pb-40 lg:pt-20">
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
                        <ol className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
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
                                Membership
                            </li>
                        </ol>
                    </nav>

                    <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
                        <div className="lg:col-span-7">
                            <SectionBadge white>
                                Join BUFT Business Club
                            </SectionBadge>

                            <h1 className="mt-5 text-balance text-3xl font-bold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl">
                                Become a <Blue>Member</Blue>
                            </h1>

                            <p className="mt-4 max-w-xl text-pretty text-base font-medium leading-7 text-slate-600 sm:text-lg sm:leading-8">
                                Developing Leaders. Inspiring Innovation. Creating
                                Opportunities.
                            </p>
                        </div>

                        <div className="lg:col-span-5 lg:border-l-2 lg:border-[#0d4a85]/25 lg:pl-7">
                            <p className="text-pretty text-sm leading-7 text-slate-600 sm:text-[15px]">
                                Join BUFT Business Club (BBC), a student-led
                                professional development organization at BGMEA
                                University of Fashion &amp; Technology dedicated to
                                bridging academic knowledge with real-world business
                                experience.
                            </p>
                        </div>
                    </div>

                    {/* Verified club metadata strip */}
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

            {/* 2. Poster card (Membership Open section) */}
            <div id="membership-open" className="scroll-mt-24">
                <JoiningForm />
            </div>

            {/* 3. Who We Are */}
            <section
                aria-labelledby="who-we-are-heading"
                className="bg-white py-16 sm:py-20 lg:py-24"
            >
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-16">
                        <div className="lg:col-span-6">
                            <SectionBadge>Who We Are</SectionBadge>

                            <h2
                                id="who-we-are-heading"
                                className="mt-5 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-4xl"
                            >
                                Where campus learning meets{" "}
                                <Blue>real-world readiness</Blue>
                            </h2>

                            <p className="mt-5 text-pretty text-base leading-8 text-slate-600 sm:text-[17px]">
                                More than a university society, BUFT Business Club
                                brings together students across BGMEA University of
                                Fashion &amp; Technology who want to build business
                                acumen, sharpen leadership skills, and turn
                                classroom concepts into practical action.
                            </p>

                            <p className="mt-4 text-pretty text-[15px] leading-7 text-slate-600">
                                Guided by faculty mentors and run by student leaders
                                since 20 April 2015, BBC creates an open environment
                                to exchange ideas, collaborate across teams, and
                                prepare for today&apos;s competitive business
                                landscape.
                            </p>
                        </div>

                        <div className="lg:col-span-6">
                            <div className="mb-5 flex items-center gap-3">
                                <span
                                    aria-hidden="true"
                                    className="h-px w-8 bg-[#0d4a85]"
                                />
                                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0d4a85]">
                                    By the Numbers
                                </p>
                            </div>
                            <CountStats />
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. What We Do */}
            <section
                aria-labelledby="what-we-do-heading"
                className="border-y border-slate-200 bg-slate-50 py-16 sm:py-20 lg:py-24"
            >
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-6 border-b border-slate-200 pb-10 lg:grid-cols-12 lg:items-end">
                        <div className="lg:col-span-7">
                            <SectionBadge white>What We Do</SectionBadge>
                            <h2
                                id="what-we-do-heading"
                                className="mt-5 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-4xl"
                            >
                                Find your place in the <Blue>club</Blue>
                            </h2>
                        </div>
                        <p className="text-pretty text-sm leading-7 text-slate-600 sm:text-[15px] lg:col-span-5 lg:border-l-2 lg:border-[#0d4a85]/25 lg:pl-7">
                            Experiential learning opportunities that connect
                            academia with the broader business community.
                        </p>
                    </div>

                    <ul className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        {areas.map(({ id, tag, title, text, Icon }) => (
                            <li
                                key={title}
                                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#0d4a85] hover:shadow-lg hover:shadow-[#0d4a85]/10 sm:p-7 motion-reduce:transform-none motion-reduce:transition-none"
                            >
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-[#0d4a85] transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transition-none"
                                />

                                <div className="flex items-start justify-between gap-4">
                                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/[0.06] text-[#0d4a85] transition-colors duration-300 group-hover:border-[#0d4a85] group-hover:bg-[#0d4a85] group-hover:text-white">
                                        <Icon
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className="font-mono text-xs font-semibold tabular-nums text-slate-300 transition-colors duration-300 group-hover:text-[#0d4a85]"
                                    >
                                        {id}
                                    </span>
                                </div>

                                <h3 className="mt-7 text-lg font-semibold text-slate-900">
                                    {title}
                                </h3>
                                <p className="mt-2.5 text-sm leading-6 text-slate-600">
                                    {text}
                                </p>

                                <div className="mt-auto border-t border-slate-100 pt-4">
                                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0d4a85]">
                                        {tag}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* 5. Our People */}
            <section
                aria-labelledby="our-people-heading"
                className="bg-white py-16 sm:py-20 lg:py-24"
            >
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="max-w-2xl">
                        <SectionBadge>Our People</SectionBadge>
                        <h2
                            id="our-people-heading"
                            className="mt-5 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-4xl"
                        >
                            The people behind the <Blue>club</Blue>
                        </h2>
                    </div>

                    <div className="mt-12 space-y-16 lg:mt-14 lg:space-y-24">
                        {stories.map((s, i) => (
                            <article
                                key={s.title}
                                className="group grid items-center gap-8 lg:grid-cols-12 lg:gap-14 xl:gap-16"
                            >
                                <div
                                    className={`lg:col-span-6 ${i % 2 ? "lg:order-2" : ""
                                        }`}
                                >
                                    <div className="relative aspect-[16/11] w-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-lg shadow-slate-200/60">
                                        <Image
                                            src={s.image}
                                            alt={s.title}
                                            fill
                                            sizes="(min-width: 1024px) 50vw, 100vw"
                                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
                                        />
                                    </div>
                                </div>

                                <div className="lg:col-span-6">
                                    <div className="flex items-center gap-2.5">
                                        <span
                                            aria-hidden="true"
                                            className="font-mono text-xs font-semibold tabular-nums text-[#0d4a85]"
                                        >
                                            {s.id}
                                        </span>
                                        <span
                                            aria-hidden="true"
                                            className="h-px w-6 bg-[#0d4a85]/40 transition-all duration-300 group-hover:w-10 group-hover:bg-[#0d4a85] motion-reduce:transition-none"
                                        />
                                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0d4a85]">
                                            {s.tag}
                                        </p>
                                    </div>

                                    <h3 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                        {s.title}
                                    </h3>

                                    <p className="mt-4 text-pretty text-base leading-8 text-slate-600 sm:text-[17px]">
                                        {s.text}
                                    </p>

                                    <ul className="mt-7 flex flex-wrap gap-2 border-t border-slate-100 pt-6">
                                        {s.highlights.map((item) => (
                                            <li
                                                key={item}
                                                className="rounded-full border border-[#0d4a85]/15 bg-[#0d4a85]/[0.04] px-3.5 py-1.5 text-xs font-semibold text-[#0d4a85]"
                                            >
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            {/* 6. Pure day-mode Joining Steps (4 steps) */}
            <section
                aria-labelledby="joining-steps-heading"
                className="relative overflow-hidden border-y border-slate-200 bg-slate-50 py-16 sm:py-20 lg:py-24"
            >
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-40"
                    style={{
                        backgroundImage:
                            "radial-gradient(rgba(13, 74, 133, 0.12) 1px, transparent 1px)",
                        backgroundSize: "22px 22px",
                    }}
                />

                <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-2xl text-center">
                        <SectionBadge white>How It Works</SectionBadge>
                        <h2
                            id="joining-steps-heading"
                            className="mt-5 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-4xl"
                        >
                            Your <Blue>journey</Blue> to joining
                        </h2>
                        <p className="mt-4 text-pretty text-sm leading-7 text-slate-600 sm:text-base">
                            Four simple steps from your application to your first
                            day in the club.
                        </p>
                    </div>

                    <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-6">
                        {steps.map(({ title, text, Icon }, i) => (
                            <li
                                key={title}
                                className="group relative flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0d4a85] hover:shadow-lg hover:shadow-[#0d4a85]/10 xl:p-6 motion-reduce:transform-none motion-reduce:transition-none"
                            >
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
                                >
                                    <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-[#0d4a85] transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transition-none" />
                                    <span className="absolute -right-2 -top-3 text-7xl font-black leading-none text-slate-100 transition-colors duration-300 group-hover:text-[#0d4a85]/[0.08]">
                                        {i + 1}
                                    </span>
                                </span>

                                <span className="relative grid h-12 w-12 place-items-center rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/[0.06] text-[#0d4a85] transition-colors duration-300 group-hover:border-[#0d4a85] group-hover:bg-[#0d4a85] group-hover:text-white">
                                    <Icon
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </span>

                                <p className="relative mt-6 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#0d4a85]">
                                    Step 0{i + 1}
                                </p>
                                <h3 className="relative mt-2 text-lg font-semibold text-slate-900">
                                    {title}
                                </h3>
                                <p className="relative mt-2.5 text-sm leading-6 text-slate-600">
                                    {text}
                                </p>

                                {i < steps.length - 1 && (
                                    <span
                                        aria-hidden="true"
                                        className="-right-3 top-11 z-10 hidden h-6 w-6 -translate-y-1/2 translate-x-1/2 place-items-center rounded-full border border-slate-200 bg-white text-[#0d4a85] shadow-sm transition-colors duration-200 group-hover:border-[#0d4a85] group-hover:bg-[#0d4a85] group-hover:text-white lg:absolute lg:grid xl:top-12"
                                    >
                                        <ArrowRight
                                            className="h-3.5 w-3.5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                )}
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* 7. FAQ */}
            <section
                aria-labelledby="faq-heading"
                className="bg-white py-16 sm:py-20 lg:py-24"
            >
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-16">
                        <div className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
                            <SectionBadge>FAQ</SectionBadge>
                            <h2
                                id="faq-heading"
                                className="mt-5 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-4xl"
                            >
                                Frequently asked <Blue>questions</Blue>
                            </h2>
                            <p className="mt-4 text-pretty text-sm leading-7 text-slate-600 sm:text-[15px]">
                                Everything you need to know before submitting
                                your application.
                            </p>

                            <div className="mt-7 border-t border-slate-200 pt-6">
                                <ApplyButton />
                                <p className="mt-4 text-xs leading-5 text-slate-500">
                                    Recruitment dates and application notices
                                    update live in the Joining Form section
                                    above.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-3 lg:col-span-8">
                            {faqs.map((f, i) => (
                                <div
                                    key={f.q}
                                    className="collapse collapse-arrow rounded-2xl border border-slate-200 bg-white text-slate-900 transition-all duration-200 hover:border-[#0d4a85]/40 has-[:checked]:border-[#0d4a85]/40 has-[:checked]:bg-slate-50/50 has-[:checked]:shadow-sm"
                                >
                                    <input
                                        type="radio"
                                        name="faq-accordion"
                                        defaultChecked={i === 0}
                                        aria-label={f.q}
                                    />
                                    <div className="collapse-title flex items-center gap-3.5 pr-12 text-[15px] font-semibold text-slate-900 sm:text-base">
                                        <span
                                            aria-hidden="true"
                                            className="font-mono text-xs font-semibold tabular-nums text-[#0d4a85]"
                                        >
                                            0{i + 1}
                                        </span>
                                        <span>{f.q}</span>
                                    </div>
                                    <div className="collapse-content text-slate-600">
                                        <div className="border-t border-slate-200/70 pt-3.5 pl-8">
                                            <p className="text-sm leading-7 sm:text-[15px]">
                                                {f.a}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* 8. Day-mode pre-footer stats & CTA card */}
            <section
                aria-label="Membership summary and call to action"
                className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20"
            >
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                        {/* Verified club facts strip */}
                        <dl className="grid grid-cols-2 border-b border-slate-200 bg-slate-50/70 sm:grid-cols-4">
                            {preFooterStats.map(({ value, label }, idx) => (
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

                        {/* Official closing tagline + Apply Now button */}
                        <div className="px-6 py-10 text-center sm:px-10 sm:py-12">
                            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#0d4a85]">
                                BUFT Business Club
                            </p>
                            <h2 className="mx-auto mt-3 max-w-2xl text-balance text-2xl font-semibold leading-snug tracking-tight text-slate-900 sm:text-3xl">
                                Connecting Knowledge, Business, and{" "}
                                <Blue>Future Leaders.</Blue>
                            </h2>
                            <p className="mx-auto mt-3 max-w-xl text-pretty text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                                Ready to be part of us? Take the next step in
                                your leadership and professional development
                                journey.
                            </p>

                            <div className="mt-8 flex justify-center">
                                <ApplyButton />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
