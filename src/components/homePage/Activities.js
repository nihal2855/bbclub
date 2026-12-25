import { Network, Presentation, TrendingUp, Trophy } from "lucide-react";

const activities = [
    {
        id: "01",
        tag: "Practical Sessions",
        title: "Seminars & Workshops",
        text: "Learn from experienced speakers through practical, hands-on sessions.",
        colSpan: "lg:col-span-7",
        variant: "featured",
        Icon: Presentation,
    },
    {
        id: "02",
        tag: "Challenges",
        title: "Competitions",
        text: "Test your ideas and problem-solving skills with fellow students.",
        colSpan: "lg:col-span-5",
        variant: "light",
        Icon: Trophy,
    },
    {
        id: "03",
        tag: "Connections",
        title: "Networking",
        text: "Connect with alumni, peers and industry professionals.",
        colSpan: "lg:col-span-5",
        variant: "light",
        Icon: Network,
    },
    {
        id: "04",
        tag: "Career Growth",
        title: "Skill Development",
        text: "Build communication, leadership and professional skills.",
        colSpan: "lg:col-span-7",
        variant: "tinted",
        Icon: TrendingUp,
    },
];

const cardVariants = {
    featured:
        "bg-gradient-to-br from-[#0d4a85] to-[#072b4f] text-white border border-transparent hover:shadow-xl hover:shadow-[#072b4f]/25",
    light:
        "bg-white text-slate-900 border border-slate-200 hover:border-[#0d4a85]/35 hover:shadow-lg hover:shadow-[#0d4a85]/10",
    tinted:
        "bg-slate-50 text-slate-900 border border-slate-200/90 hover:border-[#0d4a85]/35 hover:bg-white hover:shadow-lg hover:shadow-[#0d4a85]/10",
};

const iconVariants = {
    featured:
        "border border-white/20 bg-white/10 text-sky-300 group-hover:border-white group-hover:bg-white group-hover:text-[#0d4a85]",
    light:
        "border border-[#0d4a85]/15 bg-[#0d4a85]/[0.06] text-[#0d4a85] group-hover:border-[#0d4a85] group-hover:bg-[#0d4a85] group-hover:text-white",
    tinted:
        "border border-[#0d4a85]/15 bg-white text-[#0d4a85] group-hover:border-[#0d4a85] group-hover:bg-[#0d4a85] group-hover:text-white",
};

const tagVariants = {
    featured: "border-white/20 bg-white/10 text-sky-200",
    light: "border-[#0d4a85]/15 bg-[#0d4a85]/[0.05] text-[#0d4a85]",
    tinted: "border-[#0d4a85]/15 bg-white text-[#0d4a85]",
};

export default function Activities() {
    return (
        <section
            id="activities"
            className="relative overflow-hidden bg-white py-20 lg:py-28"
        >
            <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
                {/* Split header aligned with ClubStats */}
                <div className="flex flex-col gap-5 border-b border-slate-100 pb-10 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#0d4a85]/15 bg-[#0d4a85]/[0.05] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0d4a85]">
                            <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-[#0d4a85]"
                            />
                            What We Do
                        </span>
                        <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                            Our{" "}
                            <span className="text-[#0d4a85]">Activities</span>
                        </h2>
                    </div>

                    <p className="max-w-md text-pretty text-sm leading-6 text-slate-500 sm:text-base sm:leading-7 lg:text-right">
                        Opportunities to learn, compete and grow beyond the
                        classroom.
                    </p>
                </div>

                {/* Asymmetric 2-row bento grid */}
                <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-12 lg:gap-6">
                    {activities.map(
                        ({ id, tag, title, text, colSpan, variant, Icon }) => {
                            const isFeatured = variant === "featured";
                            const isTinted = variant === "tinted";

                            return (
                                <li
                                    key={title}
                                    className={`group relative flex h-full min-h-[220px] flex-col justify-between overflow-hidden rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 sm:p-7 lg:min-h-[250px] lg:p-8 motion-reduce:transform-none motion-reduce:transition-none ${colSpan} ${cardVariants[variant]}`}
                                >
                                    {/* Top hover accent bar for light/tinted cards */}
                                    {!isFeatured && (
                                        <div
                                            aria-hidden="true"
                                            className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#0d4a85] via-sky-500 to-[#072b4f] transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transform-none motion-reduce:transition-none"
                                        />
                                    )}

                                    {/* Decorative ring watermark on the two wide bento tiles */}
                                    {(isFeatured || isTinted) && (
                                        <div
                                            aria-hidden="true"
                                            className={`pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full border-[26px] ${isFeatured
                                                ? "border-white/[0.06]"
                                                : "border-[#0d4a85]/[0.04]"
                                                }`}
                                        />
                                    )}

                                    {/* Icon & category tag */}
                                    <div className="relative flex items-start justify-between gap-4">
                                        <span
                                            className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl transition-colors duration-300 motion-reduce:transition-none ${iconVariants[variant]}`}
                                        >
                                            <Icon
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </span>

                                        <span
                                            className={`rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide ${tagVariants[variant]}`}
                                        >
                                            {tag}
                                        </span>
                                    </div>

                                    {/* Title, description & non-overlapping index */}
                                    <div className="relative mt-10 flex items-end justify-between gap-4 lg:mt-12">
                                        <div
                                            className={
                                                isFeatured || isTinted
                                                    ? "max-w-md"
                                                    : ""
                                            }
                                        >
                                            <h3
                                                className={`text-xl font-semibold tracking-tight sm:text-2xl ${isFeatured
                                                    ? "text-white"
                                                    : "text-slate-900"
                                                    }`}
                                            >
                                                {title}
                                            </h3>
                                            <p
                                                className={`mt-2 text-sm leading-6 sm:text-[15px] sm:leading-7 ${isFeatured
                                                    ? "text-white/80"
                                                    : "text-slate-600"
                                                    }`}
                                            >
                                                {text}
                                            </p>
                                        </div>

                                        <span
                                            aria-hidden="true"
                                            className={`hidden shrink-0 select-none font-mono text-4xl font-bold leading-none tabular-nums transition-colors duration-300 sm:block lg:text-5xl ${isFeatured
                                                ? "text-white/10 group-hover:text-sky-300/25"
                                                : "text-slate-200/80 group-hover:text-[#0d4a85]/15"
                                                }`}
                                        >
                                            {id}
                                        </span>
                                    </div>
                                </li>
                            );
                        }
                    )}
                </ul>
            </div>
        </section>
    );
}
