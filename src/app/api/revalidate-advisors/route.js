import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST() {
    try {
        revalidatePath("/faculty-advisors");
        return NextResponse.json({ revalidated: true });
    } catch (err) {
        console.error("Failed to revalidate advisors cache:", err);
        return NextResponse.json(
            { revalidated: false, error: "Revalidation failed" },
            { status: 500 }
        );
    }
}
