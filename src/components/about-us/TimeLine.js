import { CalendarDays } from "lucide-react";

function normalizeTimeline(input) {
    if (!Array.isArray(input)) return [];

    return input
        .map((item, index) => {
            if (!item || typeof item !== "object") return null;

            const year = String(item.year ?? "").trim();
            const title = String(item.title ?? "").trim();
            const text = String(item.text ?? "").trim();

            if (!year && !title) return null;

            return {
                key: item.id ?? `${year}-${title}-${index}`,
                year,
                title,
                text,
            };
        })
        .filter(Boolean);
}

export default function TimeLine({ initialTimeline = [] }) {
    const timeline = normalizeTimeline(initialTimeline);

    return (
        <section
            id="timeline"
            aria-labelledby="timeline-heading"
            className="border-t border-slate-200 bg-white py-16 sm:py-20 lg:py-24"
        >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                {/* Centered header matching other sections */}
                <div className="mx-auto max-w-2xl text-center">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#0d4a85]/15 bg-[#0d4a85]/[0.05] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0d4a85]">
                        <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-[#0d4a85]"
                        />
                        Our Journey
                    </span>
                    <h2
                        id="timeline-heading"
                        className="mt-4 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-4xl"
                    >
                        How we got <span className="text-[#0d4a85]">here</span>
                    </h2>
                    <p className="mt-3 text-pretty text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                        Key milestones from our journey
                    </p>
                </div>

                {timeline.length > 0 ? (
                    <div className="relative mx-auto mt-12 max-w-5xl sm:mt-14 lg:mt-16">
                        {/* Vertical spine: shown only when connecting multiple milestones */}
                        {timeline.length > 1 && (
                            <span
                                aria-hidden="true"
                                className="pointer-events-none absolute bottom-0 left-3 top-0 w-px -translate-x-1/2 bg-gradient-to-b from-[#0d4a85]/10 via-[#0d4a85]/35 to-[#0d4a85]/10 md:left-1/2"
                            />
                        )}

                        <ol className="space-y-9 md:space-y-12">
                            {timeline.map((item, index) => {
                                const isEven = index % 2 === 0;
                                const step = String(index + 1).padStart(2, "0");
                                const yearSizeClass =
                                    item.year.length > 6
                                        ? "text-2xl sm:text-3xl"
                                        : "text-3xl sm:text-4xl lg:text-[42px]";

                                return (
                                    <li
                                        key={item.key}
                                        className="group relative grid grid-cols-1 pl-10 md:grid-cols-[1fr_24px_1fr] md:items-center md:gap-x-8 md:pl-0 lg:gap-x-12"
                                    >
                                        {/* Center timeline node (md:relative keeps z-10 active above spine & arms) */}
                                        <span
                                            aria-hidden="true"
                                            className="absolute left-0 top-1 z-10 grid h-6 w-6 place-items-center rounded-full border-2 border-[#0d4a85]/35 bg-white shadow-[0_0_0_5px_#ffffff] transition-all duration-300 group-hover:scale-110 group-hover:border-[#0d4a85] md:relative md:top-auto md:col-start-2 md:row-start-1 md:justify-self-center motion-reduce:transform-none motion-reduce:transition-none"
                                        >
                                            <span className="h-2 w-2 rounded-full bg-[#0d4a85]/65 transition-colors duration-300 group-hover:bg-[#0d4a85] motion-reduce:transition-none" />
                                        </span>

                                        {/* Opposite year & step index */}
                                        <div
                                            className={`flex items-baseline justify-between gap-3 md:row-start-1 md:block ${isEven
                                                ? "md:col-start-1 md:text-right"
                                                : "md:col-start-3 md:text-left"
                                                }`}
                                        >
                                            {item.year && (
                                                <p
                                                    className={`break-words font-bold leading-none tabular-nums tracking-tight text-[#0d4a85] ${yearSizeClass}`}
                                                >
                                                    {item.year}
                                                </p>
                                            )}
                                        </div>

                                        {/* Milestone card + exact-span connector arm */}
                                        <div
                                            className={`relative mt-3 md:row-start-1 md:mt-0 ${isEven
                                                ? "md:col-start-3"
                                                : "md:col-start-1"
                                                }`}
                                        >
                                            <span
                                                aria-hidden="true"
                                                className={`pointer-events-none absolute top-1/2 z-0 hidden h-px -translate-y-1/2 bg-[#0d4a85]/25 transition-colors duration-300 group-hover:bg-[#0d4a85] md:block motion-reduce:transition-none ${isEven
                                                    ? "-left-[34px] w-[34px] lg:-left-[50px] lg:w-[50px]"
                                                    : "-right-[34px] w-[34px] lg:-right-[50px] lg:w-[50px]"
                                                    }`}
                                            />

                                            <article className="relative z-10 rounded-2xl border border-slate-200 bg-slate-50/75 p-5 text-left transition-all duration-300 group-hover:border-[#0d4a85]/45 group-hover:bg-white group-hover:shadow-lg group-hover:shadow-[#0d4a85]/[0.08] sm:p-6 lg:p-7 motion-reduce:transition-none">
                                                {item.title && (
                                                    <h3 className="text-lg font-semibold leading-snug tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-[#0d4a85] sm:text-xl motion-reduce:transition-none">
                                                        {item.title}
                                                    </h3>
                                                )}
                                                {item.text && (
                                                    <p className="mt-2.5 text-pretty text-sm leading-6 text-slate-600 sm:text-[15px] sm:leading-7">
                                                        {item.text}
                                                    </p>
                                                )}
                                            </article>
                                        </div>
                                    </li>
                                );
                            })}
                        </ol>
                    </div>
                ) : (
                    <div className="mx-auto mt-12 flex max-w-xl flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-14 text-center sm:py-16">
                        <span className="grid h-12 w-12 place-items-center rounded-2xl border border-[#0d4a85]/15 bg-white text-[#0d4a85]">
                            <CalendarDays
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        </span>
                        <h3 className="mt-4 text-base font-semibold text-slate-900">
                            No timeline milestones added yet
                        </h3>
                        <p className="mt-1.5 max-w-sm text-sm leading-6 text-slate-500">
                            Key club milestones will appear here once they are
                            published from the dashboard.
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}
