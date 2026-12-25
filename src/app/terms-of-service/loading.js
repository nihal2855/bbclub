function Bone({ className = "", tone = "slate" }) {
    const bg =
        tone === "brand"
            ? "bg-[#0d4a85]/10"
            : tone === "soft"
                ? "bg-slate-100"
                : tone === "white"
                    ? "bg-white"
                    : "bg-slate-200/80";

    return (
        <div
            aria-hidden="true"
            className={`animate-pulse ${bg} motion-reduce:animate-none ${className}`}
        />
    );
}

const headerMeta = ["w-44", "w-40", "w-36"];
const summaryCards = [0, 1, 2, 3];
const tocWidths = [
    "w-36",
    "w-44",
    "w-48",
    "w-44",
    "w-40",
    "w-44",
    "w-48",
    "w-44",
    "w-44",
    "w-48",
];

const termsSkeletons = [
    {
        id: 1,
        titleW: "w-48",
        paragraphs: 2,
        callout: true,
        bullets: 0,
        note: false,
        contact: false,
    },
    {
        id: 2,
        titleW: "w-64",
        paragraphs: 1,
        callout: false,
        bullets: 4,
        note: false,
        contact: false,
    },
    {
        id: 3,
        titleW: "w-60",
        paragraphs: 1,
        callout: false,
        bullets: 4,
        note: false,
        contact: false,
    },
    {
        id: 4,
        titleW: "w-64",
        paragraphs: 2,
        callout: false,
        bullets: 0,
        note: true,
        contact: false,
    },
    {
        id: 5,
        titleW: "w-56",
        paragraphs: 2,
        callout: false,
        bullets: 0,
        note: false,
        contact: false,
    },
    {
        id: 6,
        titleW: "w-64",
        paragraphs: 2,
        callout: false,
        bullets: 0,
        note: false,
        contact: true,
    },
];

