import {
    BookOpen,
    Briefcase,
    Compass,
    Eye,
    Handshake,
    Lightbulb,
    Rocket,
    Target,
} from "lucide-react";

const missions = [
    {
        id: "01",
        title: "Leadership Development",
        text: "Cultivate leadership, managerial, communication, and decision-making capabilities among students.",
        Icon: Compass,
    },
    {
        id: "02",
        title: "Entrepreneurship & Innovation",
        text: "Encourage entrepreneurial thinking, creativity, and innovative business solutions.",
        Icon: Lightbulb,
    },
    {
        id: "03",
        title: "Professional Development",
        text: "Bridge the gap between academic knowledge and practical business experience.",
        Icon: Briefcase,
    },
    {
        id: "04",
        title: "Industry Engagement",
        text: "Facilitate meaningful connections with corporate organizations, industry professionals, and entrepreneurs.",
        Icon: Handshake,
    },
    {
        id: "05",
        title: "Knowledge & Collaboration",
        text: "Promote intellectual exchange, teamwork, research, and inter-university collaboration.",
        Icon: BookOpen,
    },
    {
        id: "06",
        title: "Opportunity Creation",
        text: "Provide platforms for students to demonstrate their capabilities, explore opportunities, and achieve professional growth.",
        Icon: Rocket,
    },
];

export default function MissionVision() {
    return (
        <section
            aria-labelledby="vision-mission-heading"
            className="border-y border-slate-200 bg-slate-50 py-16 sm:py-20 lg:py-24"
        >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                {/* Our Vision — featured crisp white statement card */}
                <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10 lg:p-12">
                    <div
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-[#0d4a85] via-sky-500 to-[#072b4f]"
                    />

                    <div className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-10">
                        <div className="flex items-center gap-4 lg:col-span-4">
                            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#0d4a85]/15 bg-[#0d4a85]/[0.06] text-[#0d4a85]">
                                <Eye className="h-6 w-6" aria-hidden="true" />
                            </span>
                            <div>
                                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#0d4a85]">
                                    Direction
                                </p>
                                <h2
                                    id="vision-mission-heading"
                                    className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
                                >
                                    Our Vision
                                </h2>
                            </div>
                        </div>

                        <p className="text-pretty text-base leading-8 text-slate-700 sm:text-lg lg:col-span-8 lg:border-l lg:border-slate-200 lg:pl-10">
                            To establish BUFT Business Club as a leading
                            university-based platform for business excellence,
                            entrepreneurship, and leadership development, empowering
                            future professionals to create meaningful impact in the
                            business world.
                        </p>
                    </div>
                </div>

                {/* Our Mission — 6 official pillars */}
                <div className="mt-14 lg:mt-16">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-[#0d4a85]">
                                <Target className="h-4 w-4" aria-hidden="true" />
                                Purpose
                            </p>
                            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                Our Mission
                            </h2>
                        </div>
                        <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
                            6 Core Pillars
                        </p>
                    </div>

                    <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                        {missions.map(({ id, title, text, Icon }) => (
                            <li
                                key={title}
                                className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0d4a85]/40 hover:shadow-lg hover:shadow-[#0d4a85]/[0.07] motion-reduce:transform-none motion-reduce:transition-none"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/[0.06] text-[#0d4a85] transition-colors duration-300 group-hover:border-[#0d4a85] group-hover:bg-[#0d4a85] group-hover:text-white motion-reduce:transition-none">
                                        <Icon className="h-5 w-5" aria-hidden="true" />
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className="font-mono text-xs font-semibold tabular-nums text-slate-300 transition-colors duration-300 group-hover:text-[#0d4a85]/60"
                                    >
                                        {id}
                                    </span>
                                </div>

                                <h3 className="mt-5 text-base font-semibold tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-[#0d4a85] sm:text-lg motion-reduce:transition-none">
                                    {title}
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    {text}
                                </p>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}
