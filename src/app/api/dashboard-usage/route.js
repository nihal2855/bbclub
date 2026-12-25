import { NextResponse } from "next/server";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const FORCE_COOLDOWN_MS = 60 * 1000; // 1 minute cooldown for manual refresh

const IMAGEKIT_LIMITS = {
    bandwidthBytes: 20 * 1024 * 1024 * 1024, // 20 GB / month (Forever Free)
    storageBytes: 3 * 1024 * 1024 * 1024, // 3 GB fixed DAM storage
    videoProcessingUnits: 500,
    extensionUnits: 650,
};

const FIRESTORE_LIMITS = {
    readsPerDay: 50000,
    writesPerDay: 20000,
    deletesPerDay: 20000,
};

let usageCache = {
    data: null,
    fetchedAt: 0,
};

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

function formatUtcDate(date) {
    return date.toISOString().slice(0, 10);
}

async function fetchImageKitUsage() {
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
    if (!privateKey) {
        return {
            configured: false,
            error: "IMAGEKIT_PRIVATE_KEY is not set in environment variables.",
        };
    }

    const now = new Date();
    const monthStart = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
    );
    const tomorrow = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
    );

    const startDate = formatUtcDate(monthStart);
    const usageEndDate = formatUtcDate(tomorrow); // exclusive for /v1/accounts/usage
    const analyticsEndDate = formatUtcDate(now); // inclusive for /v1/accounts/usage-analytics

    const authHeader = `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`;

    const [usageRes, analyticsRes] = await Promise.allSettled([
        fetch(
            `https://api.imagekit.io/v1/accounts/usage?startDate=${startDate}&endDate=${usageEndDate}`,
            {
                headers: {
                    Accept: "application/json",
                    Authorization: authHeader,
                },
                cache: "no-store",
            }
        ),
        fetch(
            `https://api.imagekit.io/v1/accounts/usage-analytics?startDate=${startDate}&endDate=${analyticsEndDate}`,
            {
                headers: {
                    Accept: "application/json",
                    Authorization: authHeader,
                },
                cache: "no-store",
            }
        ),
    ]);

    let usageData = null;
    let usageError = null;
    if (usageRes.status === "fulfilled") {
        if (usageRes.value.ok) {
            usageData = await usageRes.value.json();
        } else {
            usageError = `ImageKit usage API returned ${usageRes.value.status}.`;
        }
    } else {
        usageError = "Failed to reach ImageKit usage API.";
    }

    let analyticsData = null;
    let analyticsNote = null;
    if (analyticsRes.status === "fulfilled") {
        if (analyticsRes.value.ok) {
            analyticsData = await analyticsRes.value.json();
        } else if (analyticsRes.value.status === 403) {
            analyticsNote = "Requests analytics not enabled on current plan/key.";
        } else {
            analyticsNote = `Analytics API returned ${analyticsRes.value.status}.`;
        }
    } else {
        analyticsNote = "Could not load request count.";
    }

    if (!usageData && !analyticsData) {
        return {
            configured: true,
            error: usageError || analyticsNote || "Failed to load ImageKit usage.",
        };
    }

    return {
        configured: true,
        error: null,
        note: analyticsNote,
        period: `${startDate} to ${analyticsEndDate} (UTC)`,
        bandwidthBytes: Number(
            usageData?.bandwidthBytes ?? analyticsData?.bandwidthBytes ?? 0
        ),
        mediaLibraryStorageBytes: Number(
            usageData?.mediaLibraryStorageBytes ?? 0
        ),
        originalCacheStorageBytes: Number(
            usageData?.originalCacheStorageBytes ?? 0
        ),
        videoProcessingUnitsCount: Number(
            usageData?.videoProcessingUnitsCount ?? 0
        ),
        extensionUnitsCount: Number(usageData?.extensionUnitsCount ?? 0),
        requestCount:
            typeof analyticsData?.requestCount === "number"
                ? analyticsData.requestCount
                : null,
        analyticsGeneratedAt: analyticsData?.generatedAt || null,
        limits: IMAGEKIT_LIMITS,
    };
}

