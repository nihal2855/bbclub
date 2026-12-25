// import Image from "next/image";
// import Link from "next/link";
// import { ArrowUpRight, ChevronRight, Mail } from "lucide-react";
// import { getCommittees } from "@/lib/getCommittees";

// export const metadata = {
//     title: "Executive Committee | BUFT Business Club",
//     description:
//         "The students who lead BUFT Business Club, plan our events and serve our members.",
// };

// // Cache indefinitely until cleared on demand by /api/revalidate-committee
// export const revalidate = false;

// const initials = (name) =>
//     (name || "M")
//         .split(" ")
//         .filter(Boolean)
//         .slice(0, 2)
//         .map((w) => w[0])
//         .join("")
//         .toUpperCase();

// const cardClass =
//     "group overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-[#0d4a85] hover:shadow-lg hover:shadow-[#0d4a85]/10 motion-reduce:transform-none motion-reduce:transition-none";

// function Social({ linkedin, email }) {
//     if (!linkedin && !email) return null;
//     const base =
//         "grid h-9 w-9 place-items-center rounded-full bg-[#0d4a85]/[0.07] text-[#0d4a85] transition-colors duration-200 hover:bg-[#0d4a85] hover:text-white";
//     return (
//         <div className="flex gap-2">
//             {linkedin && (
//                 <a
//                     href={linkedin}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     aria-label="LinkedIn"
//                     className={base}
//                 >
//                     <svg
//                         viewBox="0 0 24 24"
//                         fill="currentColor"
//                         className="h-4 w-4"
//                         aria-hidden="true"
//                     >
//                         <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.6h.06c.53-1 1.82-2.05 3.75-2.05 4 0 4.75 2.6 4.75 6V21h-4v-4.9c0-1.2 0-2.7-1.7-2.7s-1.95 1.3-1.95 2.6V21h-4V9.75Z" />
//                     </svg>
//                 </a>
//             )}
//             {email && (
//                 <a href={`mailto:${email}`} aria-label="Email" className={base}>
//                     <Mail className="h-4 w-4" aria-hidden="true" />
//                 </a>
//             )}
//         </div>
//     );
// }

// function Photo({
//     person,
//     textSize = "text-5xl",
//     sizes = "(min-width: 1024px) 25vw, 50vw",
// }) {
//     return (
//         <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-[#0d4a85] to-[#072b4f]">
//             {person.image ? (
//                 <Image
//                     src={person.image}
//                     alt={person.name || "Committee member"}
//                     fill
//                     sizes={sizes}
//                     className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transform-none"
//                 />
//             ) : (
//                 <span
//                     aria-hidden="true"
//                     className={`absolute inset-0 grid place-items-center font-semibold text-white/30 ${textSize}`}
//                 >
//                     {initials(person.name)}
//                 </span>
//             )}
//         </div>
//     );
// }

// // Large card for Executive Board and Executive Members
// function MemberCard({ person }) {
//     return (
//         <article className={cardClass}>
//             <Photo person={person} sizes="(min-width: 1024px) 25vw, 50vw" />
//             <div className="flex items-end justify-between gap-2 p-3 sm:gap-3 sm:p-5">
//                 <div className="min-w-0">
//                     <h4 className="text-sm font-semibold text-slate-900 sm:text-base">
//                         {person.name}
//                     </h4>
//                     <p className="mt-1 text-xs text-[#0d4a85] sm:text-sm">
//                         {person.role}
//                     </p>
//                 </div>
//                 <Social linkedin={person.linkedin} email={person.email} />
//             </div>
//         </article>
//     );
// }

// // Compact card for Sub-Executive panel
// function CompactCard({ person }) {
//     return (
//         <article className={cardClass}>
//             <Photo
//                 person={person}
//                 textSize="text-4xl"
//                 sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
//             />
//             <div className="p-4">
//                 <h4 className="text-sm font-semibold text-slate-900">{person.name}</h4>
//                 <p className="mt-1 text-xs leading-5 text-[#0d4a85]">{person.role}</p>
//                 {(person.linkedin || person.email) && (
//                     <div className="mt-3">
//                         <Social linkedin={person.linkedin} email={person.email} />
//                     </div>
//                 )}
//             </div>
//         </article>
//     );
// }

