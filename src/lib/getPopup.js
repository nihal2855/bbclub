function getStringField(fields, key) {
    const value = fields?.[key];
    return typeof value?.stringValue === "string" ? value.stringValue : "";
}

function getBooleanField(fields, key) {
    const value = fields?.[key];
    return typeof value?.booleanValue === "boolean" ? value.booleanValue : false;
}

function isSafeImageUrl(url = "") {
    const value = String(url).trim();
    if (!value) return false;
    if (/^https?:\/\//i.test(value)) return true;
    return value.startsWith("/") && !value.startsWith("//");
}

function sanitizePopupLink(raw = "") {
    const value = String(raw).trim();
    if (!value) return { href: "", isExternal: false };
    if (/^https?:\/\//i.test(value)) {
        return { href: value, isExternal: true };
    }
    if (value.startsWith("/") && !value.startsWith("//")) {
        return { href: value, isExternal: false };
    }
    return { href: "", isExternal: false };
}

const EMPTY_POPUP = {
    isEnabled: false,
    image: "",
    linkUrl: "",
    href: "",
    isExternal: false,
};

// Cached indefinitely until /api/revalidate-popup is triggered
export async function getPopup() {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!projectId) {
        console.error("NEXT_PUBLIC_FIREBASE_PROJECT_ID is not set.");
        return EMPTY_POPUP;
    }

    try {
        const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/popup/main`;
        const res = await fetch(url, {
            // Cache indefinitely until /api/revalidate-popup clears the tag
            cache: "force-cache",
            next: { tags: ["popup"] },
        });

        if (res.status === 404) return EMPTY_POPUP;
        if (!res.ok) {
            console.error("Failed to fetch popup:", res.status);
            return EMPTY_POPUP;
        }

        const data = await res.json();
        const fields = data?.fields || {};

        const isEnabled = getBooleanField(fields, "isEnabled");
        const rawImage = getStringField(fields, "image");
        const image = isSafeImageUrl(rawImage) ? rawImage.trim() : "";
        const linkUrl = getStringField(fields, "linkUrl").trim();
        const { href, isExternal } = sanitizePopupLink(linkUrl);

        return {
            isEnabled: Boolean(isEnabled && image),
            image,
            linkUrl,
            href,
            isExternal,
        };
    } catch (err) {
        console.error("Failed to fetch popup:", err);
        return EMPTY_POPUP;
    }
}