async function fetchMonitoringMetricTotal({
    projectId,
    accessToken,
    metricType,
    startTime,
    endTime,
}) {
    const params = new URLSearchParams({
        filter: `metric.type = "${metricType}"`,
        "interval.startTime": startTime,
        "interval.endTime": endTime,
        "aggregation.alignmentPeriod": "86400s",
        "aggregation.perSeriesAligner": "ALIGN_SUM",
        "aggregation.crossSeriesReducer": "REDUCE_SUM",
        view: "FULL",
    });

    const url = `https://monitoring.googleapis.com/v3/projects/${encodeURIComponent(
        projectId
    )}/timeSeries?${params.toString()}`;

    const res = await fetch(url, {
        headers: {
            Accept: "application/json",
            Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
    });

    if (!res.ok) {
        const errText = await res.text().catch(() => "");
        const error = new Error(
            `Monitoring API ${res.status}: ${errText.slice(0, 200)}`
        );
        error.status = res.status;
        throw error;
    }

    const json = await res.json();
    const seriesList = Array.isArray(json?.timeSeries) ? json.timeSeries : [];
    let total = 0;
    for (const series of seriesList) {
        const points = Array.isArray(series?.points) ? series.points : [];
        for (const point of points) {
            const raw = point?.value?.int64Value ?? point?.value?.doubleValue ?? 0;
            const num = Number(raw);
            if (Number.isFinite(num)) total += num;
        }
    }
    return Math.round(total);
}

async function fetchFirestoreUsage(adminApp) {
    const projectId =
        process.env.FIREBASE_PROJECT_ID ||
        process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

    if (!projectId) {
        return {
            configured: false,
            error: "FIREBASE_PROJECT_ID is not set.",
        };
    }

    let accessToken;
    try {
        const tokenObj = await adminApp.options.credential.getAccessToken();
        accessToken = tokenObj?.access_token;
    } catch (err) {
        console.error("Failed to get Google OAuth access token:", err);
        return {
            configured: false,
            error: "Could not mint access token from Firebase Admin credentials.",
        };
    }

    if (!accessToken) {
        return {
            configured: false,
            error: "Empty access token from Firebase Admin credentials.",
        };
    }

    const endMs = Date.now();
    const startMs = endMs - 24 * 60 * 60 * 1000;
    const startTime = new Date(startMs).toISOString();
    const endTime = new Date(endMs).toISOString();

    const metricEntries = [
        ["reads", "firestore.googleapis.com/document/read_count"],
        ["writes", "firestore.googleapis.com/document/write_count"],
        ["deletes", "firestore.googleapis.com/document/delete_count"],
        ["requests", "firestore.googleapis.com/api/request_count"],
    ];

    const settled = await Promise.allSettled(
        metricEntries.map(([, metricType]) =>
            fetchMonitoringMetricTotal({
                projectId,
                accessToken,
                metricType,
                startTime,
                endTime,
            })
        )
    );

    const results = {};
    let firstError = null;
    metricEntries.forEach(([key], idx) => {
        const item = settled[idx];
        if (item.status === "fulfilled") {
            results[key] = item.value;
        } else {
            results[key] = null;
            if (!firstError) firstError = item.reason;
        }
    });

    const allFailed = Object.values(results).every((v) => v === null);
    if (allFailed) {
        const status = firstError?.status;
        const hint =
            status === 403
                ? "Enable Cloud Monitoring API (monitoring.googleapis.com) and grant Monitoring Viewer (roles/monitoring.viewer) to your Firebase Admin service account."
                : "Cloud Monitoring metrics are currently unavailable for this project.";
        return {
            configured: true,
            error: hint,
        };
    }

    return {
        configured: true,
        error: null,
        window: "Last 24 hours",
        reads: results.reads,
        writes: results.writes,
        deletes: results.deletes,
        requests: results.requests,
        limits: FIRESTORE_LIMITS,
    };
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

    // Verify caller Firebase ID token & Admin role
    const authHeader = request.headers.get("authorization") || "";
    const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/i);
    if (!tokenMatch) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const decoded = await getAuth(adminApp).verifyIdToken(tokenMatch[1]);
        if (!decoded?.email_verified) {
            return NextResponse.json(
                { error: "Email verification required" },
                { status: 403 }
            );
        }

        const userSnap = await getFirestore(adminApp)
            .collection("users")
            .doc(decoded.uid)
            .get();
        const userRole = String(userSnap.data()?.role || "").toLowerCase();
        if (userRole !== "admin") {
            return NextResponse.json({ error: "Admin access only" }, { status: 403 });
        }
    } catch (err) {
        console.error("Dashboard usage auth error:", err);
        return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    // Serve cached data unless expired or manually refreshed after cooldown
    const url = new URL(request.url);
    const force = url.searchParams.get("force") === "1";
    const now = Date.now();
    const age = now - usageCache.fetchedAt;
    const canServeCache =
        usageCache.data &&
        ((!force && age < CACHE_TTL_MS) || (force && age < FORCE_COOLDOWN_MS));

    if (canServeCache) {
        return NextResponse.json({ ...usageCache.data, cached: true });
    }

    const [imagekit, firestore] = await Promise.all([
        fetchImageKitUsage(),
        fetchFirestoreUsage(adminApp),
    ]);

    const payload = {
        fetchedAt: new Date(now).toISOString(),
        imagekit,
        firestore,
    };

    usageCache = {
        data: payload,
        fetchedAt: now,
    };

    return NextResponse.json({ ...payload, cached: false });
}