// function Group({ title, highlight, text, people, Card, widthClass }) {
//     if (!people?.length) return null;

//     return (
//         <div>
//             <div className="flex items-center gap-4">
//                 <h3 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
//                     {title} <span className="text-[#0d4a85]">{highlight}</span>
//                 </h3>
//                 <span aria-hidden="true" className="h-px flex-1 bg-slate-200" />
//                 <span className="rounded-full bg-[#0d4a85]/10 px-3 py-1 text-xs font-semibold text-[#0d4a85]">
//                     {people.length}
//                 </span>
//             </div>
//             <p className="mt-2 text-sm text-slate-600">{text}</p>

//             {/* Center cards nicely when the final row has fewer items */}
//             <ul className="mt-6 flex flex-wrap justify-center gap-3 sm:gap-5">
//                 {people.map((person, index) => (
//                     <li
//                         key={person.id || `${person.role}-${index}`}
//                         className={`w-[calc(50%-0.375rem)] sm:w-[calc(50%-0.625rem)] ${widthClass}`}
//                     >
//                         <Card person={person} />
//                     </li>
//                 ))}
//             </ul>
//         </div>
//     );
// }

// export default async function ExecutiveBoard() {
//     const committees = await getCommittees();

//     return (
//         <main className="bg-white">
//             {/* Banner */}
//             <section className="bg-gradient-to-b from-[#0d4a85] to-[#072b4f] py-14 text-white sm:py-20">
//                 <div className="container mx-auto px-4 sm:px-6 lg:px-8">
//                     <nav aria-label="Breadcrumb">
//                         <ol className="flex items-center gap-1.5 text-sm text-white/70">
//                             <li>
//                                 <Link href="/" className="transition-colors hover:text-white">
//                                     Home
//                                 </Link>
//                             </li>
//                             <li aria-hidden="true">
//                                 <ChevronRight className="h-4 w-4" />
//                             </li>
//                             <li aria-current="page" className="text-white">
//                                 Executive Committee
//                             </li>
//                         </ol>
//                     </nav>

//                     <div className="mt-6 grid items-end gap-6 lg:grid-cols-2">
//                         <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
//                             Executive <span className="text-sky-300">Committee</span>
//                         </h1>
//                         <div className="lg:border-l lg:border-white/20 lg:pl-8">
//                             <p className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em]">
//                                 <span
//                                     aria-hidden="true"
//                                     className="h-1.5 w-1.5 rounded-full bg-sky-300"
//                                 />
//                                 Our Leaders
//                             </p>
//                             <p className="mt-4 max-w-lg text-white/80">
//                                 The students who lead BUFT Business Club, plan our events and
//                                 work every day to serve our members.
//                             </p>
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             {/* Committee tabs (daisyUI radio tabs) */}
//             <section className="bg-[#f9fbfc] py-16 sm:py-20 lg:py-24">
//                 <div className="container mx-auto px-4 sm:px-6 lg:px-8">
//                     {committees.length > 0 ? (
//                         <div
//                             role="radiogroup"
//                             aria-label="Select committee year"
//                             className="tabs tabs-lift [--tab-bg:white] [--tab-border-color:#e2e8f0]"
//                         >
//                             {committees.map((committee, index) => (
//                                 <CommitteeTab
//                                     key={committee.id || committee.year}
//                                     committee={committee}
//                                     isFirst={index === 0}
//                                 />
//                             ))}
//                         </div>
//                     ) : (
//                         <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center text-sm text-slate-500">
//                             No executive committee published yet.
//                         </div>
//                     )}
//                 </div>
//             </section>

