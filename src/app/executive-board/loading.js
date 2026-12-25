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

const overviewCells = [
    { key: "board", dot: "bg-[#0d4a85]/40", labelW: "w-24", valTone: "brand" },
    { key: "exec", dot: "bg-sky-500/40", labelW: "w-28", valTone: "slate" },
    { key: "sub", dot: "bg-slate-400/50", labelW: "w-20", valTone: "slate" },
    { key: "total", dot: "bg-[#072b4f]/40", labelW: "w-24", valTone: "brand" },
];

const boardCards = [0, 1, 2, 3];
const executiveCards = [0, 1, 2, 3];
const subCards = [0, 1, 2, 3, 4];
const bottomStats = [0, 1, 2, 3];

function GroupHeaderSkeleton({ titleW = "w-56", subtitleW = "w-72" }) {
    return (
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-start gap-3 sm:gap-4">
                <Bone
                    tone="brand"
                    className="mt-0.5 h-8 w-8 shrink-0 rounded-lg border border-[#0d4a85]/10 sm:h-9 sm:w-9"
                />
                <div className="space-y-2">
                    <Bone className={`h-6 max-w-full rounded-md sm:h-7 ${titleW}`} />
                    <Bone className={`h-3.5 max-w-full rounded ${subtitleW}`} />
                </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5">
                <Bone tone="brand" className="h-3.5 w-3.5 rounded-full" />
                <Bone className="h-3 w-16 rounded" />
            </div>
        </div>
    );
}

function BoardCardSkeleton() {
    return (
        <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <Bone
                tone="soft"
                className="aspect-[4/5] w-full bg-gradient-to-br from-[#0d4a85]/[0.08] via-slate-100 to-[#0d4a85]/[0.04]"
            />
            <div className="flex flex-1 flex-col justify-between gap-3 p-3.5 sm:p-5">
                <div className="space-y-2.5">
                    <Bone tone="brand" className="h-5 w-24 rounded-md" />
                    <Bone className="h-4 w-4/5 rounded-md sm:h-5" />
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <Bone className="hidden h-3 w-12 rounded sm:block" />
                    <div className="flex items-center gap-1.5">
                        <Bone className="h-8 w-8 rounded-full sm:h-9 sm:w-9" tone="soft" />
                        <Bone className="h-8 w-8 rounded-full sm:h-9 sm:w-9" tone="soft" />
                    </div>
                </div>
            </div>
        </div>
    );
}

function ExecutiveCardSkeleton() {
    return (
        <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <Bone
                tone="soft"
                className="aspect-[4/5] w-full bg-gradient-to-br from-[#0d4a85]/[0.08] via-slate-100 to-[#0d4a85]/[0.04]"
            />
            <div className="flex flex-1 flex-col gap-3 p-3.5 sm:flex-row sm:items-end sm:justify-between sm:p-4">
                <div className="min-w-0 flex-1 space-y-2">
                    <Bone className="h-4 w-4/5 rounded" />
                    <Bone tone="brand" className="h-3 w-2/3 rounded" />
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                    <Bone className="h-8 w-8 rounded-full" tone="soft" />
                    <Bone className="h-8 w-8 rounded-full" tone="soft" />
                </div>
            </div>
        </div>
    );
}

function CompactCardSkeleton() {
    return (
        <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
            <Bone
                tone="soft"
                className="aspect-square w-full bg-gradient-to-br from-[#0d4a85]/[0.08] via-slate-100 to-[#0d4a85]/[0.04]"
            />
            <div className="flex flex-1 flex-col p-3.5">
                <Bone className="h-4 w-4/5 rounded" />
                <Bone tone="brand" className="mt-2 h-3 w-2/3 rounded" />
                <div className="mt-auto flex items-center gap-1.5 border-t border-slate-100 pt-3">
                    <Bone className="h-8 w-8 rounded-full" tone="soft" />
                    <Bone className="h-8 w-8 rounded-full" tone="soft" />
                </div>
            </div>
        </div>
    );
}

