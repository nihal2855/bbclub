import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

export async function POST(request) {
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

    try {
        const decoded = await getAuth(adminApp).verifyIdToken(match[1]);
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
        const role = String(userSnap.data()?.role || "").toLowerCase();

        if (role !== "admin" && role !== "editor") {
            return NextResponse.json(
                { error: "Admin or Editor access required" },
                { status: 403 }
            );
        }
    } catch (err) {
        console.error("Popup revalidation auth error:", err);
        return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    try {
        // Expire only the cached Firestore popup fetch tag immediately
        revalidateTag("popup", { expire: 0 });

        // Purge the cached homepage route so the updated popup renders immediately
        revalidatePath("/", "page");

        return NextResponse.json({
            revalidated: true,
            tag: "popup",
            path: "/",
        });
    } catch (err) {
        console.error("Failed to revalidate popup cache:", err);
        return NextResponse.json(
            { revalidated: false, error: "Failed to revalidate cache." },
            { status: 500 }
        );
    }
}
