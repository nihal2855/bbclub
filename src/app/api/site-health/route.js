import { NextResponse } from "next/server";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAGES_TO_CHECK = [
    { label: "Home", path: "/" },
    { label: "Executive Board", path: "/executive-board" },
    { label: "Faculty Advisors", path: "/faculty-advisors" },
    { label: "Permanent Members", path: "/permanent-members" },
    { label: "Membership", path: "/membership" },
];

const REQUEST_TIMEOUT_MS = 7000;

function getFirebaseAdminApp() {
    if (getApps().length > 0) return getApps()[0];

    const projectId =
        process.env.FIREBASE_PROJECT_ID ||
        process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

    if (!projectId || !clientEmail || !privateKey) {
        throw new Error(
            "Missing Firebase Admin env vars (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY)."
        );
    }

    return initializeApp({
        credential: cert({
            projectId,
            clientEmail,
            privateKey,
        }),
        projectId,
    });
}

function resolveSiteUrl(request) {
    const envSiteUrl = String(process.env.NEXT_PUBLIC_SITE_URL || "").trim();
    const vercelProdUrl = String(
        process.env.VERCEL_PROJECT_PRODUCTION_URL || ""
    ).trim();
    const hostname = request.nextUrl.hostname;
    const isLocalHost = hostname === "localhost" || hostname === "127.0.0.1";

    const raw = isLocalHost
        ? request.nextUrl.origin
        : envSiteUrl ||
        (vercelProdUrl ? `https://${vercelProdUrl}` : "") ||
        request.nextUrl.origin;

    const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    return {
        baseUrl: withProtocol.replace(/\/+$/, ""),
        siteUrlConfigured: Boolean(envSiteUrl),
        environment: isLocalHost
            ? "local"
            : process.env.VERCEL_ENV || process.env.NODE_ENV || "production",
    };
}

async function checkPage(baseUrl, page) {
    const startedAt = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        const res = await fetch(`${baseUrl}${page.path}`, {
            method: "GET",
            cache: "no-store",
            redirect: "follow",
            signal: controller.signal,
            headers: {
                "user-agent": "BBC-SiteHealth-Check/1.0",
            },
        });

        const latencyMs = Date.now() - startedAt;
        const cache = res.headers.get("x-vercel-cache") || "";
        res.body?.cancel?.().catch(() => { });

        return {
            label: page.label,
            path: page.path,
            ok: res.ok,
            status: res.status,
            latencyMs,
            cache,
            error: res.ok ? "" : `HTTP ${res.status}`,
        };
    } catch (err) {
        const latencyMs = Date.now() - startedAt;
        return {
            label: page.label,
            path: page.path,
            ok: false,
            status: 0,
            latencyMs,
            cache: "",
            error: err?.name === "AbortError" ? "Timeout" : "Unreachable",
        };
    } finally {
        clearTimeout(timeoutId);
    }
}

export async function GET(request) {
    let adminApp;
    try {
        adminApp = getFirebaseAdminApp();
    } catch (err) {
        console.error("Firebase Admin init error:", err);
        return NextResponse.json(
            { error: "Server credentials are not configured." },
            { status: 500 }
        );
    }

    const authHeader = request.headers.get("authorization") || "";
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (!match) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let firestoreLatencyMs = 0;
    try {
        const decoded = await getAuth(adminApp).verifyIdToken(match[1]);
        if (!decoded?.email_verified) {
            return NextResponse.json(
                { error: "Email verification required" },
                { status: 403 }
            );
        }

        // Measure Firestore response time using the role check (0 extra reads)
        const fsStart = Date.now();
        const userSnap = await getFirestore(adminApp)
            .collection("users")
            .doc(decoded.uid)
            .get();
        firestoreLatencyMs = Date.now() - fsStart;

        const role = String(userSnap.data()?.role || "").toLowerCase();
        if (role !== "admin") {
            return NextResponse.json(
                { error: "Admin access required" },
                { status: 403 }
            );
        }
    } catch (err) {
        console.error("Site health auth error:", err);
        return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const { baseUrl, siteUrlConfigured, environment } = resolveSiteUrl(request);
    const pages = await Promise.all(
        PAGES_TO_CHECK.map((page) => checkPage(baseUrl, page))
    );

    const pagesTotal = pages.length;
    const pagesUp = pages.filter((p) => p.ok).length;
    const okLatencies = pages.filter((p) => p.ok).map((p) => p.latencyMs);
    const avgLatencyMs = okLatencies.length
        ? Math.round(
            okLatencies.reduce((sum, val) => sum + val, 0) /
            okLatencies.length
        )
        : null;

    let overallStatus = "healthy";
    if (pagesUp === 0) {
        overallStatus = "down";
    } else if (pagesUp < pagesTotal) {
        overallStatus = "degraded";
    }

    return NextResponse.json({
        overallStatus,
        checkedAt: new Date().toISOString(),
        siteUrl: baseUrl,
        environment,
        summary: {
            pagesUp,
            pagesTotal,
            avgLatencyMs,
        },
        pages,
        services: {
            firestore: {
                ok: true,
                latencyMs: firestoreLatencyMs,
            },
            siteUrlConfigured,
        },
    });
}
