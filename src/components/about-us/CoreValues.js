import { ShieldCheck, Sparkles, TrendingUp, UsersRound } from "lucide-react";

const values = [
    {
        title: "Innovation",
        text: "Encouraging creative thinking and forward-looking solutions in every initiative.",
        Icon: Sparkles,
    },
    {
        title: "Integrity",
        text: "Building capable and responsible future business professionals guided by ethics.",
        Icon: ShieldCheck,
    },
    {
        title: "Collaboration",
        text: "Strengthening teamwork, knowledge sharing, and academia–industry partnerships.",
        Icon: UsersRound,
    },
    {
        title: "Continuous Development",
        text: "Advancing practical competencies and leadership growth beyond the classroom.",
        Icon: TrendingUp,
    },
];

export default function CoreValues() {
    return (
        <section
            aria-labelledby="core-values-heading"
            className="bg-white py-16 sm:py-20 lg:py-24"
        >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#0d4a85]/15 bg-[#0d4a85]/[0.05] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0d4a85]">
                        <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-[#0d4a85]"
                        />
                        Our Culture
                    </span>
                    <h2
                        id="core-values-heading"
                        className="mt-4 text-balance text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
                    >
                        Core <span className="text-[#0d4a85]">Values</span>
                    </h2>
                    <p className="mt-3 text-pretty text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                        The principles that guide our community toward capable,
                        responsible, and forward-thinking leadership.
                    </p>
                </div>

                <ul className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
                    {values.map(({ title, text, Icon }) => (
                        <li
                            key={title}
                            className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/60 p-6 transition-all duration-300 hover:border-[#0d4a85]/35 hover:bg-white hover:shadow-md hover:shadow-[#0d4a85]/[0.06] motion-reduce:transition-none"
                        >
                            <div
                                aria-hidden="true"
                                className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#0d4a85] via-sky-500 to-[#072b4f] transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transform-none motion-reduce:transition-none"
                            />
                            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#0d4a85]/15 bg-white text-[#0d4a85] transition-colors duration-300 group-hover:border-[#0d4a85] group-hover:bg-[#0d4a85] group-hover:text-white motion-reduce:transition-none">
                                <Icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <h3 className="mt-5 text-base font-semibold tracking-tight text-slate-900">
                                {title}
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                {text}
                            </p>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
