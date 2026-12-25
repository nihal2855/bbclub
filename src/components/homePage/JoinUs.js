import Image from "next/image";
import Link from "next/link";
import { ArrowUp, Briefcase, Flag, Lightbulb, Users } from "lucide-react";

const JOIN_LINK = "/membership"; // তোমার membership page বা form এর লিংক
const PHOTO = ""; // background ছবি, যেমন "/join.jpg" (public ফোল্ডারে রাখো)

const benefits = [
    { Icon: Flag, title: "Leadership", text: "Take initiative, work in teams and lead with confidence." },
    { Icon: Lightbulb, title: "Entrepreneurship", text: "Turn bright ideas into real ventures." },
    { Icon: Briefcase, title: "Career Readiness", text: "Build the skills a competitive job market asks for." },
    { Icon: Users, title: "Networking", text: "Connect with alumni, peers and industry professionals." },
];

export default function JoinUs() {
    return (
        <section
            id="join"
            aria-labelledby="join-heading"
            className="relative isolate overflow-hidden bg-[#072b4f] py-20 text-white lg:py-28"
        >
            {PHOTO && (
                <>
                    <Image src={PHOTO} alt="" fill sizes="100vw" className="-z-20 object-cover" />
                    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#072b4f]/85" />
                </>
            )}

            {/* সাজানোর জন্য বড় দুইটা বৃত্ত */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full border-[48px] border-white/[0.06]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-40 -left-24 -z-10 h-80 w-80 rounded-full bg-[#0d4a85]/45"
            />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-300 backdrop-blur-sm">
                        <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-sky-300"
                        />
                        Be Part of Us
                    </span>

                    <h2
                        id="join-heading"
                        className="mt-4 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-5xl"
                    >
                        Join <span className="text-sky-300">BBC</span> Today
                    </h2>

                    <p className="mx-auto mt-4 max-w-xl text-pretty text-sm leading-6 text-white/75 sm:text-base sm:leading-7">
                        Become a member of BUFT Business Club and turn classroom theory into real business experience.
                    </p>

                    <Link
                        href={JOIN_LINK}
                        className="mt-9 group relative isolate inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full border-2 border-white bg-white py-1 pl-5 pr-1.5 text-base font-semibold text-[#0d4a85] transition-colors duration-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#072b4f] before:absolute before:-inset-[2px] before:-z-10 before:-translate-x-full before:bg-[#0d4a85] before:transition-transform before:duration-500 hover:before:translate-x-0 motion-reduce:before:transition-none"
                    >
                        Become a Member
                        <ArrowUp
                            className="h-8 w-8 rotate-45 rounded-full bg-[#0d4a85] p-1.5 text-white transition-all duration-300 group-hover:rotate-90 group-hover:bg-white group-hover:text-[#0d4a85] motion-reduce:transform-none motion-reduce:transition-none"
                            aria-hidden="true"
                        />
                    </Link>
                </div>

                <ul className="mt-14 grid grid-cols-1 border-t border-white/15 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
                    {benefits.map(({ Icon, title, text }, idx) => (
                        <li
                            key={title}
                            className={`group relative px-6 py-8 text-left transition-colors duration-200 hover:bg-white/[0.03] lg:border-b-0 lg:px-7 lg:py-9 ${idx < 3 ? "border-b border-white/15" : ""
                                } ${idx < 2 ? "sm:border-b sm:border-white/15" : "sm:border-b-0"
                                } ${idx % 2 === 0 ? "sm:border-r sm:border-white/15" : ""
                                } ${idx < 3 ? "lg:border-r lg:border-white/15" : "lg:border-r-0"
                                }`}
                        >
                            <span
                                aria-hidden="true"
                                className="absolute inset-x-0 -top-px h-[2px] origin-left scale-x-0 bg-sky-300 transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transform-none motion-reduce:transition-none"
                            />
                            <div className="flex items-center justify-between">
                                <Icon
                                    className="h-6 w-6 text-sky-300 transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />
                                <span
                                    aria-hidden="true"
                                    className="font-mono text-xs tabular-nums text-white/30 transition-colors duration-300 group-hover:text-sky-300/70"
                                >
                                    {String(idx + 1).padStart(2, "0")}
                                </span>
                            </div>
                            <h3 className="mt-5 text-base font-semibold tracking-tight text-white">
                                {title}
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-white/65">
                                {text}
                            </p>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
