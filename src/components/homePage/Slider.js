"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowUp,
    Building2,
    ChevronLeft,
    ChevronRight,
    Pause,
    Play,
} from "lucide-react";

const AUTOPLAY_DELAY_MS = 5500;
const TRANSITION_SPEED_MS = 1100;
const SWIPE_THRESHOLD_PX = 50;

const HERO_KEYFRAMES = `
@keyframes bbcHeroProgress {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
}
@keyframes bbcHeroFadeInA {
    from { opacity: 0; }
    to { opacity: 1; }
}
@keyframes bbcHeroFadeInB {
    from { opacity: 0; }
    to { opacity: 1; }
}
@keyframes bbcHeroZoomOutA {
    from { transform: scale(1.06); }
    to { transform: scale(1); }
}
@keyframes bbcHeroZoomOutB {
    from { transform: scale(1.06); }
    to { transform: scale(1); }
}
.bbc-hero-fade-a {
    animation: bbcHeroFadeInA ${TRANSITION_SPEED_MS}ms ease-in-out forwards;
}
.bbc-hero-fade-b {
    animation: bbcHeroFadeInB ${TRANSITION_SPEED_MS}ms ease-in-out forwards;
}
.bbc-hero-zoom-a {
    animation: bbcHeroZoomOutA 7500ms ease-out forwards;
}
.bbc-hero-zoom-b {
    animation: bbcHeroZoomOutB 7500ms ease-out forwards;
}
@media (prefers-reduced-motion: reduce) {
    .bbc-hero-fade-a,
    .bbc-hero-fade-b {
        animation: none !important;
        opacity: 1 !important;
    }
    .bbc-hero-zoom-a,
    .bbc-hero-zoom-b {
        animation: none !important;
        transform: scale(1) !important;
    }
}
`;

const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#072b4f]";

const formatIndex = (num) => String(num).padStart(2, "0");

