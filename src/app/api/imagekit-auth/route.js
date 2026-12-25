import crypto from "crypto";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;

    if (!privateKey) {
        return NextResponse.json(
            { error: "IMAGEKIT_PRIVATE_KEY is not configured." },
            { status: 500 }
        );
    }

    const token = crypto.randomUUID();
    const expire = Math.floor(Date.now() / 1000) + 60 * 30; // Valid for 30 minutes
    const signature = crypto
        .createHmac("sha1", privateKey)
        .update(token + expire)
        .digest("hex");

    return NextResponse.json(
        { token, expire, signature },
        { headers: { "Cache-Control": "no-store" } }
    );
}
