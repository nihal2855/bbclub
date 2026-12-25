export const MONTHS = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
];

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDateStr(value = "") {
    return DATE_REGEX.test(String(value || "").trim());
}

export function isSafeHttpUrl(url = "") {
    return /^https?:\/\//i.test(String(url || "").trim());
}

export function slugifyTitle(value = "") {
    return String(value || "")
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80);
}

// Compute status strictly using the passed server timestamp in Bangladesh Time (+06:00)
export function getEventStatus(start, end, serverNowMs) {
    if (!isValidDateStr(start) || !Number.isFinite(serverNowMs)) {
        return "upcoming";
    }

    const effectiveEnd =
        isValidDateStr(end) && end >= start ? end : start;

    const startMs = Date.parse(`${start}T00:00:00+06:00`);
    const endMs = Date.parse(`${effectiveEnd}T23:59:59.999+06:00`);

    if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) {
        return "upcoming";
    }

    if (serverNowMs < startMs) return "upcoming";
    if (serverNowMs > endMs) return "ended";
    return "running";
}

export function getDateBadgeParts(dateStr = "") {
    if (!isValidDateStr(dateStr)) {
        return { day: "--", monthYear: "" };
    }
    const [year, month, day] = dateStr.split("-");
    const monthLabel = MONTHS[Number(month) - 1] || "";
    return {
        day,
        monthYear: `${monthLabel} ${year}`,
    };
}

export function formatEventDate(dateStr = "") {
    if (!isValidDateStr(dateStr)) return "";
    const [year, month, day] = dateStr.split("-");
    const monthLabel = MONTHS[Number(month) - 1] || "";
    return `${day} ${monthLabel} ${year}`;
}

export function formatEventDateRange(start = "", end = "", dateMode = "multiple") {
    if (!isValidDateStr(start)) return "";
    if (dateMode === "single" || !isValidDateStr(end) || end <= start) {
        return formatEventDate(start);
    }
    return `${formatEventDate(start)} to ${formatEventDate(end)}`;
}

const STATUS_ORDER = { running: 0, upcoming: 1, ended: 2 };

export function sortEventsWithStatus(eventsWithStatus = []) {
    return [...eventsWithStatus].sort((a, b) => {
        const orderA = STATUS_ORDER[a.status] ?? 9;
        const orderB = STATUS_ORDER[b.status] ?? 9;
        if (orderA !== orderB) return orderA - orderB;
        return a.status === "ended"
            ? b.start.localeCompare(a.start)
            : a.start.localeCompare(b.start);
    });
}

function getStringField(fields, key) {
    const value = fields?.[key];
    return typeof value?.stringValue === "string" ? value.stringValue : "";
}

function getBooleanField(fields, key, defaultValue = true) {
    const value = fields?.[key];
    return typeof value?.booleanValue === "boolean"
        ? value.booleanValue
        : defaultValue;
}

function parseFirestoreEvent(doc) {
    const fields = doc?.fields || {};
    const docId =
        typeof doc?.name === "string" ? doc.name.split("/").pop() || "" : "";

    const slug = getStringField(fields, "slug") || docId;
    const start = getStringField(fields, "start");
    const rawEnd = getStringField(fields, "end");
    const rawDateMode = getStringField(fields, "dateMode");
    const dateMode =
        rawDateMode === "single" || (!rawEnd || rawEnd === start)
            ? "single"
            : "multiple";
    const end =
        dateMode === "single" || !isValidDateStr(rawEnd) || rawEnd < start
            ? start
            : rawEnd;

    const sponsorValues = fields?.sponsors?.arrayValue?.values;
    const sponsors = Array.isArray(sponsorValues)
        ? sponsorValues
            .map((item, idx) => {
                const f = item?.mapValue?.fields || {};
                return {
                    id: getStringField(f, "id") || `sponsor-${idx}`,
                    name: getStringField(f, "name"),
                    logo: getStringField(f, "logo"),
                    fileId: getStringField(f, "fileId"),
                };
            })
            .filter((s) => s.name || s.logo)
        : [];

    return {
        slug,
        title: getStringField(fields, "title"),
        category: getStringField(fields, "category"),
        text: getStringField(fields, "text"),
        dateMode,
        start,
        end,
        time: getStringField(fields, "time"),
        venue: getStringField(fields, "venue"),
        facebookUrl: getStringField(fields, "facebookUrl"),
        image: getStringField(fields, "image"),
        imageFileId: getStringField(fields, "imageFileId"),
        aboutHtml: getStringField(fields, "aboutHtml"),
        sponsors,
        published: getBooleanField(fields, "published", true),
    };
}

// Cached indefinitely via Next.js Data Cache until /api/revalidate-events is triggered
export async function getAllEvents() {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!projectId) {
        console.error("NEXT_PUBLIC_FIREBASE_PROJECT_ID is not set.");
        return [];
    }

    const allEvents = [];
    let pageToken = "";

    try {
        for (let page = 0; page < 20; page += 1) {
            const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/events?pageSize=300${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ""
                }`;

            const res = await fetch(url, { cache: "force-cache" });

            if (res.status === 404) break;
            if (!res.ok) {
                console.error("Failed to fetch events:", res.status);
                break;
            }

            const data = await res.json();
            const documents = Array.isArray(data?.documents) ? data.documents : [];

            for (const doc of documents) {
                const parsed = parseFirestoreEvent(doc);
                if (parsed.slug && parsed.title && isValidDateStr(parsed.start) && parsed.published !== false) {
                    allEvents.push(parsed);
                }
            }

            if (!data?.nextPageToken) break;
            pageToken = data.nextPageToken;
        }
    } catch (err) {
        console.error("Failed to load events from Firestore:", err);
        return [];
    }

    return allEvents;
}

export async function getEventBySlug(slug = "") {
    const target = String(slug || "").trim();
    if (!target) return null;
    const events = await getAllEvents();
    return events.find((item) => item.slug === target) || null;
}
