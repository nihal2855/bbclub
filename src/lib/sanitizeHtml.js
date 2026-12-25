const ALLOWED_TAGS = new Set([
    "p",
    "br",
    "h2",
    "h3",
    "h4",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "strike",
    "del",
    "ul",
    "ol",
    "li",
    "blockquote",
    "a",
    "span",
    "div",
    "hr",
]);

const SELF_CLOSING_TAGS = new Set(["br", "hr"]);

const STRIP_WITH_CONTENT_TAGS = [
    "script",
    "style",
    "iframe",
    "object",
    "embed",
    "svg",
    "math",
    "form",
    "textarea",
    "select",
    "button",
    "noscript",
    "template",
    "head",
    "title",
    "meta",
    "link",
];

const COLOR_REGEX =
    /^(#[0-9a-f]{3,8}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)|[a-z]{3,20})$/i;

const STYLE_VALIDATORS = {
    color: (v) => COLOR_REGEX.test(v),
    "background-color": (v) => COLOR_REGEX.test(v),
    "text-align": (v) => /^(left|center|right|justify)$/i.test(v),
    "font-weight": (v) => /^(normal|bold|bolder|lighter|[1-9]00)$/i.test(v),
    "font-style": (v) => /^(normal|italic)$/i.test(v),
    "text-decoration": (v) => /^(none|underline|line-through)$/i.test(v),
};

function decodeBasicEntities(value = "") {
    return String(value)
        .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => {
            const code = parseInt(hex, 16);
            return Number.isFinite(code) ? String.fromCharCode(code) : "";
        })
        .replace(/&#([0-9]+);?/g, (_, dec) => {
            const code = parseInt(dec, 10);
            return Number.isFinite(code) ? String.fromCharCode(code) : "";
        })
        .replace(/&amp;/gi, "&")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">");
}

function escapeAttr(value = "") {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function getAttrValue(attrString = "", attrName = "") {
    const regex = new RegExp(
        `\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>` + "`" + `]+))`,
        "i"
    );
    const match = attrString.match(regex);
    if (!match) return "";
    return (match[1] ?? match[2] ?? match[3] ?? "").trim();
}

function sanitizeHref(rawHref = "") {
    const decoded = decodeBasicEntities(rawHref)
        .replace(/[\u0000-\u001F\u007F\s]+/g, "")
        .trim();

    if (!decoded) return "";
    if (/^https?:\/\//i.test(decoded) || /^mailto:/i.test(decoded)) {
        return decoded;
    }
    if (/^\/(?!\/)/.test(decoded) || decoded.startsWith("#")) {
        return decoded;
    }
    return "";
}

function sanitizeStyle(rawStyle = "") {
    const decoded = decodeBasicEntities(rawStyle);
    const parts = decoded.split(";");
    const safeParts = [];

    for (const part of parts) {
        const colonIdx = part.indexOf(":");
        if (colonIdx === -1) continue;
        const prop = part.slice(0, colonIdx).trim().toLowerCase();
        const val = part.slice(colonIdx + 1).trim();

        if (!prop || !val) continue;
        if (/url\s*\(|expression\s*\(|javascript:/i.test(val)) continue;

        const validator = STYLE_VALIDATORS[prop];
        if (validator && validator(val)) {
            safeParts.push(`${prop}: ${val}`);
        }
    }

    return safeParts.join("; ");
}

export function sanitizeEventHtml(dirtyHtml = "") {
    let clean = String(dirtyHtml || "");
    if (!clean.trim()) return "";

    // Remove HTML comments repeatedly
    let prev = "";
    while (prev !== clean) {
        prev = clean;
        clean = clean.replace(/<!--[\s\S]*?-->/g, "");
    }

    // Remove dangerous elements along with their inner content
    for (const tag of STRIP_WITH_CONTENT_TAGS) {
        const pairedRegex = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, "gi");
        const singleRegex = new RegExp(`<\\/?${tag}\\b[^>]*>`, "gi");
        let before = "";
        while (before !== clean) {
            before = clean;
            clean = clean.replace(pairedRegex, "").replace(singleRegex, "");
        }
    }

    // Filter tags and allowlisted attributes
    clean = clean.replace(
        /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>/g,
        (_, slash, rawTag, rawAttrs) => {
            let tag = rawTag.toLowerCase();

            // Keep only one <h1> on the page for SEO
            if (tag === "h1") tag = "h2";

            if (!ALLOWED_TAGS.has(tag)) {
                return "";
            }

            if (slash === "/") {
                return SELF_CLOSING_TAGS.has(tag) ? "" : `</${tag}>`;
            }

            if (SELF_CLOSING_TAGS.has(tag)) {
                return `<${tag} />`;
            }

            if (tag === "a") {
                const href = sanitizeHref(getAttrValue(rawAttrs, "href"));
                if (!href) return "<a>";
                const isExternal = /^https?:\/\//i.test(href);
                if (isExternal) {
                    return `<a href="${escapeAttr(href)}" target="_blank" rel="noopener noreferrer">`;
                }
                return `<a href="${escapeAttr(href)}">`;
            }

            const rawStyle = getAttrValue(rawAttrs, "style");
            const safeStyle = rawStyle ? sanitizeStyle(rawStyle) : "";
            if (safeStyle) {
                return `<${tag} style="${escapeAttr(safeStyle)}">`;
            }

            return `<${tag}>`;
        }
    );

    return clean.trim();
}

export function stripHtmlToText(html = "") {
    return decodeBasicEntities(String(html || "").replace(/<[^>]*>/g, " "))
        .replace(/\s+/g, " ")
        .trim();
}
