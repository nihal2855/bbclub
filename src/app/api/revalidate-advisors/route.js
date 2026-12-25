import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

const ADVISOR_PATHS = ["/faculty-advisors"];

export async function POST() {
    try {
        // Expire the cached Firestore faculty advisors fetch tag immediately
        revalidateTag("faculty-advisors", { expire: 0 });

        // Purge the cached page route(s) immediately
        for (const path of ADVISOR_PATHS) {
            revalidatePath(path, "page");
        }

        return NextResponse.json({
            revalidated: true,
            tag: "faculty-advisors",
            paths: ADVISOR_PATHS,
        });
    } catch (err) {
        console.error("Failed to revalidate advisors cache:", err);
        return NextResponse.json(
            { revalidated: false, error: "Revalidation failed" },
            { status: 500 }
        );
    }
}
