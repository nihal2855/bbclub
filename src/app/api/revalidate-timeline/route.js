import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST() {
    try {
        revalidatePath("/about-us");
        revalidatePath("/");
        return NextResponse.json({ revalidated: true });
    } catch (err) {
        console.error("Failed to revalidate timeline cache:", err);
        return NextResponse.json(
            { revalidated: false, error: "Failed to revalidate cache." },
            { status: 500 }
        );
    }
}
