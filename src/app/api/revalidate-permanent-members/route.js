import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

const PERMANENT_MEMBER_PATHS = ["/faculty-advisors", "/permanent-members"];

export async function POST() {
    try {
        // Expire the cached Firestore permanent members fetch tag immediately
        revalidateTag("permanent-members", { expire: 0 });

        // Purge the cached page route(s) immediately
        for (const path of PERMANENT_MEMBER_PATHS) {
            revalidatePath(path, "page");
        }

        return NextResponse.json({
            revalidated: true,
            tag: "permanent-members",
            paths: PERMANENT_MEMBER_PATHS,
        });
    } catch (err) {
        console.error("Failed to revalidate permanent members cache:", err);
        return NextResponse.json(
            { revalidated: false, error: "Revalidation failed" },
            { status: 500 }
        );
    }
}
