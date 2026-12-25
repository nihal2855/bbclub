"use client";

import { useEffect, useState } from "react";
import CountUp from "react-countup";

const stats = [
    {
        value: 2015,
        start: 2000,
        label: "Established",
        detail: "20 April 2015",
    },
    {
        value: "All",
        label: "Departments",
        detail: "Open to BUFT students",
    },
    {
        value: 6,
        label: "Mission Pillars",
        detail: "Core focus areas",
    },
    {
        value: 4,
        label: "Core Values",
        detail: "Guiding principles",
    },
];

export default function CountStats() {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <dl className="grid grid-cols-2 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            {stats.map((s, idx) => (
                <div
                    key={s.label}
                    className={`border-slate-200 px-6 py-8 text-center transition-colors duration-200 hover:bg-slate-50/80 sm:px-8 sm:py-10 ${idx < 2 ? "border-b" : ""
                        } ${idx % 2 === 0 ? "border-r" : ""}`}
                >
                    <dd className="text-3xl font-bold leading-none tabular-nums tracking-tight text-[#0d4a85] sm:text-5xl">
                        {typeof s.value === "number" ? (
                            mounted ? (
                                <CountUp
                                    start={s.start ?? 0}
                                    end={s.value}
                                    suffix={s.suffix ?? ""}
                                    separator=""
                                    duration={2.2}
                                    enableScrollSpy
                                    scrollSpyOnce
                                >
                                    {({ countUpRef }) => <span ref={countUpRef} />}
                                </CountUp>
                            ) : (
                                <span>
                                    {s.start ?? 0}
                                    {s.suffix ?? ""}
                                </span>
                            )
                        ) : (
                            <span>{s.value}</span>
                        )}
                    </dd>
                    <dt className="mt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-600 sm:text-xs">
                        {s.label}
                        <span className="mt-1 block text-xs font-normal normal-case tracking-normal text-slate-400">
                            {s.detail}
                        </span>
                    </dt>
                </div>
            ))}
        </dl>
    );
}
