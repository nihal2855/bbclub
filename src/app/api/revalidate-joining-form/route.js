import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST() {
    try {
        revalidatePath("/");
        revalidatePath("/membership");
        return NextResponse.json({ revalidated: true });
    } catch (err) {
        console.error("Failed to revalidate joining form cache:", err);
        return NextResponse.json(
            { revalidated: false, error: "Revalidation failed" },
            { status: 500 }
        );
    }
}
