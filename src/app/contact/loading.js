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

const headerMeta = ["w-48", "w-44", "w-56"];

const contactCards = [
    {
        key: "email",
        eyebrowW: "w-24",
        titleW: "w-64",
        buttonW: "w-40",
        buttonTone: "brand",
    },
    {
        key: "address",
        eyebrowW: "w-28",
        titleW: "w-72",
        buttonW: "w-48",
        buttonTone: "slate",
    },
];

const inquiryRows = ["w-48", "w-56", "w-44", "w-52"];

const quickLinkRows = [
    { titleW: "w-44", descW: "w-56" },
    { titleW: "w-36", descW: "w-52" },
    { titleW: "w-40", descW: "w-48" },
    { titleW: "w-32", descW: "w-56" },
];

export default function ContactLoading() {
    return (
        <main
            role="status"
            aria-busy="true"
            aria-label="Loading Contact Us page"
            className="bg-white text-slate-900"
        >
            <span className="sr-only">Loading Contact Us page...</span>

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
                        <Bone className="h-3.5 w-20 rounded" tone="brand" />
                    </div>

                    <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
                        {/* Left Title Block */}
                        <div className="lg:col-span-7">
                            <Bone
                                tone="brand"
                                className="h-6 w-36 max-w-full rounded-full"
                            />
                            <Bone className="mt-5 h-10 w-56 max-w-full rounded-xl sm:h-12 sm:w-72" />
                            <div className="mt-4 space-y-2">
                                <Bone className="h-4 w-full max-w-xl rounded-md" />
                                <Bone className="h-4 w-2/3 max-w-xs rounded-md" />
                            </div>
                        </div>

                        {/* Right Intro Block */}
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

            {/* 2. Direct Contact Cards + Map & Sidebar Skeleton */}
            <section className="bg-[#f9fbfc] py-14 sm:py-16 lg:py-20">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    {/* 2 Featured Direct Contact Cards */}
                    <div className="mb-8 grid gap-5 md:grid-cols-2 lg:mb-10">
                        {contactCards.map((card) => (
                            <div
                                key={card.key}
                                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <Bone
                                        tone="brand"
                                        className="h-11 w-11 shrink-0 rounded-xl"
                                    />
                                    <Bone
                                        tone="soft"
                                        className="h-8 w-16 shrink-0 rounded-full border border-slate-200"
                                    />
                                </div>

                                <Bone
                                    tone="brand"
                                    className={`mt-5 h-3 rounded ${card.eyebrowW}`}
                                />
                                <Bone
                                    className={`mt-2 h-6 max-w-full rounded-lg sm:h-7 ${card.titleW}`}
                                />
                                <div className="mt-3 space-y-2">
                                    <Bone className="h-3.5 w-full rounded" />
                                    <Bone className="h-3.5 w-4/5 rounded" />
                                </div>

                                <div className="mt-auto pt-6">
                                    <Bone
                                        tone={card.buttonTone}
                                        className={`h-10 rounded-full ${card.buttonW}`}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Main Split Grid: Large Campus Map + Inquiry Guide & Quick Links */}
                    <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
                        {/* Left: Campus Map Card */}
                        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-7">
                            <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/75 px-5 py-4 sm:px-6">
                                <div className="space-y-1.5">
                                    <Bone
                                        tone="brand"
                                        className="h-3 w-16 rounded"
                                    />
                                    <Bone className="h-5 w-36 rounded-md sm:h-6" />
                                </div>
                                <Bone
                                    tone="brand"
                                    className="h-9 w-24 shrink-0 rounded-full"
                                />
                            </div>

                            {/* Map Canvas Placeholder */}
                            <div className="relative aspect-[16/10] w-full bg-slate-100 lg:aspect-auto lg:min-h-[360px] lg:flex-1">
                                <Bone
                                    tone="soft"
                                    className="absolute inset-0 bg-gradient-to-br from-[#0d4a85]/[0.07] via-slate-100 to-[#0d4a85]/[0.04]"
                                />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="flex flex-col items-center gap-2.5">
                                        <Bone
                                            tone="brand"
                                            className="h-10 w-10 rounded-full border-2 border-white shadow-sm"
                                        />
                                        <Bone
                                            tone="white"
                                            className="h-6 w-32 rounded-full shadow-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-slate-100 px-5 py-4 sm:px-6">
                                <Bone className="h-4 w-72 max-w-full rounded" />
                                <div className="mt-2 flex items-center gap-2">
                                    <Bone
                                        tone="brand"
                                        className="h-4 w-4 shrink-0 rounded-full"
                                    />
                                    <Bone className="h-3.5 w-64 max-w-full rounded" />
                                </div>
                            </div>
                        </div>

                        {/* Right: Common Inquiries & Quick Links */}
                        <aside className="flex flex-col gap-6 lg:col-span-5">
                            {/* Common Inquiries Card */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <div className="flex items-center gap-2.5">
                                    <Bone
                                        tone="brand"
                                        className="h-8 w-8 shrink-0 rounded-lg"
                                    />
                                    <Bone className="h-5 w-36 rounded-md" />
                                </div>
                                <div className="mt-3 space-y-1.5">
                                    <Bone className="h-3.5 w-full rounded" />
                                    <Bone className="h-3.5 w-3/4 rounded" />
                                </div>

                                <div className="mt-4 space-y-2">
                                    {inquiryRows.map((width, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/75 px-4 py-3"
                                        >
                                            <Bone
                                                className={`h-4 max-w-full rounded ${width}`}
                                            />
                                            <Bone
                                                tone="soft"
                                                className="h-4 w-4 shrink-0 rounded"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Quick Links Card */}
                            <div className="flex flex-1 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <div className="flex items-center gap-2.5">
                                    <Bone
                                        tone="brand"
                                        className="h-8 w-8 shrink-0 rounded-lg"
                                    />
                                    <Bone className="h-5 w-24 rounded-md" />
                                </div>

                                <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
                                    {quickLinkRows.map((row, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-start justify-between gap-3 py-3"
                                        >
                                            <div className="min-w-0 flex-1 space-y-1.5">
                                                <Bone
                                                    className={`h-4 max-w-full rounded ${row.titleW}`}
                                                />
                                                <Bone
                                                    tone="soft"
                                                    className={`h-3 max-w-full rounded ${row.descW}`}
                                                />
                                            </div>
                                            <Bone
                                                tone="soft"
                                                className="mt-1 h-4 w-4 shrink-0 rounded"
                                            />
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-auto border-t border-slate-100 pt-4">
                                    <Bone className="h-3.5 w-64 max-w-full rounded" />
                                </div>
                            </div>
                        </aside>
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
                                className="h-11 w-48 rounded-full"
                            />
                            <Bone className="h-11 w-36 rounded-full" />
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
