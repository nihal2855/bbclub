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

const summaryDots = [
    { key: "total", dot: "bg-[#0d4a85]/35" },
    { key: "upcoming", dot: "bg-amber-400/50" },
    { key: "running", dot: "bg-emerald-500/45" },
    { key: "ended", dot: "bg-slate-300" },
];

const filterTabs = [
    { key: "all", active: true, width: "w-16" },
    { key: "upcoming", active: false, width: "w-24", dot: "bg-amber-400/50" },
    { key: "running", active: false, width: "w-24", dot: "bg-emerald-500/45" },
    { key: "ended", active: false, width: "w-20", dot: "bg-slate-300" },
];

const eventCards = [0, 1, 2, 3, 4, 5];
const bottomStats = [0, 1, 2, 3];

export default function EventsLoading() {
    return (
        <main
            role="status"
            aria-busy="true"
            aria-label="Loading Events page"
            className="bg-white"
        >
            <span className="sr-only">Loading Events page...</span>

            {/* 1. Header Skeleton (matches 44px grid background & summary card) */}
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
                        <Bone className="h-3.5 w-12 rounded" tone="brand" />
                    </div>

                    <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
                        {/* Left title block */}
                        <div className="max-w-2xl">
                            <Bone
                                tone="brand"
                                className="h-6 w-40 rounded-full"
                            />
                            <Bone className="mt-5 h-10 w-64 max-w-full rounded-xl sm:h-12 sm:w-72" />
                            <div className="mt-4 space-y-2">
                                <Bone className="h-4 w-full max-w-md rounded-md" />
                                <Bone className="h-4 w-2/3 max-w-xs rounded-md" />
                            </div>
                        </div>

                        {/* Right status summary card */}
                        <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:grid-cols-4 lg:shrink-0">
                            {summaryDots.map(({ key, dot }, idx) => (
                                <div
                                    key={key}
                                    className={`flex flex-col items-start border-slate-200 px-5 py-4 sm:min-w-[108px] sm:items-center ${idx < 2 ? "border-b sm:border-b-0" : ""
                                        } ${idx % 2 === 0 ? "border-r" : ""} ${idx < 3 ? "sm:border-r" : "sm:border-r-0"
                                        }`}
                                >
                                    <div className="flex items-center gap-1.5">
                                        <span
                                            aria-hidden="true"
                                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`}
                                        />
                                        <Bone className="h-3 w-12 rounded" />
                                    </div>
                                    <Bone
                                        tone="brand"
                                        className="mt-2 h-6 w-8 rounded-md"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[#0d4a85]/35 via-[#0d4a85]/10 to-transparent"
                />
            </section>

            {/* 2. Filter Toolbar & Events Grid Skeleton */}
            <section className="bg-white py-12 sm:py-16 lg:py-20">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Framed filter toolbar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/75 p-2.5 sm:gap-4">
                        <div className="max-w-full overflow-x-auto pb-0.5 sm:pb-0">
                            <div className="inline-flex min-w-max items-center gap-1 rounded-xl bg-white p-1 ring-1 ring-slate-200/80">
                                {filterTabs.map((tab) => (
                                    <div
                                        key={tab.key}
                                        className={`flex h-9 shrink-0 items-center gap-2 rounded-lg px-3.5 ${tab.active
                                                ? "bg-[#0d4a85]/10"
                                                : "bg-transparent"
                                            }`}
                                    >
                                        {tab.dot && (
                                            <span
                                                aria-hidden="true"
                                                className={`h-2 w-2 shrink-0 rounded-full ${tab.dot}`}
                                            />
                                        )}
                                        <Bone
                                            tone={tab.active ? "brand" : "slate"}
                                            className={`h-3.5 rounded ${tab.width}`}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="px-2 py-1 sm:px-3">
                            <Bone className="h-4 w-28 rounded" />
                        </div>
                    </div>

                    {/* Event cards grid */}
                    <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {eventCards.map((card) => (
                            <div
                                key={card}
                                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
                            >
                                {/* Card image placeholder with floating badges */}
                                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                                    <Bone
                                        tone="soft"
                                        className="absolute inset-0 bg-gradient-to-br from-[#0d4a85]/[0.08] via-slate-100 to-[#0d4a85]/[0.04]"
                                    />

                                    {/* Date badge */}
                                    <div className="relative float-left ml-4 mt-4 flex flex-col items-center rounded-xl bg-white px-4 py-2 shadow-md">
                                        <Bone
                                            tone="brand"
                                            className="h-6 w-7 rounded"
                                        />
                                        <Bone className="mt-1.5 h-2.5 w-11 rounded" />
                                    </div>

                                    {/* Status pill */}
                                    <div className="relative float-right mr-4 mt-4 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 shadow-md">
                                        <Bone className="h-3.5 w-3.5 rounded-full" />
                                        <Bone className="h-3 w-14 rounded" />
                                    </div>
                                </div>

                                {/* Card body */}
                                <div className="flex flex-1 flex-col p-6">
                                    <Bone
                                        tone="brand"
                                        className="h-3 w-24 rounded"
                                    />
                                    <Bone className="mt-3 h-5 w-4/5 rounded-md" />
                                    <div className="mt-2.5 space-y-2">
                                        <Bone className="h-3.5 w-full rounded" />
                                        <Bone className="h-3.5 w-5/6 rounded" />
                                    </div>

                                    <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                                        <div className="min-w-0 flex-1 space-y-2">
                                            <div className="flex items-center gap-2">
                                                <Bone className="h-4 w-4 shrink-0 rounded-full" />
                                                <Bone className="h-3.5 w-24 rounded" />
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Bone className="h-4 w-4 shrink-0 rounded-full" />
                                                <Bone className="h-3.5 w-32 max-w-full rounded" />
                                            </div>
                                        </div>

                                        <Bone
                                            tone="brand"
                                            className="h-10 w-28 shrink-0 rounded-full"
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 3. Closing Stats & CTA Card Skeleton */}
            <section className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50/70 sm:grid-cols-4">
                            {bottomStats.map((item, idx) => (
                                <div
                                    key={item}
                                    className={`flex flex-col items-center border-slate-200 px-5 py-6 ${idx < 2 ? "border-b sm:border-b-0" : ""
                                        } ${idx % 2 === 0 ? "border-r" : ""} ${idx < 3 ? "sm:border-r" : "sm:border-r-0"
                                        }`}
                                >
                                    <Bone
                                        tone="brand"
                                        className="h-8 w-12 rounded-lg sm:h-9"
                                    />
                                    <Bone className="mt-2 h-3 w-20 rounded" />
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col items-center px-6 py-10 text-center sm:px-10 sm:py-12">
                            <Bone
                                tone="brand"
                                className="h-3 w-32 rounded-full"
                            />
                            <Bone className="mt-4 h-7 w-4/5 max-w-md rounded-xl sm:h-8" />
                            <Bone
                                tone="brand"
                                className="mt-8 h-10 w-44 rounded-full"
                            />
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
