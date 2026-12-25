function Bone({ className = "", tone = "slate" }) {
    const bg =
        tone === "brand"
            ? "bg-[#0d4a85]/10"
            : tone === "soft"
                ? "bg-slate-100"
                : "bg-slate-200/80";

    return (
        <div
            aria-hidden="true"
            className={`animate-pulse ${bg} motion-reduce:animate-none ${className}`}
        />
    );
}

const executiveMentors = [0, 1];
const permanentMembers = [0, 1, 2, 3];
const joinMeta = ["w-28", "w-24"];
const joinBenefits = [0, 1, 2, 3];

function ExecutiveMentorCardSkeleton() {
    return (
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:flex-row">
            <Bone
                tone="soft"
                className="aspect-[4/5] w-full shrink-0 bg-gradient-to-br from-[#0d4a85]/[0.08] via-slate-100 to-[#0d4a85]/[0.04] sm:aspect-auto sm:min-h-[260px] sm:w-48 md:w-52"
            />
            <div className="flex flex-1 flex-col p-5 sm:p-6">
                <Bone tone="brand" className="h-5 w-32 rounded-md" />
                <Bone className="mt-3 h-6 w-4/5 rounded-md" />
                <Bone tone="brand" className="mt-2 h-3.5 w-2/3 rounded" />

                <div className="mt-4 space-y-2">
                    <Bone className="h-3.5 w-full rounded" />
                    <Bone className="h-3.5 w-11/12 rounded" />
                    <Bone className="h-3.5 w-3/4 rounded" />
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
                    <Bone className="h-3 w-14 rounded" />
                    <div className="flex items-center gap-1.5">
                        <Bone
                            tone="soft"
                            className="h-9 w-9 rounded-full"
                        />
                        <Bone
                            tone="soft"
                            className="h-9 w-9 rounded-full"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

function PermanentMemberCardSkeleton() {
    return (
        <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <Bone
                tone="soft"
                className="aspect-[4/5] w-full bg-gradient-to-br from-[#0d4a85]/[0.08] via-slate-100 to-[#0d4a85]/[0.04]"
            />
            <div className="flex flex-1 flex-col p-4 sm:p-5">
                <Bone tone="brand" className="h-5 w-24 rounded-md" />
                <Bone className="mt-2.5 h-5 w-4/5 rounded-md" />
                <Bone className="mt-2 h-3.5 w-2/3 rounded" />

                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3.5">
                    <Bone className="h-3 w-12 rounded" />
                    <div className="flex items-center gap-1.5">
                        <Bone
                            tone="soft"
                            className="h-8 w-8 rounded-full"
                        />
                        <Bone
                            tone="soft"
                            className="h-8 w-8 rounded-full"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function FacultyAdvisorLoading() {
    return (
        <main
            role="status"
            aria-busy="true"
            aria-label="Loading Faculty Advisors page"
            className="bg-white text-slate-900"
        >
            <span className="sr-only">Loading Faculty Advisors page...</span>

            {/* 1. Hero Section Skeleton (matches 44px grid background) */}
            <section className="relative overflow-hidden border-b border-slate-200 bg-white py-14 sm:py-16 lg:py-20">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(13,74,133,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(13,74,133,0.055)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_80%_90%_at_50%_0%,#000_45%,transparent_100%)]"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_65%_100%_at_50%_0%,rgba(13,74,133,0.09),transparent_75%)]"
                />

                <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Breadcrumb */}
                    <div className="flex items-center gap-2">
                        <Bone className="h-3.5 w-11 rounded" />
                        <Bone className="h-3.5 w-2 rounded" tone="soft" />
                        <Bone className="h-3.5 w-24 rounded" tone="brand" />
                    </div>

                    <div className="mt-8 grid grid-cols-1 gap-8 sm:mt-10 lg:grid-cols-12 lg:items-end lg:gap-12">
                        {/* Left Title Block */}
                        <div className="lg:col-span-7">
                            <Bone
                                tone="brand"
                                className="h-6 w-32 rounded-full"
                            />
                            <div className="mt-5 space-y-2.5">
                                <Bone className="h-10 w-4/5 rounded-xl sm:h-12 sm:w-96 lg:h-14" />
                            </div>
                        </div>

                        {/* Right Description & Anchor Buttons */}
                        <div className="border-l-2 border-[#0d4a85]/15 pl-5 lg:col-span-5">
                            <div className="space-y-2.5">
                                <Bone className="h-4 w-full rounded-md" />
                                <Bone className="h-4 w-11/12 rounded-md" />
                                <Bone className="h-4 w-2/3 rounded-md" />
                            </div>

                            <div className="mt-5 flex flex-wrap items-center gap-2.5">
                                <Bone
                                    tone="brand"
                                    className="h-9 w-36 rounded-full"
                                />
                                <Bone className="h-9 w-40 rounded-full" />
                            </div>
                        </div>
                    </div>
                </div>

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[#0d4a85]/35 via-[#0d4a85]/10 to-transparent"
                />
            </section>

            {/* 2. Executive Mentor Skeleton (2-column layout) */}
            <section className="bg-[#f9fbfc] py-16 sm:py-20 lg:py-24">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="border-b border-slate-200 pb-6">
                        <Bone tone="brand" className="h-6 w-36 rounded-full" />
                        <Bone className="mt-4 h-8 w-64 max-w-full rounded-xl sm:h-9" />
                        <Bone className="mt-3 h-4 w-full max-w-lg rounded-md" />
                    </div>

                    <div className="mt-10 grid gap-6 lg:grid-cols-2">
                        {executiveMentors.map((item) => (
                            <ExecutiveMentorCardSkeleton key={item} />
                        ))}
                    </div>
                </div>
            </section>

            {/* 3. Permanent Members Skeleton (4-column layout) */}
            <section className="border-t border-slate-200 bg-white py-16 sm:py-20 lg:py-24">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="border-b border-slate-200 pb-6">
                        <Bone tone="brand" className="h-6 w-40 rounded-full" />
                        <Bone className="mt-4 h-8 w-60 max-w-full rounded-xl sm:h-9" />
                        <Bone className="mt-3 h-4 w-full max-w-lg rounded-md" />
                    </div>

                    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {permanentMembers.map((item) => (
                            <PermanentMemberCardSkeleton key={item} />
                        ))}
                    </div>
                </div>
            </section>

            {/* 4. JoinUs Skeleton (matches redesigned day-mode split card) */}
            <section className="relative overflow-hidden border-t border-slate-200 bg-slate-50 py-16 sm:py-20 lg:py-24">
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
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                        <div
                            aria-hidden="true"
                            className="h-1.5 bg-[#0d4a85]/20"
                        />

                        <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-12 lg:p-12 xl:gap-16 xl:p-14">
                            {/* Left Column */}
                            <div className="lg:col-span-5">
                                <Bone
                                    tone="brand"
                                    className="h-6 w-32 rounded-full"
                                />
                                <Bone className="mt-5 h-10 w-3/4 max-w-xs rounded-xl sm:h-11" />
                                <div className="mt-4 space-y-2.5">
                                    <Bone className="h-4 w-full max-w-md rounded-md" />
                                    <Bone className="h-4 w-4/5 max-w-sm rounded-md" />
                                </div>

                                <Bone
                                    tone="brand"
                                    className="mt-8 h-10 w-44 rounded-full"
                                />

                                <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-slate-200 pt-6">
                                    {joinMeta.map((width, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-center gap-2"
                                        >
                                            <Bone
                                                tone="brand"
                                                className="h-7 w-7 shrink-0 rounded-lg"
                                            />
                                            <Bone
                                                className={`h-3.5 rounded ${width}`}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Right Column: 2x2 Benefit Cards */}
                            <div className="lg:col-span-7">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    {joinBenefits.map((item) => (
                                        <div
                                            key={item}
                                            className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/75 p-5 sm:p-6"
                                        >
                                            <div className="flex items-start justify-between gap-4">
                                                <Bone
                                                    tone="brand"
                                                    className="h-11 w-11 shrink-0 rounded-xl"
                                                />
                                                <Bone
                                                    tone="soft"
                                                    className="h-4 w-6 rounded"
                                                />
                                            </div>
                                            <Bone className="mt-5 h-5 w-2/3 rounded-md" />
                                            <div className="mt-2.5 space-y-2">
                                                <Bone className="h-3.5 w-full rounded" />
                                                <Bone className="h-3.5 w-5/6 rounded" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
