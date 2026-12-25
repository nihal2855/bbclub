import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

// Get Initial
function getInitial(name = "") {
    const word = String(name || "")
        .trim()
        .split(/\s+/)
        .find(
            (w) => w && !/^(dr|mr|ms|mrs|miss|prof|professor|engr)\.?$/i.test(w)
        );

    return word ? word[0].toUpperCase() : "";
}

// Validate http/https profile link
function isSafeHttpUrl(url = "") {
    return /^https?:\/\//i.test(String(url).trim());
}

// Extract string field from Firestore REST API response
function getStringField(fields, key) {
    const value = fields?.[key];
    return typeof value?.stringValue === "string" ? value.stringValue : "";
}

// Fetch advisors via REST API and cache indefinitely until revalidated
async function getFacultyAdvisors() {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!projectId) {
        console.error("NEXT_PUBLIC_FIREBASE_PROJECT_ID is not set.");
        return [];
    }

    try {
        const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/facultyAdvisors/main`;
        const res = await fetch(url, {
            // Cache indefinitely until the advisors revalidate route clears it
            cache: "force-cache",
            next: { tags: ["faculty-advisors"] },
        });

        if (res.status === 404) return [];
        if (!res.ok) {
            console.error("Failed to fetch faculty advisors:", res.status);
            return [];
        }

        const data = await res.json();
        const values = data?.fields?.advisors?.arrayValue?.values;
        if (!Array.isArray(values)) return [];

        return values.map((item) => {
            const f = item?.mapValue?.fields || {};
            return {
                id: getStringField(f, "id"),
                name: getStringField(f, "name"),
                role: getStringField(f, "role"),
                designation: getStringField(f, "designation"),
                department: getStringField(f, "department"),
                bio: getStringField(f, "bio"),
                profile: getStringField(f, "profile"),
                photo: getStringField(f, "photo"),
            };
        });
    } catch (err) {
        console.error("Failed to fetch faculty advisors:", err);
        return [];
    }
}

// Mentor Card
function MentorCard({ advisor }) {
    const safeProfile = isSafeHttpUrl(advisor.profile)
        ? advisor.profile.trim()
        : "";

    return (
        <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-center transition-colors duration-300 hover:border-[#0d4a85]">
            {/* Full-width top brand band */}
            <div
                aria-hidden="true"
                className="relative h-20 w-full shrink-0 overflow-hidden bg-gradient-to-br from-[#0d4a85] to-[#072b4f] sm:h-32"
            >
                <div className="pointer-events-none absolute -right-8 -top-10 h-24 w-24 rounded-full border border-white/10 sm:h-32 sm:w-32" />
                <div className="pointer-events-none absolute -left-10 -bottom-12 h-28 w-28 rounded-full border border-white/10 sm:h-36 sm:w-36" />
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col items-center px-3 pb-4 sm:px-8 sm:pb-8">
                {/* Overlapping circular portrait */}
                <div className="relative z-10 -mt-12 h-24 w-24 shrink-0 overflow-hidden rounded-full border-[3px] border-white bg-gradient-to-br from-[#0d4a85] to-[#072b4f] ring-1 ring-slate-200 sm:-mt-[88px] sm:h-44 sm:w-44 sm:border-4">
                    {advisor.photo ? (
                        <Image
                            src={advisor.photo}
                            alt={advisor.name || "Advisor"}
                            fill
                            sizes="(min-width: 640px) 176px, 96px"
                            className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none"
                        />
                    ) : (
                        <span
                            aria-hidden="true"
                            className="flex h-full w-full select-none items-center justify-center text-3xl font-semibold text-white/90 sm:text-6xl"
                        >
                            {getInitial(advisor.name) || "M"}
                        </span>
                    )}
                </div>

                {advisor.role && (
                    <span className="mt-3 inline-block max-w-full break-words rounded-full border border-[#0d4a85]/15 bg-[#0d4a85]/[0.06] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0d4a85] sm:mt-5 sm:px-3.5 sm:py-1 sm:text-[11px] sm:tracking-[0.14em]">
                        {advisor.role}
                    </span>
                )}

                <h3 className="mt-2.5 w-full break-words text-sm font-bold leading-snug tracking-tight text-slate-900 sm:mt-3.5 sm:text-2xl">
                    {advisor.name}
                </h3>

                {advisor.designation && (
                    <p className="mt-1 w-full break-words text-xs font-semibold leading-snug text-[#0d4a85] sm:text-[15px]">
                        {advisor.designation}
                    </p>
                )}

                {advisor.department && (
                    <p className="mt-0.5 w-full break-words text-[11px] leading-snug text-slate-500 sm:text-sm">
                        {advisor.department}
                    </p>
                )}

                {advisor.bio && (
                    <>
                        <span
                            aria-hidden="true"
                            className="my-3 block h-px w-8 bg-[#0d4a85]/25 sm:my-5 sm:w-12"
                        />
                        <p className="mx-auto max-w-sm break-words text-xs leading-5 text-slate-600 sm:text-sm sm:leading-7">
                            {advisor.bio}
                        </p>
                    </>
                )}

                {safeProfile && (
                    <div className="mt-auto w-full pt-4 sm:pt-7">
                        <div className="border-t border-slate-100 pt-3 sm:pt-5">
                            <a
                                href={safeProfile}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group/btn inline-flex h-8 items-center justify-center gap-1 whitespace-nowrap rounded-full bg-[#0d4a85] px-3.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#093866] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85] focus-visible:ring-offset-2 sm:h-10 sm:gap-2 sm:px-6 sm:text-sm"
                            >
                                <span>View Profile</span>
                                <ArrowUpRight
                                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 sm:h-4 sm:w-4 motion-reduce:transform-none"
                                    aria-hidden="true"
                                />
                                <span className="sr-only">
                                    {" "}of {advisor.name} (opens in a new tab)
                                </span>
                            </a>
                        </div>
                    </div>
                )}
            </div>
        </article>
    );
}

// Main Component
export default async function ExecutiveMentor() {
    const executiveMentors = await getFacultyAdvisors();
    const count = executiveMentors.length;

    const listWrapClass =
        count === 1
            ? "max-w-md"
            : count === 2 || count === 4
                ? "max-w-4xl"
                : "max-w-6xl";

    const itemWidthClass =
        count === 1
            ? "w-full"
            : count === 2 || count === 4
                ? "w-[calc(50%-0.375rem)] sm:w-[calc(50%-0.75rem)]"
                : "w-[calc(50%-0.375rem)] sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]";

    return (
        <section
            id="executive-mentor"
            aria-labelledby="executive-mentor-title"
            className="scroll-mt-20 bg-white py-16 sm:py-20 lg:py-24"
        >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Heading */}
                <div className="mx-auto max-w-2xl text-center">
                    <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#0d4a85]">
                        Leadership
                    </p>
                    <h2
                        id="executive-mentor-title"
                        className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
                    >
                        Executive Mentor
                    </h2>
                </div>

                {/* Mentor Cards */}
                {count === 0 ? (
                    <p className="mx-auto mt-10 max-w-2xl rounded-2xl border border-dashed border-slate-300 bg-[#f9fbfc] px-6 py-12 text-center text-sm text-slate-500">
                        Faculty advisors will be updated soon.
                    </p>
                ) : (
                    <ul
                        className={`mx-auto mt-12 flex flex-wrap justify-center gap-3 sm:gap-6 ${listWrapClass}`}
                    >
                        {executiveMentors.map((advisor, index) => (
                            <li
                                key={advisor.id || `${advisor.name}-${index}`}
                                className={itemWidthClass}
                            >
                                <MentorCard advisor={advisor} />
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}
