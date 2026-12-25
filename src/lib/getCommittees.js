function getStringField(field) {
    if (!field) return "";
    if (field.stringValue !== undefined) return String(field.stringValue);
    if (field.integerValue !== undefined) return String(field.integerValue);
    if (field.doubleValue !== undefined) return String(field.doubleValue);
    return "";
}

function parseMemberList(field) {
    const values = Array.isArray(field?.arrayValue?.values)
        ? field.arrayValue.values
        : [];

    return values
        .map((entry, index) => {
            const fields = entry?.mapValue?.fields || {};
            const name = getStringField(fields.name);
            const role = getStringField(fields.role);
            const image =
                getStringField(fields.image) || getStringField(fields.imageUrl);

            return {
                id: getStringField(fields.id) || `member-${index}`,
                name,
                role,
                image,
                fileId: getStringField(fields.fileId),
                linkedin: getStringField(fields.linkedin),
                email: getStringField(fields.email),
            };
        })
        .filter((person) => Boolean(person.name || person.role || person.image));
}

function getSortableYear(rawYear) {
    const match = String(rawYear || "").match(/\d{4}/);
    return match ? Number(match[0]) : 0;
}

export async function getCommittees() {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!projectId) {
        console.error("NEXT_PUBLIC_FIREBASE_PROJECT_ID is not set.");
        return [];
    }

    const endpoint = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/committees?pageSize=50`;

    try {
        const res = await fetch(endpoint, {
            // Cache indefinitely until /api/revalidate-committee clears it
            cache: "force-cache",
            next: { tags: ["committees"] },
        });

        if (!res.ok) {
            console.error("Failed to fetch committees:", res.status, res.statusText);
            return [];
        }

        const data = await res.json();
        const documents = Array.isArray(data.documents) ? data.documents : [];

        return documents
            .map((doc) => {
                const fields = doc.fields || {};
                const docId = doc.name ? doc.name.split("/").pop() : "";
                const year = getStringField(fields.year) || docId;

                return {
                    id: docId,
                    year,
                    board: parseMemberList(fields.board),
                    executive: parseMemberList(fields.executive),
                    sub: parseMemberList(fields.sub),
                };
            })
            .filter((committee) => Boolean(committee.year))
            .sort((a, b) => {
                const yearDiff = getSortableYear(b.year) - getSortableYear(a.year);
                if (yearDiff !== 0) return yearDiff;
                return String(b.year).localeCompare(String(a.year), undefined, {
                    numeric: true,
                });
            });
    } catch (err) {
        console.error("Error fetching committees:", err);
        return [];
    }
}
