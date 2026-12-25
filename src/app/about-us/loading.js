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

const timelineItems = [0, 1, 2, 3];
const coreValueItems = [0, 1, 2, 3];
const missionPillarItems = [0, 1, 2, 3, 4, 5];
const statsItems = [0, 1, 2, 3];

export default function AboutLoading() {
    return (
        <main
            role="status"
            aria-busy="true"
            aria-label="Loading About Us page"
            className="overflow-x-clip bg-white text-slate-900"
        >
            <span className="sr-only">Loading About Us page...</span>

            {/* 1. AboutHeader Skeleton (matches 44px grid background) */}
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
                        <Bone className="h-3.5 w-16 rounded" tone="brand" />
                    </div>

                    <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
                        {/* Left Title Block */}
                        <div className="lg:col-span-7">
                            <Bone
                                tone="brand"
                                className="h-6 w-64 max-w-full rounded-full sm:w-80"
                            />
                            <div className="mt-5 space-y-2.5">
                                <Bone className="h-9 w-4/5 rounded-xl sm:h-12" />
                                <Bone className="h-9 w-3/5 rounded-xl sm:h-12" />
                            </div>
                            <div className="mt-4 space-y-2">
                                <Bone className="h-4 w-full max-w-lg rounded-md" />
                                <Bone className="h-4 w-2/3 max-w-xs rounded-md" />
                            </div>
                        </div>

                        {/* Right Description Block */}
                        <div className="space-y-2.5 border-l-2 border-[#0d4a85]/15 pl-5 lg:col-span-5 lg:pl-7">
                            <Bone className="h-4 w-full rounded-md" />
                            <Bone className="h-4 w-5/6 rounded-md" />
                            <Bone className="h-4 w-2/3 rounded-md" />
                        </div>
                    </div>

                    {/* Metadata Strip */}
                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-200 pt-6">
                        {[
                            "w-36",
                            "w-40",
                            "w-24",
                        ].map((width, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                                <Bone
                                    tone="brand"
                                    className="h-7 w-7 shrink-0 rounded-lg"
                                />
                                <Bone className={`h-4 ${width} rounded`} />
                            </div>
                        ))}
                    </div>
                </div>

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[#0d4a85]/35 via-[#0d4a85]/10 to-transparent"
                />
            </section>

            {/* 2. AboutStory Skeleton */}
            <section className="bg-white py-16 sm:py-20 lg:py-24">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-16">
                        <div className="lg:col-span-6">
                            <Bone
                                tone="soft"
                                className="aspect-[16/11] w-full rounded-3xl border border-slate-200"
                            />
                        </div>

                        <div className="lg:col-span-6">
                            <Bone tone="brand" className="h-6 w-28 rounded-full" />
                            <div className="mt-5 space-y-2.5">
                                <Bone className="h-8 w-4/5 rounded-xl sm:h-9" />
                                <Bone className="h-8 w-3/5 rounded-xl sm:h-9" />
                            </div>
                            <div className="mt-5 space-y-2.5">
                                <Bone className="h-4 w-full rounded-md" />
                                <Bone className="h-4 w-11/12 rounded-md" />
                                <Bone className="h-4 w-4/5 rounded-md" />
                            </div>
                            <div className="mt-4 space-y-2.5">
                                <Bone className="h-4 w-full rounded-md" />
                                <Bone className="h-4 w-3/4 rounded-md" />
                            </div>
                            <div className="mt-7 flex flex-wrap gap-2 border-t border-slate-100 pt-6">
                                <Bone tone="brand" className="h-7 w-24 rounded-full" />
                                <Bone tone="brand" className="h-7 w-28 rounded-full" />
                                <Bone tone="brand" className="h-7 w-20 rounded-full" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. MissionVision Skeleton */}
            <section className="border-y border-slate-200 bg-slate-50 py-16 sm:py-20 lg:py-24">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-2xl text-center">
                        <Bone
                            tone="brand"
                            className="mx-auto h-6 w-36 rounded-full"
                        />
                        <Bone className="mx-auto mt-5 h-9 w-3/4 rounded-xl" />
                        <Bone className="mx-auto mt-3 h-4 w-2/3 rounded-md" />
                    </div>

                    <div className="mt-12 grid gap-6 lg:grid-cols-2">
                        {/* Mission Card */}
                        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                            <div className="flex items-center justify-between gap-4">
                                <Bone
                                    tone="brand"
                                    className="h-12 w-12 rounded-xl"
                                />
                                <Bone className="h-4 w-10 rounded" tone="soft" />
                            </div>
                            <Bone className="mt-6 h-7 w-40 rounded-lg" />
                            <div className="mt-4 space-y-2.5">
                                <Bone className="h-4 w-full rounded-md" />
                                <Bone className="h-4 w-11/12 rounded-md" />
                                <Bone className="h-4 w-3/4 rounded-md" />
                            </div>
                            <div className="mt-6 grid gap-2.5 border-t border-slate-100 pt-5 sm:grid-cols-2">
                                {missionPillarItems.map((item) => (
                                    <div key={item} className="flex items-center gap-2">
                                        <Bone
                                            tone="brand"
                                            className="h-4 w-4 shrink-0 rounded-full"
                                        />
                                        <Bone className="h-3.5 w-full rounded" />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Vision Card */}
                        <div className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                            <div className="flex items-center justify-between gap-4">
                                <Bone
                                    tone="brand"
                                    className="h-12 w-12 rounded-xl"
                                />
                                <Bone className="h-4 w-10 rounded" tone="soft" />
                            </div>
                            <Bone className="mt-6 h-7 w-36 rounded-lg" />
                            <div className="mt-4 space-y-2.5">
                                <Bone className="h-4 w-full rounded-md" />
                                <Bone className="h-4 w-full rounded-md" />
                                <Bone className="h-4 w-10/12 rounded-md" />
                                <Bone className="h-4 w-3/5 rounded-md" />
                            </div>
                            <Bone
                                tone="soft"
                                className="mt-auto h-16 w-full rounded-2xl border border-slate-100 pt-6"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. CoreValues Skeleton */}
            <section className="bg-white py-16 sm:py-20 lg:py-24">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-6 border-b border-slate-200 pb-8 lg:grid-cols-12 lg:items-end">
                        <div className="lg:col-span-7">
                            <Bone tone="brand" className="h-6 w-28 rounded-full" />
                            <Bone className="mt-5 h-9 w-64 max-w-full rounded-xl" />
                        </div>
                        <div className="space-y-2 lg:col-span-5 lg:border-l-2 lg:border-[#0d4a85]/15 lg:pl-7">
                            <Bone className="h-4 w-full rounded-md" />
                            <Bone className="h-4 w-3/4 rounded-md" />
                        </div>
                    </div>

                    <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        {coreValueItems.map((item) => (
                            <div
                                key={item}
                                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <Bone
                                        tone="brand"
                                        className="h-12 w-12 rounded-xl"
                                    />
                                    <Bone className="h-4 w-6 rounded" tone="soft" />
                                </div>
                                <Bone className="mt-7 h-5 w-3/4 rounded-md" />
                                <div className="mt-3 space-y-2">
                                    <Bone className="h-3.5 w-full rounded" />
                                    <Bone className="h-3.5 w-11/12 rounded" />
                                    <Bone className="h-3.5 w-2/3 rounded" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 5. TimeLine Skeleton */}
            <section className="border-t border-slate-200 bg-[#f9fbfc] py-16 sm:py-20 lg:py-24">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-2xl text-center">
                        <Bone
                            tone="brand"
                            className="mx-auto h-6 w-28 rounded-full"
                        />
                        <Bone className="mx-auto mt-5 h-9 w-64 max-w-full rounded-xl" />
                        <Bone className="mx-auto mt-3 h-4 w-3/4 rounded-md" />
                    </div>

                    <div className="relative mx-auto mt-12 max-w-4xl">
                        {/* Vertical spine */}
                        <div
                            aria-hidden="true"
                            className="absolute inset-y-0 left-4 w-px bg-slate-200 md:left-1/2 md:-translate-x-1/2"
                        />

                        <div className="space-y-8">
                            {timelineItems.map((item, idx) => {
                                const isRight = idx % 2 === 1;
                                return (
                                    <div
                                        key={item}
                                        className={`relative pl-12 md:pl-0 ${isRight
                                                ? "md:ml-[calc(50%+2rem)]"
                                                : "md:mr-[calc(50%+2rem)]"
                                            }`}
                                    >
                                        {/* Spine dot */}
                                        <span
                                            aria-hidden="true"
                                            className={`absolute left-4 top-6 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-white bg-[#0d4a85]/25 shadow-sm ${isRight
                                                    ? "md:-left-8"
                                                    : "md:left-auto md:-right-8 md:translate-x-1/2"
                                                }`}
                                        />

                                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                            <Bone
                                                tone="brand"
                                                className="h-5 w-20 rounded-full"
                                            />
                                            <Bone className="mt-3.5 h-5 w-3/4 rounded-md" />
                                            <div className="mt-2.5 space-y-2">
                                                <Bone className="h-3.5 w-full rounded" />
                                                <Bone className="h-3.5 w-5/6 rounded" />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            {/* 6. AboutStatsCta Skeleton */}
            <section className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50/70 sm:grid-cols-4">
                            {statsItems.map((item, idx) => (
                                <div
                                    key={item}
                                    className={`flex flex-col items-center border-slate-200 px-5 py-6 ${idx < 2 ? "border-b sm:border-b-0" : ""
                                        } ${idx % 2 === 0 ? "border-r" : ""} ${idx < 3 ? "sm:border-r" : "sm:border-r-0"
                                        }`}
                                >
                                    <Bone
                                        tone="brand"
                                        className="h-8 w-16 rounded-lg sm:h-9"
                                    />
                                    <Bone className="mt-2 h-3 w-24 rounded" />
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col items-center px-6 py-10 text-center sm:px-10 sm:py-12">
                            <Bone
                                tone="brand"
                                className="h-3.5 w-36 rounded-full"
                            />
                            <Bone className="mt-4 h-7 w-4/5 max-w-md rounded-xl sm:h-8" />
                            <Bone className="mt-3 h-4 w-3/5 max-w-sm rounded-md" />

                            <div className="mt-8 flex flex-wrap justify-center gap-3">
                                <Bone
                                    tone="brand"
                                    className="h-11 w-44 rounded-full"
                                />
                                <Bone className="h-11 w-36 rounded-full" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
