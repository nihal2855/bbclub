import { headers } from "next/headers";
import Image from "next/image";
import JoiningFormActions from "./JoiningFormActions";

const FALLBACK_POSTER = "/membership/poster.jpg";

// Extract string field from Firestore REST API response
function getStringField(fields, key) {
    const value = fields?.[key];
    return typeof value?.stringValue === "string" ? value.stringValue : "";
}

// Extract boolean field from Firestore REST API response
function getBooleanField(fields, key) {
    const value = fields?.[key];
    return typeof value?.booleanValue === "boolean" ? value.booleanValue : false;
}

function isSafeHttpUrl(url = "") {
    return /^https?:\/\//i.test(String(url).trim());
}

function sanitizeFormLink(raw = "") {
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

// Fetch joining form config via REST API and cache indefinitely until revalidated
async function getJoiningFormData() {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!projectId) {
        console.error("NEXT_PUBLIC_FIREBASE_PROJECT_ID is not set.");
        return { photo: "", formLink: "", isOpen: false, deadline: "" };
    }

    try {
        const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/joiningForm/main`;
        const res = await fetch(url, { cache: "force-cache" });

        if (res.status === 404) {
            return { photo: "", formLink: "", isOpen: false, deadline: "" };
        }
        if (!res.ok) {
            console.error("Failed to fetch joining form:", res.status);
            return { photo: "", formLink: "", isOpen: false, deadline: "" };
        }

        const data = await res.json();
        const fields = data?.fields || {};

        return {
            photo: getStringField(fields, "photo"),
            formLink: getStringField(fields, "formLink"),
            isOpen: getBooleanField(fields, "isOpen"),
            deadline: getStringField(fields, "deadline"),
        };
    } catch (err) {
        console.error("Failed to fetch joining form:", err);
        return { photo: "", formLink: "", isOpen: false, deadline: "" };
    }
}

export default async function JoiningForm() {
    // Opt into request-time rendering so countdown always uses the real server clock
    await headers();
    const serverNowMs = Date.now();

    const { photo, formLink, isOpen, deadline } = await getJoiningFormData();

    const posterSrc = isSafeHttpUrl(photo) ? photo.trim() : FALLBACK_POSTER;
    const { href, isExternal } = sanitizeFormLink(formLink);

    return (
        <section className="relative z-10 -mt-20 sm:-mt-28">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/10 sm:p-8 lg:grid-cols-12 lg:gap-14 lg:p-10">
                    <div className="lg:col-span-5">
                        <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#0d4a85] lg:aspect-[4/5]">
                            <Image
                                src={posterSrc}
                                alt="BUFT Business Club membership"
                                fill
                                priority
                                sizes="(min-width: 1024px) 40vw, 100vw"
                                className="object-cover"
                            />
                        </div>
                    </div>

                    <JoiningFormActions
                        isOpen={isOpen}
                        href={href}
                        isExternal={isExternal}
                        deadline={deadline}
                        serverNowMs={serverNowMs}
                    />
                </div>
            </div>
        </section>
    );
}
