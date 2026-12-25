"use client";

import { usePathname } from "next/navigation";

export default function SiteChrome({ navbar, footer, children }) {
    const pathname = usePathname();

    const isDashboard =
        pathname === "/dashboard" ||
        pathname.startsWith("/dashboard/") ||
        pathname === "/sign-in" ||
        pathname.startsWith("/sign-in/") ||
        pathname === "/sign-up" ||
        pathname.startsWith("/sign-up/") ||
        pathname === "/forgot-password" ||
        pathname.startsWith("/forgot-password/");

    if (isDashboard) return children;

    return (
        <>
            {navbar}
            {children}
            {footer}
        </>
    );
}