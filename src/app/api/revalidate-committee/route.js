import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST() {
    try {
        // Update this path if your Executive Committee page uses a different route
        revalidatePath("/executive-committee");
        return NextResponse.json({ revalidated: true });
    } catch (err) {
        console.error("Failed to revalidate committee cache:", err);
        return NextResponse.json(
            { revalidated: false, error: "Failed to revalidate cache." },
            { status: 500 }
        );
    }
}