//             {/* CTA */}
//             <section className="bg-gradient-to-b from-[#0d4a85] to-[#072b4f] py-16 text-white lg:py-20">
//                 <div className="container mx-auto flex flex-col items-start justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
//                     <div>
//                         <h2 className="text-3xl font-bold tracking-tight">
//                             Want to work with this team?
//                         </h2>
//                         <p className="mt-2 text-white/75">
//                             Become a member and be part of the next committee.
//                         </p>
//                     </div>
//                     <Link
//                         href="/membership"
//                         className="inline-flex h-12 shrink-0 items-center gap-4 rounded-full bg-white pl-6 pr-1.5 font-semibold text-[#0d4a85] transition-colors duration-200 hover:bg-sky-100"
//                     >
//                         Become a Member
//                         <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0d4a85] text-white">
//                             <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
//                         </span>
//                     </Link>
//                 </div>
//             </section>
//         </main>
//     );
// }

// // Single committee tab (radio) and its content
// function CommitteeTab({ committee, isFirst }) {
//     const cleanYear = String(committee.year || "").trim();
//     const label = cleanYear.toUpperCase().startsWith("EC-")
//         ? cleanYear
//         : `EC-${cleanYear}`;
//     const hasMembers =
//         committee.board?.length > 0 ||
//         committee.executive?.length > 0 ||
//         committee.sub?.length > 0;

//     return (
//         <>
//             <input
//                 type="radio"
//                 name="committee_tabs"
//                 className="tab h-12 px-6 text-base font-semibold text-slate-500 checked:text-[#0d4a85]"
//                 aria-label={label}
//                 defaultChecked={isFirst}
//             />
//             <div className="tab-content space-y-14 rounded-b-2xl border-slate-200 bg-white p-5 shadow-sm sm:p-8 lg:p-10">
//                 {hasMembers ? (
//                     <>
//                         <Group
//                             title="Executive Board"
//                             highlight="Members"
//                             text="The president, vice president, general secretary and treasurer who lead the club."
//                             people={committee.board}
//                             Card={MemberCard}
//                             widthClass="lg:w-[calc(25%-0.9375rem)]"
//                         />
//                         <Group
//                             title="Executive"
//                             highlight="Members"
//                             text="The directors and executive members who run our departments and activities."
//                             people={committee.executive}
//                             Card={MemberCard}
//                             widthClass="lg:w-[calc(25%-0.9375rem)]"
//                         />
//                         <Group
//                             title="Sub -"
//                             highlight="Executive"
//                             text="Dedicated members supporting the executive members in every activity."
//                             people={committee.sub}
//                             Card={CompactCard}
//                             widthClass="md:w-[calc(33.333%-0.8333rem)] lg:w-[calc(20%-1rem)]"
//                         />
//                     </>
//                 ) : (
//                     <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500">
//                         No members added to {label} yet.
//                     </div>
//                 )}
//             </div>
//         </>
//     );
// }



import { getCommittees } from "@/lib/getCommittees";
import ExecutiveCommitteeClient from "./ExecutiveCommitteeClient";

export const metadata = {
    title: "Executive Committee | BUFT Business Club",
    description:
        "The students who lead BUFT Business Club, plan our events and serve our members.",
};

// Cache indefinitely until cleared on demand by /api/revalidate-committee
export const revalidate = false;

function serializeMember(person, fallbackId) {
    return {
        id: String(person?.id || fallbackId),
        name: String(person?.name || ""),
        role: String(person?.role || ""),
        image: String(person?.image || ""),
        linkedin: String(person?.linkedin || ""),
        email: String(person?.email || ""),
    };
}

export default async function ExecutiveBoard() {
    const rawCommittees = await getCommittees();
    const committees = Array.isArray(rawCommittees)
        ? rawCommittees.map((committee, cIdx) => ({
            id: String(committee?.id || committee?.year || `panel-${cIdx}`),
            year: String(committee?.year || ""),
            board: Array.isArray(committee?.board)
                ? committee.board.map((p, i) =>
                    serializeMember(p, `board-${cIdx}-${i}`)
                )
                : [],
            executive: Array.isArray(committee?.executive)
                ? committee.executive.map((p, i) =>
                    serializeMember(p, `exec-${cIdx}-${i}`)
                )
                : [],
            sub: Array.isArray(committee?.sub)
                ? committee.sub.map((p, i) =>
                    serializeMember(p, `sub-${cIdx}-${i}`)
                )
                : [],
        }))
        : [];

    return <ExecutiveCommitteeClient committees={committees} />;
}
