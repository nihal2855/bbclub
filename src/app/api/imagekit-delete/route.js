import { NextResponse } from "next/server";

export async function POST(request) {
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;

    if (!privateKey) {
        return NextResponse.json(
            { error: "IMAGEKIT_PRIVATE_KEY is not configured." },
            { status: 500 }
        );
    }

    let body;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { error: "Invalid JSON payload." },
            { status: 400 }
        );
    }

    const fileId = typeof body?.fileId === "string" ? body.fileId.trim() : "";
    if (!fileId) {
        return NextResponse.json(
            { error: "fileId is required." },
            { status: 400 }
        );
    }

    const authHeader = `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`;

    const res = await fetch(
        `https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`,
        {
            method: "DELETE",
            headers: {
                Authorization: authHeader,
            },
        }
    );

    if (res.status === 404) {
        return NextResponse.json({ ok: true, alreadyDeleted: true });
    }

    if (!res.ok) {
        const errText = await res.text();
        return NextResponse.json(
            { error: errText || "Failed to delete file from ImageKit." },
            { status: res.status }
        );
    }

    return NextResponse.json({ ok: true });
}
