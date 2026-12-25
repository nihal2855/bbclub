export default function DashboardLoading() {
    return (
        <main
            className="container mx-auto px-4 py-10 sm:px-6"
            role="status"
            aria-busy="true"
            aria-label="Loading dashboard"
        >
            <span className="sr-only">Loading dashboard...</span>

            {/* Header skeleton */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div className="w-full max-w-lg space-y-2.5">
                    <div className="skeleton h-8 w-64 max-w-full rounded-lg" />
                    <div className="skeleton h-4 w-full max-w-md rounded" />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="skeleton h-9 w-36 rounded-lg" />
                    <div className="skeleton h-9 w-32 rounded-lg" />
                </div>
            </div>

            {/* Cloud Usage section skeleton */}
            <section className="mt-8" aria-hidden="true">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                        <div className="skeleton h-5 w-5 rounded" />
                        <div className="skeleton h-5 w-28 rounded" />
                        <div className="skeleton h-5 w-20 rounded-full" />
                    </div>
                    <div className="skeleton h-8 w-28 rounded-lg" />
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    {/* ImageKit card skeleton */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="skeleton h-10 w-10 shrink-0 rounded-xl" />
                                <div className="space-y-1.5">
                                    <div className="skeleton h-4 w-20 rounded" />
                                    <div className="skeleton h-3 w-36 rounded" />
                                </div>
                            </div>
                            <div className="skeleton h-3.5 w-16 rounded" />
                        </div>

                        <div className="mt-4 space-y-4">
                            {[0, 1].map((i) => (
                                <div key={i} className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="skeleton h-3 w-28 rounded" />
                                        <div className="skeleton h-3 w-24 rounded" />
                                    </div>
                                    <div className="skeleton h-2 w-full rounded-full" />
                                </div>
                            ))}

                            <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-4">
                                {[0, 1, 2].map((i) => (
                                    <div
                                        key={i}
                                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
                                    >
                                        <div className="skeleton h-2.5 w-14 rounded" />
                                        <div className="skeleton mt-2 h-4 w-12 rounded" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Firebase Firestore card skeleton */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="skeleton h-10 w-10 shrink-0 rounded-xl" />
                                <div className="space-y-1.5">
                                    <div className="skeleton h-4 w-32 rounded" />
                                    <div className="skeleton h-3 w-40 rounded" />
                                </div>
                            </div>
                            <div className="skeleton h-3.5 w-16 rounded" />
                        </div>

                        <div className="mt-4 space-y-4">
                            {[0, 1, 2].map((i) => (
                                <div key={i} className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="skeleton h-3 w-28 rounded" />
                                        <div className="skeleton h-3 w-24 rounded" />
                                    </div>
                                    <div className="skeleton h-2 w-full rounded-full" />
                                </div>
                            ))}

                            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                                <div className="skeleton h-3 w-40 rounded" />
                                <div className="skeleton h-4 w-12 rounded" />
                            </div>
                            <div className="skeleton h-2.5 w-3/4 rounded" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Access section skeleton */}
            <section className="mt-8" aria-hidden="true">
                <div className="mb-4 flex items-center justify-between">
                    <div className="skeleton h-5 w-28 rounded" />
                    <div className="skeleton h-6 w-16 rounded-full" />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {Array.from({ length: 8 }).map((_, idx) => (
                        <div
                            key={idx}
                            className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="skeleton h-11 w-11 shrink-0 rounded-xl" />
                                <div className="flex flex-col items-end gap-1.5">
                                    <div className="skeleton h-6 w-10 rounded-md" />
                                    <div className="skeleton h-2.5 w-12 rounded" />
                                </div>
                            </div>

                            <div className="skeleton mt-4 h-4 w-28 rounded" />
                            <div className="mt-2 space-y-1.5">
                                <div className="skeleton h-3 w-full rounded" />
                                <div className="skeleton h-3 w-4/5 rounded" />
                            </div>

                            <div className="mt-5 border-t border-slate-100 pt-3">
                                <div className="skeleton h-3 w-24 rounded" />
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
}
