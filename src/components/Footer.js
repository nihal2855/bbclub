import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin } from "lucide-react";
import { FaFacebookF } from "react-icons/fa";

const quickLinks = [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about-us" },
    { label: "Events", href: "/events" },
    { label: "Membership", href: "/membership" },
];

const organization = [
    { label: "Executive Board", href: "/executive-board" },
    { label: "Faculty Advisors", href: "/faculty-advisor" },
    { label: "Contact Us", href: "/contact" },
];

const contacts = [
    {
        label: "Email",
        value: "businessclubbuft@gmail.com",
        href: "mailto:businessclubbuft@gmail.com",
        Icon: Mail,
    },
    {
        label: "Address",
        value: "V9P6+284, Nishatnagar, Turag, Dhaka 1230, Bangladesh",
        href: "https://maps.app.goo.gl/m2n5gJkgienS8XMw9",
        external: true,
        Icon: MapPin,
    },
];

const socials = [
    {
        label: "Facebook",
        href: "https://www.facebook.com/BUFTBusinessClub",
        Icon: FaFacebookF,
    },
];

const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071a2e]";

// Expand underline on hover
const underlineLink =
    "relative w-fit text-white/70 transition-colors duration-200 hover:text-white after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-0 after:bg-sky-300 after:transition-all after:duration-300 hover:after:w-full motion-reduce:after:transition-none";

function ColumnTitle({ children }) {
    return (
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
            {children}
        </h3>
    );
}

function LinkColumn({ title, links }) {
    return (
        <nav aria-label={title}>
            <ColumnTitle>{title}</ColumnTitle>
            <ul className="mt-5 flex flex-col gap-3 text-sm">
                {links.map((item) => (
                    <li key={item.href} className="flex">
                        <Link
                            href={item.href}
                            className={`${underlineLink} ${focusRing} rounded-sm`}
                        >
                            {item.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

export default function Footer() {
    return (
        <footer className="relative overflow-hidden bg-gradient-to-b from-[#0a2540] to-[#06131f] text-white">
            {/* Decorative top glow line and large ring */}
            <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/70 to-transparent"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border-[48px] border-white/[0.03]"
            />

            <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid gap-12 py-16 lg:grid-cols-12 lg:gap-8">
                    {/* Brand */}
                    <div className="lg:col-span-4">
                        <Link
                            href="/"
                            className={`inline-flex items-center gap-3 rounded-lg ${focusRing}`}
                        >
                            <Image
                                src="/Main_Logo.png"
                                alt="BUFT Business Club Logo"
                                width={260}
                                height={80}
                                className="block h-14 w-auto max-w-full object-contain sm:h-16 lg:h-20"
                                priority
                            />
                        </Link>

                        <p className="mt-4 text-2xl font-light leading-snug">
                            Think Beyond.{" "}
                            <span className="font-semibold text-sky-300">
                                Lead With Vision.
                            </span>
                        </p>
                        <p className="mt-4 max-w-sm text-sm leading-7 text-white/65">
                            We connect student ambition with industry expertise,
                            helping members build valuable networks, learn from
                            leaders and collaborate on business projects with
                            impact.
                        </p>

                        <ul className="mt-7 flex gap-3">
                            {socials.map(({ label, href, Icon }) => (
                                <li key={label}>
                                    <a
                                        href={href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={label}
                                        className={`flex h-11 w-11 items-center justify-center rounded-full text-white ring-1 ring-white/20 transition-colors duration-200 hover:bg-white hover:text-[#0d4a85] ${focusRing}`}
                                    >
                                        <Icon
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Links */}
                    <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 sm:gap-10 lg:col-span-8 lg:pl-12">
                        <LinkColumn title="Quick Links" links={quickLinks} />
                        <LinkColumn title="Organization" links={organization} />

                        <div className="col-span-2 sm:col-span-1">
                            <ColumnTitle>Contact Us</ColumnTitle>
                            <ul className="mt-5 flex flex-col gap-5">
                                {contacts.map(
                                    ({ label, value, href, external, Icon }) => (
                                        <li
                                            key={label}
                                            className="flex items-start gap-3"
                                        >
                                            <Icon
                                                className="mt-0.5 h-5 w-5 shrink-0 text-sky-300"
                                                aria-hidden="true"
                                            />
                                            <div className="min-w-0">
                                                <p className="text-xs uppercase tracking-wider text-white/45">
                                                    {label}
                                                </p>
                                                {href ? (
                                                    <a
                                                        href={href}
                                                        {...(external
                                                            ? {
                                                                target: "_blank",
                                                                rel: "noopener noreferrer",
                                                            }
                                                            : {})}
                                                        className={`mt-1 inline-block text-sm text-white/90 transition-colors hover:text-sky-300 ${external
                                                            ? "break-words leading-6"
                                                            : "break-all"
                                                            } ${focusRing} rounded-sm`}
                                                    >
                                                        {value}
                                                    </a>
                                                ) : (
                                                    <p className="mt-1 text-sm leading-6 text-white/90">
                                                        {value}
                                                    </p>
                                                )}
                                            </div>
                                        </li>
                                    )
                                )}
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Bottom bar: copyright, Privacy, Terms, and developer credit on one line (large screens) */}
                <div className="flex flex-col items-center gap-4 border-t border-white/10 py-6 text-sm text-white/60 lg:flex-row lg:justify-between">
                    <p className="text-center">
                        &copy; {new Date().getFullYear()} BUFT Business Club.
                        All rights reserved.
                    </p>

                    {/* Stacked and centered on mobile, single line on large screens */}
                    <div className="flex flex-col items-center gap-3 text-center lg:flex-row lg:gap-4">
                        <div className="flex items-center gap-4">
                            <Link
                                href="/privacy-policy"
                                className={`${underlineLink} ${focusRing} rounded-sm`}
                            >
                                Privacy Policy
                            </Link>
                            <span
                                aria-hidden="true"
                                className="h-3.5 w-px bg-white/20"
                            />
                            <Link
                                href="/terms-of-service"
                                className={`${underlineLink} ${focusRing} rounded-sm`}
                            >
                                Terms of Service
                            </Link>
                        </div>

                        <span
                            aria-hidden="true"
                            className="hidden h-3.5 w-px bg-white/20 lg:block"
                        />

                        <p>Designed &amp; developed by Nihal (BBA 252)</p>
                    </div>
                </div>
            </div>
        </footer>
    );
}
