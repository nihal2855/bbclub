"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";

const STORAGE_KEY = "bbc_home_popup_closed";
const CLOSE_ANIMATION_MS = 220;

function hasClosedInSession() {
    try {
        return window.sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
        return false;
    }
}

function markClosedInSession() {
    try {
        window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
        // Ignore storage errors in restricted browsing modes
    }
}

export default function Popup({ popup }) {
    const isEnabled = Boolean(popup?.isEnabled);
    const imageSrc = typeof popup?.image === "string" ? popup.image.trim() : "";
    const href = typeof popup?.href === "string" ? popup.href.trim() : "";
    const isExternal = Boolean(popup?.isExternal);

    const canShow = isEnabled && Boolean(imageSrc);

    const [isMounted, setIsMounted] = useState(false);
    const [isEntered, setIsEntered] = useState(false);
    const closeBtnRef = useRef(null);
    const closingRef = useRef(false);
    const closeTimerRef = useRef(null);

    const handleClose = useCallback(() => {
        if (closingRef.current) return;
        closingRef.current = true;
        markClosedInSession();
        setIsEntered(false);

        closeTimerRef.current = window.setTimeout(() => {
            setIsMounted(false);
            closingRef.current = false;
        }, CLOSE_ANIMATION_MS);
    }, []);

    const handleInternalLinkClick = useCallback(() => {
        markClosedInSession();
        setIsEntered(false);
        setIsMounted(false);
    }, []);

    useEffect(() => {
        return () => {
            if (closeTimerRef.current) {
                window.clearTimeout(closeTimerRef.current);
            }
        };
    }, []);

    // Show once per browser session until the user closes it or leaves the site
    useEffect(() => {
        if (!canShow || hasClosedInSession()) return;

        let innerRaf = 0;
        const outerRaf = window.requestAnimationFrame(() => {
            setIsMounted(true);
            innerRaf = window.requestAnimationFrame(() => {
                setIsEntered(true);
            });
        });

        return () => {
            window.cancelAnimationFrame(outerRaf);
            if (innerRaf) window.cancelAnimationFrame(innerRaf);
        };
    }, [canShow]);

    // Move keyboard focus to the close button on open
    useEffect(() => {
        if (isEntered) {
            closeBtnRef.current?.focus({ preventScroll: true });
        }
    }, [isEntered]);

    // Close on Escape and lock background scroll while open
    useEffect(() => {
        if (!isMounted) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                handleClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isMounted, handleClose]);

    if (!canShow || !isMounted) {
        return null;
    }

    const imageElement = (
        <Image
            src={imageSrc}
            alt="BUFT Business Club"
            width={1280}
            height={770}
            sizes="(max-width: 768px) 92vw, 768px"
            priority
            className={`block h-auto max-h-[78vh] w-auto max-w-[min(92vw,48rem)] object-contain ${href
                    ? "transition-transform duration-500 ease-out group-hover/img:scale-[1.015] motion-reduce:transform-none"
                    : ""
                }`}
        />
    );

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Popup"
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    handleClose();
                }
            }}
            className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#072b4f]/70 p-4 backdrop-blur-md transition-opacity duration-200 ease-out sm:p-6 motion-reduce:transition-none ${isEntered ? "opacity-100" : "opacity-0"
                }`}
        >
            <div
                className={`relative flex w-fit max-w-full flex-col gap-2.5 transition-all duration-200 ease-out motion-reduce:transform-none motion-reduce:transition-none ${isEntered
                        ? "translate-y-0 scale-100 opacity-100"
                        : "translate-y-2.5 scale-95 opacity-0"
                    }`}
            >
                {/* Floating close button — keeps the poster completely unobstructed */}
                <div className="flex justify-end">
                    <button
                        ref={closeBtnRef}
                        type="button"
                        onClick={handleClose}
                        aria-label="Close popup"
                        className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/85 bg-white text-xs font-semibold text-[#0d4a85] transition-colors duration-200 hover:border-sky-200 hover:bg-sky-100 active:bg-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#072b4f] sm:w-auto sm:px-3.5"
                    >
                        <X className="h-4 w-4" aria-hidden="true" />
                        <span className="hidden sm:inline">Close</span>
                    </button>
                </div>

                {/* Edge-to-edge poster frame */}
                <div className="overflow-hidden rounded-2xl border border-white/25 bg-white sm:rounded-3xl">
                    {href ? (
                        isExternal ? (
                            <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={handleClose}
                                className="group/img block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0d4a85]"
                            >
                                {imageElement}
                                <span className="sr-only">
                                    Open link in a new tab
                                </span>
                            </a>
                        ) : (
                            <Link
                                href={href}
                                onClick={handleInternalLinkClick}
                                className="group/img block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0d4a85]"
                            >
                                {imageElement}
                            </Link>
                        )
                    ) : (
                        imageElement
                    )}
                </div>
            </div>
        </div>
    );
}
