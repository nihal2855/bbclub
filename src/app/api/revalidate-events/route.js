import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request) {
    try {
        let slug = "";
        try {
            const body = await request.json();
            slug = typeof body?.slug === "string" ? body.slug.trim() : "";
        } catch {
            // Optional request body
        }

        revalidatePath("/");
        revalidatePath("/events", "layout");
        revalidatePath("/events");
        revalidatePath("/events/[slug]", "page");
        if (slug) {
            revalidatePath(`/events/${slug}`);
        }

        return NextResponse.json({ revalidated: true });
    } catch (err) {
        console.error("Failed to revalidate events cache:", err);
        return NextResponse.json(
            { revalidated: false, error: "Revalidation failed" },
            { status: 500 }
        );
    }
}