export default function ExecutiveBoardLoading() {
    return (
        <main
            role="status"
            aria-busy="true"
            aria-label="Loading Executive Committee page"
            className="bg-white"
        >
            <span className="sr-only">Loading Executive Committee page...</span>

            {/* 1. Header Skeleton (matches 44px grid background & overview card) */}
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
                        <Bone className="h-3.5 w-32 rounded" tone="brand" />
                    </div>

                    <div className="mt-6 grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
                        {/* Left title block */}
                        <div className="lg:col-span-7">
                            <Bone
                                tone="brand"
                                className="h-6 w-32 rounded-full"
                            />
                            <div className="mt-5 space-y-2.5">
                                <Bone className="h-9 w-4/5 rounded-xl sm:h-12 sm:w-96" />
                            </div>
                            <div className="mt-4 space-y-2">
                                <Bone className="h-4 w-full max-w-xl rounded-md" />
                                <Bone className="h-4 w-3/4 max-w-sm rounded-md" />
                            </div>
                        </div>

                        {/* Right overview card */}
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-5">
                            <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/75 px-5 py-3">
                                <Bone tone="brand" className="h-3.5 w-32 rounded" />
                                <Bone className="h-5 w-16 rounded-full" tone="soft" />
                            </div>

                            <div className="grid grid-cols-2">
                                {overviewCells.map((cell, idx) => (
                                    <div
                                        key={cell.key}
                                        className={`border-slate-200 px-4 py-4 sm:px-6 sm:py-5 ${idx < 2 ? "border-b" : ""
                                            } ${idx % 2 === 0 ? "border-r" : ""}`}
                                    >
                                        <div className="flex items-center gap-1.5">
                                            <span
                                                aria-hidden="true"
                                                className={`h-1.5 w-1.5 shrink-0 rounded-full ${cell.dot}`}
                                            />
                                            <Bone
                                                className={`h-3 max-w-full rounded ${cell.labelW}`}
                                            />
                                        </div>
                                        <Bone
                                            tone={cell.valTone}
                                            className="mt-2.5 h-7 w-10 rounded-md sm:h-8"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[#0d4a85]/35 via-[#0d4a85]/10 to-transparent"
                />
            </section>

            {/* 2. Committee Panel Tabs & 3 Member Tiers Skeleton */}
            <section className="bg-[#f9fbfc] py-16 sm:py-20 lg:py-24">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Term selector heading */}
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-2">
                            <Bone tone="brand" className="h-3 w-36 rounded" />
                            <Bone className="h-7 w-56 max-w-full rounded-lg" />
                        </div>
                        <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5">
                            <Bone tone="brand" className="h-3.5 w-3.5 rounded" />
                            <Bone className="h-3.5 w-24 rounded" />
                        </div>
                    </div>

                    {/* Tabs lift bar */}
                    <div className="flex items-end gap-1">
                        <div className="relative z-10 -mb-px flex h-12 items-center rounded-t-xl border border-b-0 border-slate-200 bg-white px-5 sm:px-6">
                            <Bone tone="brand" className="h-4 w-20 rounded" />
                        </div>
                        <div className="flex h-11 items-center rounded-t-xl px-5 sm:px-6">
                            <Bone className="h-4 w-20 rounded" />
                        </div>
                        <div className="flex h-11 items-center rounded-t-xl px-5 sm:px-6">
                            <Bone className="h-4 w-16 rounded" />
                        </div>
                    </div>

                    {/* Active tab content card */}
                    <div className="rounded-b-2xl rounded-tr-2xl border border-slate-200 bg-white p-5 sm:p-8 lg:p-10">
                        {/* Panel summary strip */}
                        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-[#f9fbfc] p-4 sm:p-5">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <Bone className="h-6 w-24 rounded-md" />
                                <Bone
                                    tone="soft"
                                    className="h-5 w-24 rounded-full"
                                />
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <Bone className="h-6 w-16 rounded-lg" />
                                <Bone tone="brand" className="h-6 w-16 rounded-lg" />
                                <Bone className="h-6 w-20 rounded-lg" />
                                <Bone className="h-6 w-20 rounded-lg" />
                            </div>
                        </div>

                        <div className="space-y-14 sm:space-y-16">
                            {/* Tier 1: Executive Board Members */}
                            <div>
                                <GroupHeaderSkeleton
                                    titleW="w-60"
                                    subtitleW="w-80"
                                />
                                <div className="mt-7 flex flex-wrap justify-center gap-3 sm:gap-6">
                                    {boardCards.map((item) => (
                                        <div
                                            key={item}
                                            className="w-[calc(50%-0.375rem)] sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)]"
                                        >
                                            <BoardCardSkeleton />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Tier 2: Executive Members */}
                            <div>
                                <GroupHeaderSkeleton
                                    titleW="w-48"
                                    subtitleW="w-72"
                                />
                                <div className="mt-7 flex flex-wrap justify-center gap-3 sm:gap-5">
                                    {executiveCards.map((item) => (
                                        <div
                                            key={item}
                                            className="w-[calc(50%-0.375rem)] sm:w-[calc(50%-0.625rem)] lg:w-[calc(25%-0.9375rem)]"
                                        >
                                            <ExecutiveCardSkeleton />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Tier 3: Sub-Executive */}
                            <div>
                                <GroupHeaderSkeleton
                                    titleW="w-40"
                                    subtitleW="w-64"
                                />
                                <div className="mt-7 flex flex-wrap justify-center gap-3 sm:gap-4">
                                    {subCards.map((item) => (
                                        <div
                                            key={item}
                                            className="w-[calc(50%-0.375rem)] sm:w-[calc(50%-0.5rem)] md:w-[calc(33.333%-0.667rem)] lg:w-[calc(20%-0.8rem)]"
                                        >
                                            <CompactCardSkeleton />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. Pre-footer stats & CTA card skeleton */}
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
                                    <Bone className="mt-2 h-3 w-24 rounded" />
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col items-center px-6 py-10 text-center sm:px-10 sm:py-12">
                            <Bone
                                tone="brand"
                                className="h-3 w-28 rounded-full"
                            />
                            <Bone className="mt-4 h-7 w-4/5 max-w-md rounded-xl sm:h-8" />
                            <div className="mt-3 flex w-full max-w-lg flex-col items-center space-y-2">
                                <Bone className="h-4 w-full rounded" />
                                <Bone className="h-4 w-3/4 rounded" />
                            </div>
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
