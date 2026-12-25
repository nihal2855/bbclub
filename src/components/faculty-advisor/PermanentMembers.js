import Image from "next/image";

// Get Initial
function getInitial(name = "") {
    const word = name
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

// Fetch permanent members via REST API and cache indefinitely until revalidated
async function getPermanentMembers() {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!projectId) {
        console.error("NEXT_PUBLIC_FIREBASE_PROJECT_ID is not set.");
        return [];
    }

    try {
        const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/permanentMembers/main`;
        const res = await fetch(url, {
            // Cache indefinitely until the permanent members revalidate route clears it
            cache: "force-cache",
            next: { tags: ["permanent-members"] },
        });

        if (res.status === 404) return [];
        if (!res.ok) {
            console.error("Failed to fetch permanent members:", res.status);
            return [];
        }

        const data = await res.json();
        const values = data?.fields?.members?.arrayValue?.values;
        if (!Array.isArray(values)) return [];

        return values.map((item) => {
            const f = item?.mapValue?.fields || {};
            return {
                id: getStringField(f, "id"),
                name: getStringField(f, "name"),
                designation: getStringField(f, "designation"),
                ec: getStringField(f, "ec"),
                profile: getStringField(f, "profile"),
                photo: getStringField(f, "photo"),
            };
        });
    } catch (err) {
        console.error("Failed to fetch permanent members:", err);
        return [];
    }
}

// Member Card
function MemberCard({ member }) {
    const safeProfile = isSafeHttpUrl(member.profile)
        ? member.profile.trim()
        : "";

    return (
        <article className="group relative isolate aspect-[4/5] overflow-hidden rounded-2xl bg-gradient-to-br from-[#0d4a85] to-[#08325c] text-white shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-[#0d4a85]/20">
            {member.photo ? (
                <Image
                    src={member.photo}
                    alt={member.name || "Permanent Member"}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none"
                />
            ) : (
                <span
                    aria-hidden="true"
                    className="absolute inset-0 flex select-none items-center justify-center text-6xl font-semibold text-white/25 sm:text-8xl"
                >
                    {getInitial(member.name) || "M"}
                </span>
            )}

            {/* Image Overlay */}
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#041a30]/90 via-[#041a30]/25 to-transparent"
            />

            {/* Profile Link */}
            {safeProfile && (
                <a
                    href={safeProfile}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} profile (opens in a new tab)`}
                    className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors duration-200 hover:bg-white hover:text-[#0d4a85] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d4a85] sm:right-3.5 sm:top-3.5 sm:h-10 sm:w-10"
                >
                    <span aria-hidden="true" className="text-base sm:text-xl">
                        ↗
                    </span>
                </a>
            )}

            {/* Member Information */}
            <div className="absolute inset-x-0 bottom-0 p-3 sm:p-5">
                <h3 className="break-words text-sm font-semibold leading-snug tracking-tight sm:text-base">
                    {member.name}
                </h3>

                {member.designation && (
                    <p className="mt-0.5 break-words text-xs font-medium leading-snug text-sky-200 sm:mt-1 sm:text-sm">
                        {member.designation}
                    </p>
                )}

                {member.ec && (
                    <p className="mt-0.5 break-words text-[11px] leading-snug text-white/70 sm:mt-0 sm:text-sm sm:leading-normal">
                        {member.ec}
                    </p>
                )}
            </div>
        </article>
    );
}

// Main Component
export default async function PermanentMembers({ headingAs = "h2" }) {
    const permanentMembers = await getPermanentMembers();
    const HeadingTag = headingAs === "h1" ? "h1" : "h2";

    return (
        <section
            id="permanent-members"
            aria-labelledby="permanent-members-title"
            className="scroll-mt-20 border-y border-slate-200/70 bg-[#f8fafc] py-16 sm:py-20"
        >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Heading */}
                <div className="mx-auto max-w-2xl text-center">
                    <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#0d4a85]">
                        Our Team
                    </p>

                    <HeadingTag
                        id="permanent-members-title"
                        className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
                    >
                        Permanent Members
                    </HeadingTag>

                    <p className="mt-3 text-pretty text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                        Former club members who continue to stand with the club and support
                        our students.
                    </p>
                </div>

                {/* Members Grid */}
                {permanentMembers.length === 0 ? (
                    <p className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-500">
                        Permanent members will be updated soon.
                    </p>
                ) : (
                    <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
                        {permanentMembers.map((member, index) => (
                            <li key={member.id || `${member.name}-${index}`}>
                                <MemberCard member={member} />
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}
