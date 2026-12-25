import Image from "next/image";
import { UsersRound } from "lucide-react";

const PHOTO = "/bbc-about.jpg";

const storyChapters = [
    {
        id: "01",
        label: "Dynamic Platform",
        text: "Recognizing the importance of practical knowledge alongside academic education, BUFT Business Club provides a dynamic platform for students to explore business concepts, exchange ideas, develop professional competencies, and engage with the broader business community.",
    },
    {
        id: "02",
        label: "Experiential Learning",
        text: "Through business competitions, seminars, workshops, industrial visits, networking sessions, and strategic collaborations, the club facilitates experiential learning and encourages students to translate knowledge into meaningful initiatives. It also seeks to strengthen connections between academia and industry by creating opportunities for professional engagement, knowledge sharing, and collaboration.",
    },
    {
        id: "03",
        label: "Our Culture",
        text: "By fostering a culture of innovation, integrity, collaboration, and continuous development, BUFT Business Club aims to contribute to the development of capable, responsible, and forward-thinking future business professionals.",
    },
];

export default function AboutStory() {
    return (
        <section
            aria-labelledby="about-story-heading"
            className="bg-white py-16 sm:py-20 lg:py-24"
        >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                {/* Top row: headline + opening story + clean unobstructed photo */}
                <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
                    <div className="lg:col-span-5">
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#0d4a85]/15 bg-[#0d4a85]/[0.05] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0d4a85]">
                            <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-[#0d4a85]"
                            />
                            Who We Are
                        </span>

                        <h2
                            id="about-story-heading"
                            className="mt-5 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-4xl"
                        >
                            A student-led platform for{" "}
                            <span className="text-[#0d4a85]">
                                future business leaders
                            </span>
                        </h2>

                        <p className="mt-5 text-pretty text-base leading-8 text-slate-600 sm:text-[17px]">
                            BUFT Business Club (BBC) is a student-led professional
                            development organization at BGMEA University of Fashion
                            &amp; Technology (BUFT), established on 20 April 2015.
                            The club is dedicated to fostering business acumen,
                            developing leadership capabilities, and cultivating an
                            entrepreneurial mindset among students.
                        </p>

                        <div
                            aria-hidden="true"
                            className="mt-7 h-1 w-14 rounded-full bg-gradient-to-r from-[#0d4a85] to-sky-400"
                        />
                    </div>

                    <div className="lg:col-span-7">
                        <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-lg shadow-slate-200/60">
                            {PHOTO ? (
                                <Image
                                    src={PHOTO}
                                    alt="BUFT Business Club members"
                                    fill
                                    sizes="(min-width: 1024px) 58vw, 100vw"
                                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02] motion-reduce:transform-none"
                                />
                            ) : (
                                <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center text-slate-400">
                                    <UsersRound
                                        className="h-10 w-10 text-[#0d4a85]/40"
                                        aria-hidden="true"
                                    />
                                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                                        BUFT Business Club
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Bottom row: 3 airy editorial columns for the remaining official story */}
                <div className="mt-14 grid divide-y divide-slate-200 border-t border-slate-200 pt-10 lg:mt-16 lg:grid-cols-3 lg:divide-x lg:divide-y-0 lg:pt-12">
                    {storyChapters.map(({ id, label, text }) => (
                        <div
                            key={id}
                            className="group py-7 first:pt-0 last:pb-0 lg:px-8 lg:py-0 lg:first:pl-0 lg:last:pr-0"
                        >
                            <div className="flex items-center gap-2.5">
                                <span
                                    aria-hidden="true"
                                    className="font-mono text-xs font-semibold tabular-nums text-[#0d4a85]"
                                >
                                    {id}
                                </span>
                                <span
                                    aria-hidden="true"
                                    className="h-px w-5 bg-[#0d4a85]/30 transition-all duration-300 group-hover:w-8 group-hover:bg-[#0d4a85] motion-reduce:transition-none"
                                />
                                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-900">
                                    {label}
                                </h3>
                            </div>

                            <p className="mt-4 text-pretty text-[15px] leading-7 text-slate-600">
                                {text}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
