"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowUp, ArrowUpRight } from "lucide-react";

const BRAND = "#0d4a85";

export default function Navbar() {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);

    const closeMenu = () => setOpen(false);
    const toggleMenu = () => setOpen((prev) => !prev);

    const menuItems = [
        { name: "Home", href: "/" },
        { name: "About Us", href: "/about-us" },
        { name: "Events", href: "/events" },
        { name: "Executive Board", href: "/executive-board" },
        { name: "Faculty Advisor", href: "/faculty-advisor" },
        { name: "Membership", href: "/membership" },
    ];

    // Close the menu whenever the route changes
    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    // Lock background scroll and close on Escape while open
    useEffect(() => {
        if (!open) return;

        const onKeyDown = (e) => {
            if (e.key === "Escape") setOpen(false);
        };

        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
        };
    }, [open]);

    // Desktop link styles (unchanged)
    const desktopLinkClass = (href) =>
        [
            "block whitespace-nowrap px-4 py-2 lg:px-2 xl:px-4 text-[15px] font-bold tracking-wide transition-colors duration-200",
            "hover:text-[#0d4a85] focus-visible:text-[#0d4a85] hover:underline",
            pathname === href
                ? "text-[#0d4a85] line-through decoration-2 decoration-[#0d4a85]"
                : "text-gray-600",
        ].join(" ");

    const desktopJoinButton = (

        <Link
            href="/membership"
            onClick={closeMenu}
            className="group relative isolate inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full border-2 border-[#0d4a85] bg-[#0d4a85] py-1 pl-5 pr-1.5 text-base font-semibold text-white transition-colors duration-500 hover:text-[#0d4a85] before:absolute before:-inset-[2px] before:-z-10 before:-translate-x-full before:bg-white before:transition-transform before:duration-500 hover:before:translate-x-0"
        >
            Become a Member
            <ArrowUp
                className="h-8 w-8 rotate-45 rounded-full bg-white p-1.5 text-[#0d4a85] transition-all duration-300 group-hover:rotate-90 group-hover:bg-[#0d4a85] group-hover:text-white"
                aria-hidden="true"
            />
        </Link>

    );

    return (
        <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white">
            <div className="container mx-auto px-4">
                <nav className="flex h-16 items-center justify-between lg:h-auto lg:min-h-16 lg:py-2">

                    {/* Logo */}
                    <Link
                        href="/"
                        onClick={closeMenu}
                        className="flex shrink-0 items-center"
                    >
                        <Image
                            src="/Main_Logo.png"
                            alt="Brand Logo"
                            width={110}
                            height={35}
                            className="h-12 w-auto object-contain lg:hidden"
                            priority
                        />
                        <Image
                            src="/Main_Logo.png"
                            alt="Brand Logo"
                            width={130}
                            height={40}
                            className="hidden h-20 w-auto object-contain lg:block"
                            priority
                        />
                    </Link>

                    {/* Desktop Menu */}
                    <ul className="hidden items-center lg:flex xl:gap-2">
                        {menuItems.map((item) => (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    onClick={closeMenu}
                                    className={desktopLinkClass(item.href)}
                                    aria-current={pathname === item.href ? "page" : undefined}
                                >
                                    {item.name}
                                </Link>
                            </li>
                        ))}
                    </ul>

                    {/* Desktop Join Button */}
                    <div className="hidden shrink-0 lg:block">
                        {desktopJoinButton}
                    </div>

                    {/* Mobile Toggle (animated hamburger → X) */}
                    <button
                        type="button"
                        onClick={toggleMenu}
                        className="relative h-11 w-11 shrink-0 rounded-full text-[#0d4a85] transition-colors duration-200 hover:bg-[#0d4a85]/10 active:bg-[#0d4a85]/15 lg:hidden"
                        aria-label={open ? "Close menu" : "Open menu"}
                        aria-expanded={open}
                        aria-controls="mobile-menu"
                    >
                        <span
                            className={`absolute left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-current transition-all duration-300 ${open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-[14px]"
                                }`}
                        />
                        <span
                            className={`absolute left-1/2 top-1/2 h-0.5 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current transition-all duration-300 ${open ? "scale-x-0 opacity-0" : "opacity-100"
                                }`}
                        />
                        <span
                            className={`absolute left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-current transition-all duration-300 ${open ? "top-1/2 -translate-y-1/2 -rotate-45" : "top-[26px]"
                                }`}
                        />
                    </button>
                </nav>
            </div>

            {/* Mobile Menu Panel */}
            <div
                id="mobile-menu"
                aria-hidden={!open}
                className={`fixed inset-x-0 bottom-0 top-16 z-40 flex flex-col bg-white transition-all duration-300 ease-out lg:hidden ${open
                    ? "visible opacity-100"
                    : "invisible pointer-events-none opacity-0"
                    }`}
            >
                <nav className="flex-1 overflow-y-auto px-5 pt-4">
                    <ul>
                        {menuItems.map((item, index) => {
                            const active = pathname === item.href;
                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        onClick={closeMenu}
                                        aria-current={active ? "page" : undefined}
                                        style={{
                                            transitionDelay: open ? `${index * 40 + 80}ms` : "0ms",
                                        }}
                                        className={`group flex items-center justify-between border-b border-gray-100 py-4 transition-all duration-300 ${open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
                                            } ${active
                                                ? "text-[#0d4a85]"
                                                : "text-gray-800 hover:text-[#0d4a85]"
                                            }`}
                                    >
                                        <span className="flex items-baseline gap-3">
                                            <span className="text-xs font-medium tabular-nums text-gray-400">
                                                {String(index + 1).padStart(2, "0")}
                                            </span>
                                            <span className="text-2xl font-semibold tracking-tight">
                                                {item.name}
                                            </span>
                                        </span>

                                        {active ? (
                                            <span
                                                className="h-2.5 w-2.5 rounded-full"
                                                style={{ backgroundColor: BRAND }}
                                                aria-hidden="true"
                                            />
                                        ) : (
                                            <ArrowUpRight
                                                className="h-5 w-5 text-gray-300 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0d4a85]"
                                                aria-hidden="true"
                                            />
                                        )}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                {/* Mobile Join CTA */}
                <div
                    className={`border-t border-gray-100 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 transition-all duration-300 ${open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
                        }`}
                    style={{ transitionDelay: open ? `${menuItems.length * 40 + 80}ms` : "0ms" }}
                >
                    <Link
                        href="/membership"
                        onClick={closeMenu}
                        className="flex w-full items-center justify-between rounded-full bg-[#0d4a85] py-1.5 pl-6 pr-2 text-lg font-semibold text-white transition-transform duration-200 active:scale-[0.98]"
                    >
                        Become a Member
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0d4a85]">
                            <ArrowUpRight className="h-6 w-6" aria-hidden="true" />
                        </span>
                    </Link>
                </div>
            </div>
        </header>
    );
}