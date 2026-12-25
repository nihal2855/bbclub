import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

const COMMITTEE_PATHS = ["/executive-board", "/executive-committee"];

export async function POST() {
    try {
        // Expire the cached Firestore committees fetch tag immediately
        revalidateTag("committees", { expire: 0 });

        // Purge the cached page route(s) immediately
        for (const path of COMMITTEE_PATHS) {
            revalidatePath(path, "page");
        }

        return NextResponse.json({
            revalidated: true,
            tag: "committees",
            paths: COMMITTEE_PATHS,
        });
    } catch (err) {
        console.error("Failed to revalidate committee cache:", err);
        return NextResponse.json(
            { revalidated: false, error: "Failed to revalidate cache." },
            { status: 500 }
        );
    }
}