export default function TermsOfServiceLoading() {
    return (
        <main
            role="status"
            aria-busy="true"
            aria-label="Loading Terms of Service page"
            className="bg-white text-slate-900"
        >
            <span className="sr-only">Loading Terms of Service page...</span>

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
                        <Bone className="h-3.5 w-28 rounded" tone="brand" />
                    </div>

                    <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
                        {/* Left Content */}
                        <div className="lg:col-span-7">
                            <Bone
                                tone="brand"
                                className="h-6 w-44 max-w-full rounded-full"
                            />
                            <Bone className="mt-5 h-10 w-72 max-w-full rounded-xl sm:h-12 sm:w-96" />
                            <div className="mt-4 space-y-2">
                                <Bone className="h-4 w-full max-w-xl rounded-md" />
                                <Bone className="h-4 w-2/3 max-w-xs rounded-md" />
                            </div>
                        </div>

                        {/* Right Content */}
                        <div className="space-y-2.5 border-l-2 border-[#0d4a85]/15 pl-5 lg:col-span-5 lg:pl-7">
                            <Bone className="h-4 w-full rounded-md" />
                            <Bone className="h-4 w-11/12 rounded-md" />
                            <Bone className="h-4 w-3/4 rounded-md" />
                        </div>
                    </div>

                    {/* Metadata Strip */}
                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-200 pt-6">
                        {headerMeta.map((width, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                                <Bone
                                    tone="brand"
                                    className="h-7 w-7 shrink-0 rounded-lg"
                                />
                                <Bone
                                    className={`h-4 max-w-full rounded ${width}`}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[#0d4a85]/35 via-[#0d4a85]/10 to-transparent"
                />
            </section>

            {/* 2. Quick Summary Strip + Sticky TOC + Terms Sections */}
            <section className="bg-[#f9fbfc] py-14 sm:py-16 lg:py-20">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Quick Summary Highlights */}
                    <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:mb-12 xl:grid-cols-4">
                        {summaryCards.map((card) => (
                            <div
                                key={card}
                                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                            >
                                <Bone
                                    tone="brand"
                                    className="h-10 w-10 shrink-0 rounded-xl"
                                />
                                <Bone className="mt-4 h-4 w-36 rounded-md" />
                                <div className="mt-2.5 space-y-2">
                                    <Bone className="h-3.5 w-full rounded" />
                                    <Bone className="h-3.5 w-5/6 rounded" />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
                        {/* Sticky Table of Contents */}
                        <aside className="lg:sticky lg:top-24 lg:col-span-4">
                            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <Bone
                                    tone="brand"
                                    className="h-3 w-20 rounded"
                                />
                                <Bone className="mt-2 h-6 w-32 rounded-lg" />

                                <div className="mt-5 space-y-1.5 border-t border-slate-100 pt-4">
                                    {tocWidths.map((width, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2"
                                        >
                                            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                                <Bone
                                                    tone="brand"
                                                    className="h-3.5 w-5 shrink-0 rounded"
                                                />
                                                <Bone
                                                    className={`h-3.5 max-w-full rounded ${width}`}
                                                />
                                            </div>
                                            <Bone
                                                tone="soft"
                                                className="h-3.5 w-3 shrink-0 rounded"
                                            />
                                        </div>
                                    ))}
                                </div>

                                {/* Privacy Policy Sidebar Callout */}
                                <div className="mt-5 rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/[0.04] p-4">
                                    <div className="flex items-start gap-3">
                                        <Bone
                                            tone="white"
                                            className="h-8 w-8 shrink-0 rounded-lg shadow-sm"
                                        />
                                        <div className="min-w-0 flex-1 space-y-2">
                                            <Bone className="h-4 w-3/4 rounded" />
                                            <Bone className="h-3 w-full rounded" />
                                            <Bone className="h-3 w-4/5 rounded" />
                                            <Bone
                                                tone="brand"
                                                className="mt-1 h-3.5 w-32 rounded"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </aside>

                        {/* Main Terms Content Cards */}
                        <div className="space-y-6 lg:col-span-8">
                            {termsSkeletons.map((section) => (
                                <div
                                    key={section.id}
                                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
                                >
                                    <div className="flex items-start gap-3.5 border-b border-slate-100 pb-4">
                                        <Bone
                                            tone="brand"
                                            className="mt-0.5 h-8 w-8 shrink-0 rounded-lg border border-[#0d4a85]/10 sm:h-9 sm:w-9"
                                        />
                                        <Bone
                                            className={`mt-1 h-6 max-w-full rounded-lg ${section.titleW}`}
                                        />
                                    </div>

                                    <div className="mt-5 space-y-4">
                                        {Array.from({
                                            length: section.paragraphs,
                                        }).map((_, pIdx) => (
                                            <div
                                                key={pIdx}
                                                className="space-y-2"
                                            >
                                                <Bone className="h-4 w-full rounded" />
                                                <Bone className="h-4 w-11/12 rounded" />
                                                <Bone className="h-4 w-3/4 rounded" />
                                            </div>
                                        ))}

                                        {section.callout && (
                                            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/[0.04] px-4 py-3.5">
                                                <Bone
                                                    tone="brand"
                                                    className="h-4 w-64 max-w-full rounded"
                                                />
                                                <Bone
                                                    tone="brand"
                                                    className="h-4 w-32 shrink-0 rounded"
                                                />
                                            </div>
                                        )}

                                        {section.bullets > 0 && (
                                            <div className="space-y-3 pt-1">
                                                {Array.from({
                                                    length: section.bullets,
                                                }).map((_, bIdx) => (
                                                    <div
                                                        key={bIdx}
                                                        className="flex items-start gap-3"
                                                    >
                                                        <Bone
                                                            tone="brand"
                                                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                                                        />
                                                        <div className="min-w-0 flex-1 space-y-1.5">
                                                            <Bone className="h-3.5 w-full rounded" />
                                                            <Bone className="h-3.5 w-4/5 rounded" />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {section.note && (
                                            <div className="space-y-2 rounded-xl border border-[#0d4a85]/15 bg-[#0d4a85]/[0.04] px-4 py-3.5">
                                                <Bone
                                                    tone="brand"
                                                    className="h-3.5 w-11/12 rounded"
                                                />
                                                <Bone
                                                    tone="brand"
                                                    className="h-3.5 w-2/3 rounded"
                                                />
                                            </div>
                                        )}

                                        {section.contact && (
                                            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/75 p-4 sm:p-5">
                                                <div className="min-w-0 flex-1 space-y-2">
                                                    <Bone className="h-4 w-44 max-w-full rounded" />
                                                    <div className="flex items-center gap-1.5">
                                                        <Bone
                                                            tone="brand"
                                                            className="h-4 w-4 shrink-0 rounded-full"
                                                        />
                                                        <Bone className="h-3.5 w-64 max-w-full rounded" />
                                                    </div>
                                                </div>
                                                <Bone
                                                    tone="brand"
                                                    className="h-10 w-32 shrink-0 rounded-full"
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. Pre-footer CTA Card Skeleton */}
            <section className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col items-center overflow-hidden rounded-3xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm sm:px-10 sm:py-12">
                        <Bone
                            tone="brand"
                            className="h-3 w-36 rounded-full"
                        />
                        <Bone className="mt-4 h-7 w-4/5 max-w-md rounded-xl sm:h-8" />
                        <div className="mt-3 flex w-full max-w-lg flex-col items-center space-y-2">
                            <Bone className="h-4 w-full rounded" />
                            <Bone className="h-4 w-3/4 rounded" />
                        </div>

                        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                            <Bone
                                tone="brand"
                                className="h-11 w-36 rounded-full"
                            />
                            <Bone className="h-11 w-36 rounded-full" />
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
