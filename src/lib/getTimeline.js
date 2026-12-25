function getStringField(field) {
    if (!field) return "";
    if (field.stringValue !== undefined) return String(field.stringValue);
    if (field.integerValue !== undefined) return String(field.integerValue);
    if (field.doubleValue !== undefined) return String(field.doubleValue);
    return "";
}

function getOrderNumber(field) {
    if (!field) return 0;
    if (field.integerValue !== undefined) return Number(field.integerValue) || 0;
    if (field.doubleValue !== undefined) return Number(field.doubleValue) || 0;
    return 0;
}

export async function getTimeline() {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!projectId) {
        console.error("NEXT_PUBLIC_FIREBASE_PROJECT_ID is not set.");
        return [];
    }

    const endpoint = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/timeline?pageSize=100`;

    try {
        const res = await fetch(endpoint, {
            // Cache indefinitely until /api/revalidate-timeline clears it
            cache: "force-cache",
        });

        if (!res.ok) {
            console.error("Failed to fetch timeline:", res.status, res.statusText);
            return [];
        }

        const data = await res.json();
        const documents = Array.isArray(data.documents) ? data.documents : [];

        return documents
            .map((doc) => {
                const fields = doc.fields || {};

                return {
                    id: doc.name ? doc.name.split("/").pop() : "",
                    year: getStringField(fields.year),
                    title: getStringField(fields.title),
                    text: getStringField(fields.text),
                    order: getOrderNumber(fields.order),
                };
            })
            .filter((item) => Boolean(item.year || item.title || item.text))
            .sort((a, b) => {
                const orderDiff = a.order - b.order;
                if (orderDiff !== 0) return orderDiff;
                return a.year.localeCompare(b.year);
            });
    } catch (err) {
        console.error("Error fetching timeline:", err);
        return [];
    }
}
