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

const headerMeta = ["w-36", "w-40", "w-24"];
const countdownSlots = [0, 1, 2, 3];
const countStatItems = [0, 1, 2, 3];
const areaItems = [0, 1, 2, 3];
const storyItems = [0, 1];
const stepItems = [0, 1, 2, 3];
const faqItems = [0, 1, 2, 3, 4];
const preFooterItems = [0, 1, 2, 3];

export default function MembershipLoading() {
    return (
        <main
            role="status"
            aria-busy="true"
            aria-label="Loading Membership page"
            className="overflow-x-clip bg-white text-slate-900"
        >
            <span className="sr-only">Loading Membership page...</span>

            {/* 1. Hero Section Skeleton (matches 44px grid background & overlap padding) */}
            <section className="relative overflow-hidden border-b border-slate-200 bg-white pb-28 pt-14 sm:pb-36 sm:pt-16 lg:pb-40 lg:pt-20">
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
                                className="h-6 w-48 rounded-full"
                            />
                            <Bone className="mt-5 h-10 w-4/5 max-w-sm rounded-xl sm:h-12 sm:w-96" />
                            <div className="mt-4 space-y-2">
                                <Bone className="h-4 w-full max-w-lg rounded-md" />
                                <Bone className="h-4 w-2/3 max-w-xs rounded-md" />
                            </div>
                        </div>

                        {/* Right Description Block */}
                        <div className="space-y-2.5 lg:col-span-5 lg:border-l-2 lg:border-[#0d4a85]/15 lg:pl-7">
                            <Bone className="h-4 w-full rounded-md" />
                            <Bone className="h-4 w-11/12 rounded-md" />
                            <Bone className="h-4 w-4/5 rounded-md" />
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
                                <Bone className={`h-4 rounded ${width}`} />
                            </div>
                        ))}
                    </div>
                </div>

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[#0d4a85]/35 via-[#0d4a85]/10 to-transparent"
                />
            </section>

            {/* 2. JoiningForm Overlapping Poster Card Skeleton */}
            <section className="relative z-10 -mt-20 pb-6 sm:-mt-28 lg:-mt-32">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-200/60">
                        <div
                            aria-hidden="true"
                            className="h-1.5 bg-[#0d4a85]/20"
                        />

                        <div className="grid lg:grid-cols-12">
                            {/* Poster Image Slot */}
                            <div className="relative min-h-[240px] bg-slate-100 sm:min-h-[300px] lg:col-span-5 lg:min-h-[340px]">
                                <Bone
                                    tone="soft"
                                    className="absolute inset-0 bg-gradient-to-br from-[#0d4a85]/[0.09] via-slate-100 to-[#0d4a85]/[0.04]"
                                />
                            </div>

                            {/* Form Status, Countdown & CTA Slot */}
                            <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-7 lg:p-10">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <Bone
                                        tone="brand"
                                        className="h-6 w-32 rounded-full"
                                    />
                                    <Bone
                                        tone="soft"
                                        className="h-6 w-24 rounded-full"
                                    />
                                </div>

                                <Bone className="mt-5 h-8 w-4/5 max-w-md rounded-xl sm:h-9" />
                                <div className="mt-3 space-y-2">
                                    <Bone className="h-4 w-full max-w-lg rounded" />
                                    <Bone className="h-4 w-5/6 max-w-md rounded" />
                                </div>

                                {/* Countdown Boxes */}
                                <div className="mt-6 grid grid-cols-4 gap-2.5 sm:max-w-md sm:gap-3">
                                    {countdownSlots.map((slot) => (
                                        <div
                                            key={slot}
                                            className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50/80 px-2 py-3 sm:py-4"
                                        >
                                            <Bone
                                                tone="brand"
                                                className="h-6 w-8 rounded-md sm:h-7 sm:w-10"
                                            />
                                            <Bone className="mt-2 h-2.5 w-10 rounded" />
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-7 flex flex-wrap items-center gap-3">
                                    <Bone
                                        tone="brand"
                                        className="h-11 w-44 rounded-full"
                                    />
                                    <Bone className="h-4 w-36 rounded" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. Who We Are & CountStats Skeleton */}
            <section className="bg-white py-16 sm:py-20 lg:py-24">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-16">
                        <div className="lg:col-span-6">
                            <Bone
                                tone="brand"
                                className="h-6 w-28 rounded-full"
                            />
                            <div className="mt-5 space-y-2.5">
                                <Bone className="h-8 w-11/12 rounded-xl sm:h-9" />
                                <Bone className="h-8 w-2/3 rounded-xl sm:h-9" />
                            </div>
                            <div className="mt-5 space-y-2.5">
                                <Bone className="h-4 w-full rounded" />
                                <Bone className="h-4 w-11/12 rounded" />
                                <Bone className="h-4 w-4/5 rounded" />
                            </div>
                            <div className="mt-4 space-y-2.5">
                                <Bone className="h-4 w-full rounded" />
                                <Bone className="h-4 w-10/12 rounded" />
                                <Bone className="h-4 w-3/5 rounded" />
                            </div>
                        </div>

                        <div className="lg:col-span-6">
                            <div className="mb-5 flex items-center gap-3">
                                <Bone tone="brand" className="h-px w-8" />
                                <Bone
                                    tone="brand"
                                    className="h-3.5 w-32 rounded"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {countStatItems.map((item) => (
                                    <div
                                        key={item}
                                        className="rounded-2xl border border-slate-200 bg-slate-50/75 p-5 sm:p-6"
                                    >
                                        <Bone
                                            tone="brand"
                                            className="h-9 w-9 rounded-xl"
                                        />
                                        <Bone
                                            tone="brand"
                                            className="mt-4 h-8 w-20 rounded-lg sm:h-9"
                                        />
                                        <Bone className="mt-2 h-3.5 w-28 max-w-full rounded" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. What We Do Skeleton */}
            <section className="border-y border-slate-200 bg-slate-50 py-16 sm:py-20 lg:py-24">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-6 border-b border-slate-200 pb-10 lg:grid-cols-12 lg:items-end">
                        <div className="lg:col-span-7">
                            <Bone
                                tone="brand"
                                className="h-6 w-28 rounded-full"
                            />
                            <Bone className="mt-5 h-9 w-72 max-w-full rounded-xl" />
                        </div>
                        <div className="space-y-2 lg:col-span-5 lg:border-l-2 lg:border-[#0d4a85]/15 lg:pl-7">
                            <Bone className="h-4 w-full rounded" />
                            <Bone className="h-4 w-3/4 rounded" />
                        </div>
                    </div>

                    <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        {areaItems.map((item) => (
                            <div
                                key={item}
                                className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <Bone
                                        tone="brand"
                                        className="h-12 w-12 shrink-0 rounded-xl"
                                    />
                                    <Bone
                                        tone="soft"
                                        className="h-4 w-6 rounded"
                                    />
                                </div>

                                <Bone className="mt-7 h-5 w-3/4 rounded-md" />
                                <div className="mt-3 space-y-2">
                                    <Bone className="h-3.5 w-full rounded" />
                                    <Bone className="h-3.5 w-11/12 rounded" />
                                    <Bone className="h-3.5 w-2/3 rounded" />
                                </div>

                                <div className="mt-auto border-t border-slate-100 pt-4">
                                    <Bone
                                        tone="brand"
                                        className="h-3 w-28 rounded"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 5. Our People Skeleton (2 alternating stories) */}
            <section className="bg-white py-16 sm:py-20 lg:py-24">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="max-w-2xl">
                        <Bone tone="brand" className="h-6 w-28 rounded-full" />
                        <Bone className="mt-5 h-9 w-80 max-w-full rounded-xl" />
                    </div>

                    <div className="mt-12 space-y-16 lg:mt-14 lg:space-y-24">
                        {storyItems.map((item, i) => (
                            <div
                                key={item}
                                className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14 xl:gap-16"
                            >
                                <div
                                    className={`lg:col-span-6 ${i % 2 ? "lg:order-2" : ""
                                        }`}
                                >
                                    <Bone
                                        tone="soft"
                                        className="aspect-[16/11] w-full rounded-3xl border border-slate-200 bg-gradient-to-br from-[#0d4a85]/[0.07] via-slate-100 to-[#0d4a85]/[0.03]"
                                    />
                                </div>

                                <div className="lg:col-span-6">
                                    <div className="flex items-center gap-2.5">
                                        <Bone
                                            tone="brand"
                                            className="h-3.5 w-6 rounded"
                                        />
                                        <Bone
                                            tone="brand"
                                            className="h-px w-6"
                                        />
                                        <Bone
                                            tone="brand"
                                            className="h-3.5 w-28 rounded"
                                        />
                                    </div>

                                    <Bone className="mt-4 h-8 w-3/5 rounded-xl" />
                                    <div className="mt-4 space-y-2.5">
                                        <Bone className="h-4 w-full rounded" />
                                        <Bone className="h-4 w-full rounded" />
                                        <Bone className="h-4 w-11/12 rounded" />
                                        <Bone className="h-4 w-3/4 rounded" />
                                    </div>

                                    <div className="mt-7 flex flex-wrap gap-2 border-t border-slate-100 pt-6">
                                        <Bone
                                            tone="brand"
                                            className="h-7 w-24 rounded-full"
                                        />
                                        <Bone
                                            tone="brand"
                                            className="h-7 w-20 rounded-full"
                                        />
                                        <Bone
                                            tone="brand"
                                            className="h-7 w-28 rounded-full"
                                        />
                                        <Bone
                                            tone="brand"
                                            className="h-7 w-32 rounded-full"
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 6. Joining Steps Skeleton (4 steps on subtle dot grid) */}
            <section className="relative overflow-hidden border-y border-slate-200 bg-slate-50 py-16 sm:py-20 lg:py-24">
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
                    <div className="mx-auto max-w-2xl text-center">
                        <Bone
                            tone="brand"
                            className="mx-auto h-6 w-32 rounded-full"
                        />
                        <Bone className="mx-auto mt-5 h-9 w-64 max-w-full rounded-xl" />
                        <Bone className="mx-auto mt-4 h-4 w-4/5 max-w-md rounded" />
                    </div>

                    <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-6">
                        {stepItems.map((item, i) => (
                            <div
                                key={item}
                                className="relative flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:p-6"
                            >
                                <Bone
                                    tone="brand"
                                    className="h-12 w-12 rounded-xl"
                                />
                                <Bone
                                    tone="brand"
                                    className="mt-6 h-3 w-16 rounded"
                                />
                                <Bone className="mt-2.5 h-5 w-1/2 rounded-md" />
                                <div className="mt-2.5 space-y-2">
                                    <Bone className="h-3.5 w-full rounded" />
                                    <Bone className="h-3.5 w-5/6 rounded" />
                                </div>

                                {i < stepItems.length - 1 && (
                                    <span
                                        aria-hidden="true"
                                        className="-right-3 top-11 z-10 hidden h-6 w-6 -translate-y-1/2 translate-x-1/2 rounded-full border border-slate-200 bg-white shadow-sm lg:absolute lg:block xl:top-12"
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 7. FAQ Skeleton */}
            <section className="bg-white py-16 sm:py-20 lg:py-24">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-16">
                        <div className="lg:col-span-4">
                            <Bone
                                tone="brand"
                                className="h-6 w-16 rounded-full"
                            />
                            <div className="mt-5 space-y-2.5">
                                <Bone className="h-8 w-4/5 rounded-xl sm:h-9" />
                                <Bone className="h-8 w-1/2 rounded-xl sm:h-9" />
                            </div>
                            <div className="mt-4 space-y-2">
                                <Bone className="h-4 w-full rounded" />
                                <Bone className="h-4 w-3/4 rounded" />
                            </div>

                            <div className="mt-7 border-t border-slate-200 pt-6">
                                <Bone
                                    tone="brand"
                                    className="h-10 w-36 rounded-full"
                                />
                                <div className="mt-4 space-y-1.5">
                                    <Bone className="h-3 w-full rounded" />
                                    <Bone className="h-3 w-4/5 rounded" />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3 lg:col-span-8">
                            {faqItems.map((item, idx) => (
                                <div
                                    key={item}
                                    className={`rounded-2xl border border-slate-200 p-5 ${idx === 0
                                            ? "bg-slate-50/50 shadow-sm"
                                            : "bg-white"
                                        }`}
                                >
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex min-w-0 flex-1 items-center gap-3.5">
                                            <Bone
                                                tone="brand"
                                                className="h-3.5 w-6 shrink-0 rounded"
                                            />
                                            <Bone className="h-4 w-3/4 max-w-md rounded" />
                                        </div>
                                        <Bone
                                            tone="soft"
                                            className="h-4 w-4 shrink-0 rounded"
                                        />
                                    </div>

                                    {idx === 0 && (
                                        <div className="mt-4 space-y-2 border-t border-slate-200/70 pl-9 pt-3.5">
                                            <Bone className="h-3.5 w-full rounded" />
                                            <Bone className="h-3.5 w-11/12 rounded" />
                                            <Bone className="h-3.5 w-2/3 rounded" />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* 8. Pre-footer Stats & CTA Card Skeleton */}
            <section className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50/70 sm:grid-cols-4">
                            {preFooterItems.map((item, idx) => (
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
                                    <Bone className="mt-2 h-3 w-28 max-w-full rounded" />
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col items-center px-6 py-10 text-center sm:px-10 sm:py-12">
                            <Bone
                                tone="brand"
                                className="h-3 w-36 rounded-full"
                            />
                            <Bone className="mt-4 h-7 w-4/5 max-w-lg rounded-xl sm:h-8" />
                            <div className="mt-3 flex w-full max-w-md flex-col items-center space-y-2">
                                <Bone className="h-4 w-full rounded" />
                                <Bone className="h-4 w-3/4 rounded" />
                            </div>
                            <Bone
                                tone="brand"
                                className="mt-8 h-10 w-36 rounded-full"
                            />
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