export default function HeroSlider({ initialSlides = [] }) {
    const slides = Array.isArray(initialSlides) ? initialSlides : [];
    const hasSlides = slides.length > 0;
    const hasMultipleSlides = slides.length > 1;
    const slidesKey = slides
        .map((slide) => slide.id || slide.imageUrl)
        .join("|");

    const [slideState, setSlideState] = useState({
        active: 0,
        previous: null,
        run: 1,
        runs: { 0: 1 },
    });
    const [isPaused, setIsPaused] = useState(false);
    const [isTabHidden, setIsTabHidden] = useState(false);

    const remainingMsRef = useRef(AUTOPLAY_DELAY_MS);
    const startedAtRef = useRef(null);
    const lastRunRef = useRef(1);
    const touchStartRef = useRef(null);

    const activeIndex = hasSlides ? slideState.active % slides.length : 0;
    const previousIndex =
        hasSlides &&
            slideState.previous !== null &&
            slideState.previous % slides.length !== activeIndex
            ? slideState.previous % slides.length
            : null;
    const activeSlide = hasSlides ? slides[activeIndex] : null;
    const effectivelyPaused = isPaused || isTabHidden;

    // Pause timer & animations cleanly when the browser tab is hidden
    useEffect(() => {
        const handleVisibilityChange = () => {
            setIsTabHidden(document.hidden);
        };

        handleVisibilityChange();
        document.addEventListener("visibilitychange", handleVisibilityChange);
        return () => {
            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange
            );
        };
    }, []);

    // Single source-of-truth autoplay timer (synced with progress bar & pause state)
    useEffect(() => {
        if (!hasMultipleSlides) return;

        if (lastRunRef.current !== slideState.run) {
            lastRunRef.current = slideState.run;
            remainingMsRef.current = AUTOPLAY_DELAY_MS;
        }

        if (effectivelyPaused) return;

        const waitMs = Math.max(remainingMsRef.current, 50);
        startedAtRef.current = Date.now();

        const timerId = setTimeout(() => {
            remainingMsRef.current = AUTOPLAY_DELAY_MS;
            startedAtRef.current = null;
            setSlideState((prev) => {
                const current = prev.active % slides.length;
                const next = (current + 1) % slides.length;
                return {
                    active: next,
                    previous: current,
                    run: prev.run + 1,
                    runs: {
                        ...prev.runs,
                        [next]: (prev.runs[next] || 0) + 1,
                    },
                };
            });
        }, waitMs);

        return () => {
            clearTimeout(timerId);
            if (startedAtRef.current !== null) {
                const elapsed = Date.now() - startedAtRef.current;
                remainingMsRef.current = Math.max(
                    0,
                    remainingMsRef.current - elapsed
                );
                startedAtRef.current = null;
            }
        };
    }, [hasMultipleSlides, slides.length, slideState.run, effectivelyPaused]);

    const goToSlide = (targetIndex) => {
        if (!hasMultipleSlides) return;
        setSlideState((prev) => {
            const current = prev.active % slides.length;
            const next = (targetIndex + slides.length) % slides.length;
            if (next === current) return prev;
            return {
                active: next,
                previous: current,
                run: prev.run + 1,
                runs: {
                    ...prev.runs,
                    [next]: (prev.runs[next] || 0) + 1,
                },
            };
        });
    };

    const shiftSlide = (delta) => {
        if (!hasMultipleSlides) return;
        setSlideState((prev) => {
            const current = prev.active % slides.length;
            const next = (current + delta + slides.length) % slides.length;
            if (next === current) return prev;
            return {
                active: next,
                previous: current,
                run: prev.run + 1,
                runs: {
                    ...prev.runs,
                    [next]: (prev.runs[next] || 0) + 1,
                },
            };
        });
    };

    const handlePrev = () => shiftSlide(-1);
    const handleNext = () => shiftSlide(1);

    const handleTogglePause = () => {
        setIsPaused((prev) => !prev);
    };

    const handleTouchStart = (event) => {
        if (!hasMultipleSlides) return;
        const touch = event.touches[0];
        if (!touch) return;
        touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    };

    const handleTouchEnd = (event) => {
        if (!hasMultipleSlides || !touchStartRef.current) return;
        const touch = event.changedTouches[0];
        const start = touchStartRef.current;
        touchStartRef.current = null;
        if (!touch) return;

        const dx = touch.clientX - start.x;
        const dy = touch.clientY - start.y;
        if (Math.abs(dx) > SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
            shiftSlide(dx < 0 ? 1 : -1);
        }
    };

    return (
        <section
            role="region"
            aria-roledescription="carousel"
            aria-label="BUFT Business Club hero highlights"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative isolate flex h-[calc(100svh-4.5rem)] min-h-[600px] max-h-[860px] w-full flex-col overflow-hidden bg-gradient-to-br from-[#072b4f] via-[#0d4a85] to-[#041428] text-white"
        >
            <style>{HERO_KEYFRAMES}</style>

            {/* Background Image Crossfade Stack */}
            {hasSlides && (
                <div className="absolute inset-0 z-0 overflow-hidden">
                    {slides.map((slide, i) => {
                        const isActive = i === activeIndex;
                        const isPrevious = i === previousIndex;
                        const runCount = slideState.runs[i] || 0;

                        const layerClass = isActive
                            ? slideState.run > 1
                                ? runCount % 2 === 1
                                    ? "z-[2] bbc-hero-fade-a"
                                    : "z-[2] bbc-hero-fade-b"
                                : "z-[2] opacity-100"
                            : isPrevious
                                ? "z-[1] opacity-100"
                                : "z-0 opacity-0 pointer-events-none";

                        const zoomClass =
                            runCount === 0
                                ? "scale-[1.06] motion-reduce:scale-100"
                                : runCount % 2 === 1
                                    ? "bbc-hero-zoom-a"
                                    : "bbc-hero-zoom-b";

                        return (
                            <div
                                key={slide.id || `${slide.imageUrl}-${i}`}
                                aria-hidden={!isActive}
                                className={`absolute inset-0 overflow-hidden ${layerClass}`}
                            >
                                <Image
                                    src={slide.imageUrl}
                                    alt={slide.alt || ""}
                                    fill
                                    sizes="100vw"
                                    unoptimized
                                    loading="eager"
                                    fetchPriority={i === 0 ? "high" : "auto"}
                                    style={
                                        runCount > 0
                                            ? {
                                                animationPlayState:
                                                    effectivelyPaused
                                                        ? "paused"
                                                        : "running",
                                            }
                                            : undefined
                                    }
                                    className={`object-cover object-center will-change-transform ${zoomClass}`}
                                />
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Directional scrims for sharp left-side readability while keeping photos bright on the right */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#041428]/90 via-[#072b4f]/65 to-[#072b4f]/20"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#041428]/85 via-transparent to-[#041428]/35"
            />

            {/* Decorative ring for brand depth */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-40 -top-40 z-[1] h-[30rem] w-[30rem] rounded-full border-[56px] border-white/[0.04]"
            />

            {/* Main Foreground Content */}
            <div className="container relative z-[2] mx-auto flex flex-1 flex-col justify-center px-4 pb-8 pt-12 sm:px-6 sm:pt-16 lg:px-8">
                <div className="max-w-3xl">
                    {/* Eyebrow Badge */}
                    <p className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/95 backdrop-blur-md sm:px-4 sm:tracking-[0.22em]">
                        <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-sky-300 motion-reduce:animate-none"
                        />
                        <span>BUFT Business Club</span>
                    </p>

                    {/* Headline */}
                    <h1 className="mt-6 text-balance text-4xl font-extrabold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-7xl">
                        Think Beyond.
                        <span className="mt-1 block bg-gradient-to-r from-sky-200 via-white to-sky-300 bg-clip-text text-transparent">
                            Lead With Vision.
                        </span>
                    </h1>

                    {/* Supporting Lead */}
                    <p className="mt-5 max-w-xl border-l-2 border-sky-300/60 pl-4 text-pretty text-sm leading-7 text-white/85 sm:pl-5 sm:text-base sm:leading-8 lg:text-lg">
                        Bridging classroom theory with entrepreneurship,
                        innovation, and industry leadership at BGMEA University
                        of Fashion &amp; Technology.
                    </p>

                    {/* Action Buttons */}
                    <div className="mt-8 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4">
                        <Link
                            href="/membership"
                            className={`group relative isolate inline-flex items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap rounded-full border-2 border-white bg-white py-1.5 pl-6 pr-1.5 text-sm font-semibold text-[#0d4a85] transition-colors duration-300 hover:border-white hover:text-white before:absolute before:-inset-[2px] before:-z-10 before:-translate-x-full before:bg-[#0d4a85] before:transition-transform before:duration-300 hover:before:translate-x-0 sm:text-base motion-reduce:before:transition-none ${focusRing}`}
                        >
                            <span>Join Us</span>
                            <ArrowUp
                                className="h-8 w-8 rotate-45 rounded-full bg-[#0d4a85] p-1.5 text-white transition-all duration-300 group-hover:rotate-90 group-hover:bg-white group-hover:text-[#0d4a85] motion-reduce:transform-none motion-reduce:transition-none"
                                aria-hidden="true"
                            />
                        </Link>

                        <Link
                            href="/about-us"
                            className={`inline-flex h-12 items-center justify-center rounded-full border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-md transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#0d4a85] sm:px-7 sm:text-base ${focusRing}`}
                        >
                            About BBC
                        </Link>
                    </div>
                </div>
            </div>

            {/* Bottom Architectural Dock: Club Name + Slide Progress Controls */}
            <div className="relative z-[2] border-t border-white/15 bg-[#041428]/40 backdrop-blur-md">
                <div className="container mx-auto flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    {/* Left: Club name or current slide caption */}
                    <div className="flex min-w-0 items-center gap-2.5 text-xs text-white/80 sm:text-sm">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/15 bg-white/10 text-sky-300">
                            <Building2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                            />
                        </span>
                        <p className="truncate font-medium">
                            {activeSlide?.alt
                                ? activeSlide.alt
                                : "BUFT Business Club"}
                        </p>
                    </div>

                    {/* Right: Counter, Interactive Progress Bars & Prev/Next/Pause */}
                    {hasMultipleSlides && (
                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                            {/* Tabular counter */}
                            <div
                                aria-live="polite"
                                className="shrink-0 font-mono text-xs font-semibold tabular-nums tracking-wider text-white/90"
                            >
                                <span>{formatIndex(activeIndex + 1)}</span>
                                <span className="mx-1.5 text-white/35">/</span>
                                <span className="text-white/55">
                                    {formatIndex(slides.length)}
                                </span>
                            </div>

                            {/* Clickable progress bar segments */}
                            <div
                                className="flex flex-1 items-center gap-2 sm:w-36 sm:flex-none md:w-44"
                                role="group"
                                aria-label="Choose hero slide"
                            >
                                {slides.map((slide, i) => {
                                    const isActive = i === activeIndex;
                                    return (
                                        <button
                                            key={slide.id || i}
                                            type="button"
                                            onClick={() => goToSlide(i)}
                                            aria-label={`Go to slide ${i + 1}`}
                                            aria-current={
                                                isActive ? "true" : undefined
                                            }
                                            className={`group relative h-6 flex-1 cursor-pointer ${focusRing} rounded-sm`}
                                        >
                                            <span className="block h-[3px] w-full overflow-hidden rounded-full bg-white/25 transition-colors group-hover:bg-white/40">
                                                {isActive && (
                                                    <span
                                                        key={`${slidesKey}-${slideState.run}`}
                                                        style={{
                                                            animation: `bbcHeroProgress ${AUTOPLAY_DELAY_MS}ms linear forwards`,
                                                            animationPlayState:
                                                                effectivelyPaused
                                                                    ? "paused"
                                                                    : "running",
                                                        }}
                                                        className="block h-full w-full origin-left bg-sky-300 motion-reduce:scale-x-100 motion-reduce:animate-none"
                                                    />
                                                )}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Arrow & Pause Controls */}
                            <div className="flex shrink-0 items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={handlePrev}
                                    aria-label="Previous slide"
                                    className={`grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:border-white hover:bg-white hover:text-[#0d4a85] ${focusRing}`}
                                >
                                    <ChevronLeft
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </button>

                                <button
                                    type="button"
                                    onClick={handleNext}
                                    aria-label="Next slide"
                                    className={`grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:border-white hover:bg-white hover:text-[#0d4a85] ${focusRing}`}
                                >
                                    <ChevronRight
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </button>

                                <button
                                    type="button"
                                    onClick={handleTogglePause}
                                    aria-label={
                                        isPaused
                                            ? "Play slideshow"
                                            : "Pause slideshow"
                                    }
                                    aria-pressed={isPaused}
                                    className={`grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:border-white hover:bg-white hover:text-[#0d4a85] ${focusRing}`}
                                >
                                    {isPaused ? (
                                        <Play
                                            className="h-3.5 w-3.5 translate-x-[0.5px]"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Pause
                                            className="h-3.5 w-3.5"
                                            aria-hidden="true"
                                        />
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
