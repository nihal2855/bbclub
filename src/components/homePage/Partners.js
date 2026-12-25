"use client";

import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { Handshake } from "lucide-react";
import "swiper/css";

function LogoRow({ items, reverse = false }) {
    // Repeat items enough times so wide screens stay filled during continuous looping
    const repeatCount = Math.max(3, Math.ceil(12 / items.length));
    const slides = Array.from({ length: repeatCount }, () => items).flat();
    const rowKey = `${reverse ? "rev" : "fwd"}-${items
        .map((item) => item.id || item.logo || item.name)
        .join("|")}`;

    return (
        <Swiper
            key={rowKey}
            modules={[Autoplay]}
            loop
            speed={4000}
            autoplay={{
                delay: 0,
                disableOnInteraction: false,
                reverseDirection: reverse,
            }}
            allowTouchMove={false}
            slidesPerView="auto"
            spaceBetween={16}
            className="[--swiper-wrapper-transition-timing-function:linear] [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
        >
            {slides.map((partner, index) => (
                <SwiperSlide
                    key={`${partner.id || partner.name}-${index}`}
                    className="!w-44 sm:!w-56"
                >
                    <div className="flex h-20 items-center justify-center rounded-full bg-[#0d4a85]/5 px-6 grayscale transition duration-300 hover:bg-[#0d4a85]/10 hover:grayscale-0">
                        {partner.logo ? (
                            <div className="relative h-12 w-full">
                                <Image
                                    src={partner.logo}
                                    alt={partner.name}
                                    fill
                                    sizes="224px"
                                    unoptimized
                                    loading="eager"
                                    className="object-contain"
                                />
                            </div>
                        ) : (
                            <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                <Handshake className="h-5 w-5" aria-hidden="true" />
                                {partner.name}
                            </span>
                        )}
                    </div>
                </SwiperSlide>
            ))}
        </Swiper>
    );
}

export default function Partners({ initialPartners = [] }) {
    const partners = Array.isArray(initialPartners) ? initialPartners : [];

    return (
        <section
            id="partners"
            aria-labelledby="partners-heading"
            className="overflow-hidden bg-white py-16 sm:py-20 lg:py-28"
        >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#0d4a85]/15 bg-[#0d4a85]/[0.05] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0d4a85]">
                        <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-[#0d4a85]"
                        />
                        Partners
                    </span>
                    <h2
                        id="partners-heading"
                        className="mt-4 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-4xl"
                    >
                        Our <span className="text-[#0d4a85]">Partners</span>
                    </h2>
                    <p className="mt-3 text-pretty text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                        Organizations that support BUFT Business Club.
                    </p>
                </div>
            </div>

            {partners.length > 0 ? (
                <div className="mt-10 space-y-4">
                    <LogoRow items={partners} />
                    <LogoRow items={[...partners].reverse()} reverse />
                </div>
            ) : (
                <div className="container mx-auto mt-10 px-4 sm:px-6 lg:px-8">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500">
                        No partners added yet.
                    </div>
                </div>
            )}
        </section>
    );
}
