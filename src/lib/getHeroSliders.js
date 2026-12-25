function optimizeImageKitUrl(url) {
    if (!url) return "";
    try {
        const parsed = new URL(url);
        if (
            parsed.hostname.endsWith("imagekit.io") &&
            !parsed.searchParams.has("tr")
        ) {
            parsed.searchParams.set("tr", "w-1600,q-80,f-auto");
            return parsed.toString();
        }
        return url;
    } catch {
        return url;
    }
}

function getOrderNumber(field) {
    if (!field) return 0;
    if (field.integerValue !== undefined) return Number(field.integerValue) || 0;
    if (field.doubleValue !== undefined) return Number(field.doubleValue) || 0;
    return 0;
}

export async function getHeroSliders() {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!projectId) {
        console.error("NEXT_PUBLIC_FIREBASE_PROJECT_ID is not set.");
        return [];
    }

    const endpoint = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/heroSliders?pageSize=100`;

    try {
        const res = await fetch(endpoint, {
            // Cache indefinitely until /api/revalidate-slider clears it
            cache: "force-cache",
        });

        if (!res.ok) {
            console.error("Failed to fetch hero sliders:", res.status, res.statusText);
            return [];
        }

        const data = await res.json();
        const documents = Array.isArray(data.documents) ? data.documents : [];

        return documents
            .map((doc) => {
                const fields = doc.fields || {};
                const rawUrl = fields.imageUrl?.stringValue || "";

                return {
                    id: doc.name ? doc.name.split("/").pop() : "",
                    imageUrl: optimizeImageKitUrl(rawUrl),
                    fileId: fields.fileId?.stringValue || "",
                    alt: fields.alt?.stringValue || "",
                    order: getOrderNumber(fields.order),
                };
            })
            .filter((slide) => Boolean(slide.imageUrl))
            .sort((a, b) => a.order - b.order);
    } catch (err) {
        console.error("Error fetching hero sliders:", err);
        return [];
    }
}
