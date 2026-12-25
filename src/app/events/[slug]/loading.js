function Bone({ className = "", tone = "slate" }) {
    const bg =
        tone === "brand"
            ? "bg-[#0d4a85]/10"
            : tone === "soft"
                ? "bg-slate-100"
                : tone === "light"
                    ? "bg-white/20"
                    : tone === "lightSoft"
                        ? "bg-white/10"
                        : "bg-slate-200/80";

    return (
        <div
            aria-hidden="true"
            className={`animate-pulse ${bg} motion-reduce:animate-none ${className}`}
        />
    );
}

const metaChips = ["w-28", "w-24", "w-36"];
const bulletLines = ["w-11/12", "w-4/5", "w-5/6"];
const sponsorSlots = [0, 1, 2, 3];
const detailRows = ["w-28", "w-24", "w-36", "w-20"];

export default function EventDetailsLoading() {
    return (
        <main
            role="status"
            aria-busy="true"
            aria-label="Loading event details"
            className="bg-[#f9fbfc] text-slate-900"
        >
            <span className="sr-only">Loading event details...</span>

            {/* 1. Hero Section Skeleton (#0d4a85 -> #072b4f gradient) */}
            <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#0d4a85] to-[#072b4f] py-12 text-white sm:py-16 lg:py-20">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-28 -top-28 -z-10 h-80 w-80 rounded-full border-[40px] border-white/[0.06]"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-32 -left-20 -z-10 h-72 w-72 rounded-full bg-white/[0.04]"
                />

                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Breadcrumb */}
                    <div className="flex flex-wrap items-center gap-2">
                        <Bone tone="lightSoft" className="h-3.5 w-11 rounded" />
                        <Bone tone="lightSoft" className="h-3.5 w-2 rounded" />
                        <Bone tone="lightSoft" className="h-3.5 w-12 rounded" />
                        <Bone tone="lightSoft" className="h-3.5 w-2 rounded" />
                        <Bone tone="light" className="h-3.5 w-32 rounded" />
                    </div>

                    {/* Category & status badges */}
                    <div className="mt-7 flex flex-wrap items-center gap-2.5">
                        <Bone tone="light" className="h-6 w-28 rounded-full" />
                        <Bone
                            tone="lightSoft"
                            className="h-6 w-24 rounded-full"
                        />
                    </div>

                    {/* Event title */}
                    <div className="mt-5 max-w-3xl space-y-3">
                        <Bone
                            tone="light"
                            className="h-9 w-11/12 rounded-xl sm:h-12"
                        />
                        <Bone
                            tone="light"
                            className="h-9 w-2/3 rounded-xl sm:h-12"
                        />
                    </div>

                    {/* Quick metadata row (date, time, venue) */}
                    <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                        {metaChips.map((width, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                                <Bone
                                    tone="lightSoft"
                                    className="h-7 w-7 shrink-0 rounded-lg"
                                />
                                <Bone
                                    tone="light"
                                    className={`h-4 rounded ${width}`}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 2. Main Content & Sticky Sidebar Skeleton */}
            <section className="py-10 sm:py-14 lg:py-16">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
                        {/* Left Column: Cover Image, About, Sponsors */}
                        <div className="space-y-8 lg:col-span-8">
                            {/* Cover Image with Date Badge */}
                            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:rounded-3xl">
                                <Bone
                                    tone="soft"
                                    className="absolute inset-0 bg-gradient-to-br from-[#0d4a85]/[0.08] via-slate-100 to-[#0d4a85]/[0.04]"
                                />

                                <div className="absolute left-4 top-4 flex flex-col items-center rounded-xl bg-white px-4 py-2.5 shadow-md">
                                    <Bone
                                        tone="brand"
                                        className="h-7 w-8 rounded"
                                    />
                                    <Bone className="mt-1.5 h-2.5 w-12 rounded" />
                                </div>
                            </div>

                            {/* About This Event Card */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                                <Bone className="h-6 w-48 rounded-lg sm:h-7" />

                                <div className="mt-5 space-y-2.5">
                                    <Bone className="h-4 w-full rounded" />
                                    <Bone className="h-4 w-11/12 rounded" />
                                    <Bone className="h-4 w-full rounded" />
                                    <Bone className="h-4 w-4/5 rounded" />
                                </div>

                                <Bone
                                    tone="brand"
                                    className="mt-7 h-5 w-40 rounded-md"
                                />

                                <div className="mt-4 space-y-3">
                                    {bulletLines.map((width, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-center gap-3"
                                        >
                                            <Bone
                                                tone="brand"
                                                className="h-2 w-2 shrink-0 rounded-full"
                                            />
                                            <Bone
                                                className={`h-4 rounded ${width}`}
                                            />
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-7 space-y-2.5">
                                    <Bone className="h-4 w-full rounded" />
                                    <Bone className="h-4 w-10/12 rounded" />
                                    <Bone className="h-4 w-3/5 rounded" />
                                </div>
                            </div>

                            {/* Sponsors Card */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                                <Bone className="h-6 w-36 rounded-lg" />
                                <Bone className="mt-2 h-3.5 w-56 max-w-full rounded" />

                                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                                    {sponsorSlots.map((slot) => (
                                        <div
                                            key={slot}
                                            className="flex h-20 items-center justify-center rounded-xl border border-slate-200 bg-slate-50/75 px-4"
                                        >
                                            <Bone className="h-8 w-24 rounded-md" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Sticky Event Details Sidebar */}
                        <aside className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
                            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                <div className="border-b border-slate-100 bg-slate-50/75 px-6 py-4">
                                    <Bone className="h-5 w-32 rounded-md" />
                                </div>

                                <div className="divide-y divide-slate-100 px-6">
                                    {detailRows.map((width, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-center gap-3.5 py-4"
                                        >
                                            <Bone
                                                tone="brand"
                                                className="h-10 w-10 shrink-0 rounded-xl"
                                            />
                                            <div className="min-w-0 flex-1 space-y-2">
                                                <Bone className="h-3 w-16 rounded" />
                                                <Bone
                                                    className={`h-4 max-w-full rounded ${width}`}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="border-t border-slate-100 bg-slate-50/50 p-6">
                                    <Bone
                                        tone="brand"
                                        className="h-11 w-full rounded-full"
                                    />
                                </div>
                            </div>

                            {/* Back to all events link button */}
                            <div className="flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-5 shadow-sm">
                                <Bone className="h-3.5 w-36 rounded" />
                            </div>
                        </aside>
                    </div>
                </div>
            </section>
        </main>
    );
}
