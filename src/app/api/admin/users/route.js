import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminAuth, getAdminDb } from "@/lib/firebaseAdmin";

export const runtime = "nodejs";

const VALID_ROLES = ["reader", "editor", "admin"];
const MAX_BIO_LENGTH = 300;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function verifyAdminRequest(request) {
    const authHeader = request.headers.get("authorization") || "";
    if (!authHeader.startsWith("Bearer ")) {
        return {
            ok: false,
            response: NextResponse.json(
                { error: "Missing authorization token." },
                { status: 401 }
            ),
        };
    }

    const idToken = authHeader.slice(7).trim();
    if (!idToken) {
        return {
            ok: false,
            response: NextResponse.json(
                { error: "Invalid authorization token." },
                { status: 401 }
            ),
        };
    }

    let adminAuth;
    let adminDb;
    try {
        adminAuth = getAdminAuth();
        adminDb = getAdminDb();
    } catch (err) {
        console.error("Firebase Admin initialization error:", err);
        return {
            ok: false,
            response: NextResponse.json(
                { error: "Server Firebase Admin configuration is missing." },
                { status: 500 }
            ),
        };
    }

    let decoded;
    try {
        decoded = await adminAuth.verifyIdToken(idToken, true);
    } catch (err) {
        console.error("Failed to verify ID token:", err);
        return {
            ok: false,
            response: NextResponse.json(
                { error: "Your session expired. Please sign in again." },
                { status: 401 }
            ),
        };
    }

    if (!decoded.email_verified) {
        return {
            ok: false,
            response: NextResponse.json(
                { error: "Only verified Admin accounts can manage users." },
                { status: 403 }
            ),
        };
    }

    const callerSnap = await adminDb.collection("users").doc(decoded.uid).get();
    const callerRole = callerSnap.exists ? callerSnap.data()?.role : "";

    if (callerRole !== "admin") {
        return {
            ok: false,
            response: NextResponse.json(
                { error: "Permission denied. Admin access required." },
                { status: 403 }
            ),
        };
    }

    return { ok: true, uid: decoded.uid, adminAuth, adminDb };
}

export async function POST(request) {
    const authCheck = await verifyAdminRequest(request);
    if (!authCheck.ok) return authCheck.response;

    const { uid: adminUid, adminAuth, adminDb } = authCheck;

    let body;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { error: "Invalid request payload." },
            { status: 400 }
        );
    }

    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email =
        typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const role =
        typeof body?.role === "string" ? body.role.trim().toLowerCase() : "reader";
    const designation =
        typeof body?.designation === "string" ? body.designation.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const bio = typeof body?.bio === "string" ? body.bio.trim() : "";

    if (!name || name.length > 120) {
        return NextResponse.json(
            { error: "Full name is required (max 120 characters)." },
            { status: 400 }
        );
    }

    if (!email || !EMAIL_REGEX.test(email)) {
        return NextResponse.json(
            { error: "Please enter a valid email address." },
            { status: 400 }
        );
    }

    if (!VALID_ROLES.includes(role)) {
        return NextResponse.json(
            { error: "Please select a valid role (reader, editor, or admin)." },
            { status: 400 }
        );
    }

    if (designation.length > 120) {
        return NextResponse.json(
            { error: "Designation must be 120 characters or fewer." },
            { status: 400 }
        );
    }

    if (phone.length > 40) {
        return NextResponse.json(
            { error: "Phone number must be 40 characters or fewer." },
            { status: 400 }
        );
    }

    if (bio.length > MAX_BIO_LENGTH) {
        return NextResponse.json(
            { error: `Bio must be ${MAX_BIO_LENGTH} characters or fewer.` },
            { status: 400 }
        );
    }

    // Generate an unguessable temporary password; the user sets their real one via Firebase reset email
    const tempPassword = `${crypto.randomBytes(24).toString("base64url")}Aa1!`;

    let createdUser;
    try {
        createdUser = await adminAuth.createUser({
            email,
            password: tempPassword,
            displayName: name,
            emailVerified: true,
        });
    } catch (err) {
        console.error("Failed to create Auth user:", err);
        if (err?.code === "auth/email-already-exists") {
            return NextResponse.json(
                { error: "An account with this email address already exists." },
                { status: 409 }
            );
        }
        if (err?.code === "auth/invalid-email") {
            return NextResponse.json(
                { error: "Please enter a valid email address." },
                { status: 400 }
            );
        }
        if (err?.code === "auth/operation-not-allowed") {
            return NextResponse.json(
                {
                    error:
                        "Email/Password sign-in method is disabled in Firebase Console.",
                },
                { status: 400 }
            );
        }
        return NextResponse.json(
            { error: err?.message || "Failed to create user account." },
            { status: 500 }
        );
    }

    try {
        await adminDb.collection("users").doc(createdUser.uid).set({
            uid: createdUser.uid,
            name,
            email,
            role,
            designation,
            phone,
            bio,
            photoURL: "",
            photoFileId: "",
            createdBy: adminUid,
            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
        });
    } catch (err) {
        console.error("Failed to create Firestore user doc:", err);
        // Roll back Auth user so we do not leave an orphan login account
        try {
            await adminAuth.deleteUser(createdUser.uid);
        } catch (rollbackErr) {
            console.error("Failed to roll back Auth user:", rollbackErr);
        }
        return NextResponse.json(
            { error: "Failed to save user profile. Please try again." },
            { status: 500 }
        );
    }

    return NextResponse.json(
        {
            ok: true,
            user: {
                uid: createdUser.uid,
                name,
                email,
                role,
            },
        },
        { status: 201 }
    );
}

export async function DELETE(request) {
    const authCheck = await verifyAdminRequest(request);
    if (!authCheck.ok) return authCheck.response;

    const { uid: adminUid, adminAuth, adminDb } = authCheck;

    try {
        const { searchParams } = new URL(request.url);
        const targetUid = String(searchParams.get("uid") || "").trim();

        if (!targetUid) {
            return NextResponse.json(
                { error: "User UID is required." },
                { status: 400 }
            );
        }

        if (targetUid === adminUid) {
            return NextResponse.json(
                { error: "You cannot delete your own Admin account." },
                { status: 400 }
            );
        }

        const userDocRef = adminDb.collection("users").doc(targetUid);
        const userDocSnap = await userDocRef.get();
        const photoFileId = userDocSnap.exists
            ? userDocSnap.data()?.photoFileId || ""
            : "";

        try {
            await adminAuth.deleteUser(targetUid);
        } catch (err) {
            if (err?.code === "auth/invalid-uid") {
                return NextResponse.json(
                    { error: "Invalid user UID." },
                    { status: 400 }
                );
            }
            if (err?.code !== "auth/user-not-found") {
                throw err;
            }
        }

        if (userDocSnap.exists) {
            await userDocRef.delete();
        }

        return NextResponse.json({ ok: true, photoFileId });
    } catch (err) {
        console.error("Failed to delete user:", err);
        return NextResponse.json(
            { error: err?.message || "Failed to delete user." },
            { status: 500 }
        );
    }
}
