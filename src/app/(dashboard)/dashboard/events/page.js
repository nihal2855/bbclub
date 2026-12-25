"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Inter } from "next/font/google";
import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    onSnapshot,
    serverTimestamp,
    setDoc,
} from "firebase/firestore";
import {
    AlertCircle,
    ArrowDown,
    ArrowUp,
    CalendarClock,
    CalendarDays,
    CheckCircle2,
    CircleCheck,
    Clock,
    ExternalLink,
    MapPin,
    Pencil,
    Plus,
    Radio,
    RefreshCw,
    Save,
    Search,
    Trash2,
    X,
} from "lucide-react";
import { db } from "@/lib/firebase";
import RichTextEditor from "@/components/RichTextEditor";
import {
    formatEventDateRange,
    getEventStatus,
    isSafeHttpUrl,
    slugifyTitle,
    sortEventsWithStatus,
} from "@/lib/events";
import { sanitizeEventHtml, stripHtmlToText } from "@/lib/sanitizeHtml";

const inter = Inter({ subsets: ["latin"], display: "swap" });

const COLLECTION_NAME = "events";
const CATEGORY_SUGGESTIONS = [
    "Expo",
    "Workshop",
    "Competition",
    "Seminar",
    "Webinar",
    "Talk",
    "Bootcamp",
    "Networking",
];

const MAX_RAW_FILE_SIZE_MB = 15;
const MAX_UPLOAD_SIZE_MB = 5;
const MAX_COVER_DIMENSION = 1200;
const MAX_LOGO_DIMENSION = 600;
const IMAGE_QUALITY = 0.84;

const inputClass = `${inter.className} h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-900 caret-[#0d4a85] [color-scheme:light] placeholder:font-normal placeholder:text-slate-400 transition-colors focus:border-[#0d4a85] focus:outline-none focus:ring-2 focus:ring-[#0d4a85]/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500`;

const STATUS_META = {
    upcoming: {
        label: "Upcoming",
        Icon: CalendarClock,
        style: "border-amber-200 bg-amber-50 text-amber-800",
    },
    running: {
        label: "Running",
        Icon: Radio,
        style: "border-emerald-200 bg-emerald-50 text-emerald-800",
    },
    ended: {
        label: "Ended",
        Icon: CircleCheck,
        style: "border-slate-200 bg-slate-100 text-slate-700",
    },
};

function makeId(prefix = "id") {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatFileSize(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function replaceExtension(filename, newExt) {
    const base = String(filename || "image")
        .replace(/\.[^/.]+$/, "")
        .trim();
    return `${base || "image"}.${newExt}`;
}

function loadImageElement(file) {
    return new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new window.Image();
        img.onload = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(img);
        };
        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error("Could not read this image file."));
        };
        img.src = objectUrl;
    });
}

function canvasToBlob(canvas, type, quality) {
    return new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), type, quality);
    });
}

async function compressImage(file, maxDimension, preserveAlpha = false) {
    if (file.type === "image/svg+xml" || file.type === "image/gif") {
        return file;
    }

    const img = await loadImageElement(file);
    const srcWidth = img.naturalWidth || img.width;
    const srcHeight = img.naturalHeight || img.height;
    if (!srcWidth || !srcHeight) {
        throw new Error("Invalid image dimensions.");
    }

    const scale = Math.min(1, maxDimension / Math.max(srcWidth, srcHeight));
    const targetWidth = Math.max(1, Math.round(srcWidth * scale));
    const targetHeight = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Your browser could not optimize this image.");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    // WebP preserves transparency for sponsor logos
    let blob = await canvasToBlob(canvas, "image/webp", IMAGE_QUALITY);
    let outputType = "image/webp";
    let outputExt = "webp";

    if (!blob || blob.type !== "image/webp") {
        if (preserveAlpha) {
            blob = await canvasToBlob(canvas, "image/png");
            outputType = "image/png";
            outputExt = "png";
        } else {
            ctx.globalCompositeOperation = "destination-over";
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, targetWidth, targetHeight);
            ctx.globalCompositeOperation = "source-over";
            blob = await canvasToBlob(canvas, "image/jpeg", IMAGE_QUALITY);
            outputType = "image/jpeg";
            outputExt = "jpg";
        }
    }

    if (!blob) throw new Error("Failed to compress image.");
    if (scale >= 1 && blob.size >= file.size) return file;

    return new File([blob], replaceExtension(file.name, outputExt), {
        type: outputType,
        lastModified: Date.now(),
    });
}

async function uploadToImageKit(file, folder) {
    const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
    if (!publicKey) {
        throw new Error("NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY is not set in .env.");
    }

    const authRes = await fetch("/api/imagekit-auth", { cache: "no-store" });
    if (!authRes.ok) {
        throw new Error("Failed to get ImageKit upload signature.");
    }
    const { token, expire, signature } = await authRes.json();

    const formData = new FormData();
    formData.append("file", file);
    formData.append("fileName", file.name);
    formData.append("publicKey", publicKey);
    formData.append("signature", signature);
    formData.append("expire", String(expire));
    formData.append("token", token);
    formData.append("folder", folder);
    formData.append("useUniqueFileName", "true");

    const uploadRes = await fetch(
        "https://upload.imagekit.io/api/v1/files/upload",
        { method: "POST", body: formData }
    );

    const uploadData = await uploadRes.json();
    if (!uploadRes.ok || !uploadData?.url) {
        throw new Error(uploadData?.message || "ImageKit upload failed.");
    }

    return { url: uploadData.url, fileId: uploadData.fileId || "" };
}

async function deleteFromImageKit(fileId) {
    if (!fileId) return { ok: true };
    try {
        const res = await fetch("/api/imagekit-delete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileId }),
        });
        return { ok: res.ok };
    } catch (err) {
        console.error("Failed to delete from ImageKit:", err);
        return { ok: false };
    }
}

async function revalidateEventsCache(slug = "") {
    try {
        const res = await fetch("/api/revalidate-events", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ slug }),
        });
        return { ok: res.ok };
    } catch (err) {
        console.error("Failed to revalidate events cache:", err);
        return { ok: false };
    }
}

function normalizeUrl(raw = "") {
    const value = String(raw || "").trim();
    if (!value) return { url: "", error: "" };
    if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:\/\//i.test(value)) {
        return { url: "", error: "URL must start with http:// or https://." };
    }
    const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    try {
        const parsed = new URL(candidate);
        if (!parsed.hostname || !parsed.hostname.includes(".")) {
            return { url: "", error: "Please enter a valid URL." };
        }
        return { url: parsed.toString(), error: "" };
    } catch {
        return { url: "", error: "Please enter a valid URL." };
    }
}

export default function EventsManagementPage() {
    const formRef = useRef(null);
    const coverInputRef = useRef(null);

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [serverNowMs, setServerNowMs] = useState(null);

    const [message, setMessage] = useState({ type: "", text: "" });
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [refreshingCache, setRefreshingCache] = useState(false);

    // Form state
    const [editingEvent, setEditingEvent] = useState(null);
    const [title, setTitle] = useState("");
    const [slug, setSlug] = useState("");
    const [slugTouched, setSlugTouched] = useState(false);
    const [category, setCategory] = useState("");
    const [shortText, setShortText] = useState("");
    const [dateMode, setDateMode] = useState("single"); // "single" | "multiple"
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [timeText, setTimeText] = useState("");
    const [venue, setVenue] = useState("");
    const [facebookUrl, setFacebookUrl] = useState("");
    const [aboutHtml, setAboutHtml] = useState("");

    // Cover image state
    const [existingCover, setExistingCover] = useState("");
    const [existingCoverFileId, setExistingCoverFileId] = useState("");
    const [coverFile, setCoverFile] = useState(null);
    const [coverPreview, setCoverPreview] = useState("");
    const [coverSizeNote, setCoverSizeNote] = useState("");
    const [removeExistingCover, setRemoveExistingCover] = useState(false);
    const [compressingCover, setCompressingCover] = useState(false);

    // Sponsors state
    const [sponsors, setSponsors] = useState([]);
    const [saving, setSaving] = useState(false);

    // Delete modal state
    const [deletingEvent, setDeletingEvent] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Fetch real server time (never rely on local clock for status badges)
    useEffect(() => {
        let active = true;
        async function loadServerTime() {
            try {
                const res = await fetch("/api/server-time", { cache: "no-store" });
                if (!res.ok) return;
                const data = await res.json();
                if (active && Number.isFinite(data?.now)) {
                    setServerNowMs(data.now);
                }
            } catch (err) {
                console.error("Failed to fetch server time:", err);
            }
        }
        loadServerTime();
        return () => {
            active = false;
        };
    }, []);

    // Subscribe to events collection in real time
    useEffect(() => {
        const unsubscribe = onSnapshot(
            collection(db, COLLECTION_NAME),
            (snapshot) => {
                const list = snapshot.docs.map((docSnap) => {
                    const data = docSnap.data() || {};
                    return {
                        id: docSnap.id,
                        slug: data.slug || docSnap.id,
                        title: data.title || "",
                        category: data.category || "",
                        text: data.text || "",
                        dateMode: data.dateMode === "single" ? "single" : "multiple",
                        start: data.start || "",
                        end: data.end || data.start || "",
                        time: data.time || "",
                        venue: data.venue || "",
                        facebookUrl: data.facebookUrl || "",
                        image: data.image || "",
                        imageFileId: data.imageFileId || "",
                        aboutHtml: data.aboutHtml || "",
                        sponsors: Array.isArray(data.sponsors) ? data.sponsors : [],
                    };
                });
                setEvents(list);
                setLoading(false);
            },
            (err) => {
                console.error("Failed to load events:", err);
                setMessage({
                    type: "error",
                    text:
                        err.code === "permission-denied"
                            ? "Permission denied. Please sign in as a verified Admin or Editor."
                            : `Failed to load events: ${err.message}`,
                });
                setLoading(false);
            }
        );
        return () => unsubscribe();
    }, []);

    // Manage cover preview blob URL cleanup
    useEffect(() => {
        if (!coverFile) {
            setCoverPreview("");
            return;
        }
        const url = URL.createObjectURL(coverFile);
        setCoverPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [coverFile]);

    // Revoke any sponsor preview URLs on unmount
    useEffect(() => {
        return () => {
            sponsors.forEach((s) => {
                if (s.previewUrl) URL.revokeObjectURL(s.previewUrl);
            });
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const eventsWithStatus = useMemo(() => {
        const withStatus = events.map((ev) => ({
            ...ev,
            status:
                serverNowMs !== null
                    ? getEventStatus(ev.start, ev.end, serverNowMs)
                    : null,
        }));
        return serverNowMs !== null ? sortEventsWithStatus(withStatus) : withStatus;
    }, [events, serverNowMs]);

    const counts = useMemo(
        () => ({
            all: eventsWithStatus.length,
            upcoming: eventsWithStatus.filter((e) => e.status === "upcoming").length,
            running: eventsWithStatus.filter((e) => e.status === "running").length,
            ended: eventsWithStatus.filter((e) => e.status === "ended").length,
        }),
        [eventsWithStatus]
    );

    const filteredEvents = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return eventsWithStatus.filter((ev) => {
            if (statusFilter !== "all" && ev.status !== statusFilter) return false;
            if (!q) return true;
            return [ev.title, ev.slug, ev.category, ev.venue, ev.text]
                .filter(Boolean)
                .join(" ")
                .toLowerCase()
                .includes(q);
        });
    }, [eventsWithStatus, searchQuery, statusFilter]);

    function resetForm() {
        sponsors.forEach((s) => {
            if (s.previewUrl) URL.revokeObjectURL(s.previewUrl);
        });

        setEditingEvent(null);
        setTitle("");
        setSlug("");
        setSlugTouched(false);
        setCategory("");
        setShortText("");
        setDateMode("single");
        setStartDate("");
        setEndDate("");
        setTimeText("");
        setVenue("");
        setFacebookUrl("");
        setAboutHtml("");

        setExistingCover("");
        setExistingCoverFileId("");
        setCoverFile(null);
        setCoverSizeNote("");
        setRemoveExistingCover(false);
        if (coverInputRef.current) coverInputRef.current.value = "";

        setSponsors([]);
    }

    function startEdit(ev) {
        sponsors.forEach((s) => {
            if (s.previewUrl) URL.revokeObjectURL(s.previewUrl);
        });

        setMessage({ type: "", text: "" });
        setEditingEvent(ev);
        setTitle(ev.title || "");
        setSlug(ev.slug || ev.id);
        setSlugTouched(true);
        setCategory(ev.category || "");
        setShortText(ev.text || "");
        const resolvedMode =
            ev.dateMode === "single" || !ev.end || ev.end === ev.start
                ? "single"
                : "multiple";
        setDateMode(resolvedMode);
        setStartDate(ev.start || "");
        setEndDate(resolvedMode === "multiple" ? ev.end || ev.start || "" : "");
        setTimeText(ev.time || "");
        setVenue(ev.venue || "");
        setFacebookUrl(ev.facebookUrl || "");
        setAboutHtml(ev.aboutHtml || "");

        setExistingCover(ev.image || "");
        setExistingCoverFileId(ev.imageFileId || "");
        setCoverFile(null);
        setCoverSizeNote("");
        setRemoveExistingCover(false);
        if (coverInputRef.current) coverInputRef.current.value = "";

        setSponsors(
            (ev.sponsors || []).map((s, idx) => ({
                id: s.id || makeId(`sp-${idx}`),
                name: s.name || "",
                logo: s.logo || "",
                fileId: s.fileId || "",
                pendingFile: null,
                previewUrl: "",
                sizeNote: "",
                compressing: false,
            }))
        );

        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function handleTitleChange(value) {
        setTitle(value);
        if (!editingEvent && !slugTouched) {
            setSlug(slugifyTitle(value));
        }
    }

    function handleDateModeChange(mode) {
        setDateMode(mode);
        if (mode === "multiple" && startDate && (!endDate || endDate < startDate)) {
            setEndDate(startDate);
        }
    }

    async function handleCoverChange(e) {
        setMessage({ type: "", text: "" });
        const file = e.target.files?.[0];
        if (!file) {
            setCoverFile(null);
            setCoverSizeNote("");
            return;
        }

        if (!file.type.startsWith("image/")) {
            setMessage({
                type: "error",
                text: "Please select a valid image file (JPG, PNG, WebP, or AVIF).",
            });
            if (coverInputRef.current) coverInputRef.current.value = "";
            return;
        }

        if (file.size > MAX_RAW_FILE_SIZE_MB * 1024 * 1024) {
            setMessage({
                type: "error",
                text: `Original cover image must be under ${MAX_RAW_FILE_SIZE_MB} MB.`,
            });
            if (coverInputRef.current) coverInputRef.current.value = "";
            return;
        }

        setCompressingCover(true);
        try {
            const optimized = await compressImage(file, MAX_COVER_DIMENSION, false);
            if (optimized.size > MAX_UPLOAD_SIZE_MB * 1024 * 1024) {
                setMessage({
                    type: "error",
                    text: `Compressed cover is still over ${MAX_UPLOAD_SIZE_MB} MB.`,
                });
                if (coverInputRef.current) coverInputRef.current.value = "";
                return;
            }
            setCoverFile(optimized);
            setRemoveExistingCover(false);
            setCoverSizeNote(
                `${formatFileSize(file.size)} → ${formatFileSize(optimized.size)}`
            );
        } catch (err) {
            setMessage({
                type: "error",
                text: err.message || "Failed to optimize cover image.",
            });
            if (coverInputRef.current) coverInputRef.current.value = "";
        } finally {
            setCompressingCover(false);
        }
    }

    function addSponsorRow() {
        setSponsors((prev) => [
            ...prev,
            {
                id: makeId("sponsor"),
                name: "",
                logo: "",
                fileId: "",
                pendingFile: null,
                previewUrl: "",
                sizeNote: "",
                compressing: false,
            },
        ]);
    }

    function updateSponsorName(id, value) {
        setSponsors((prev) =>
            prev.map((s) => (s.id === id ? { ...s, name: value } : s))
        );
    }

    function moveSponsor(index, dir) {
        setSponsors((prev) => {
            const target = index + dir;
            if (target < 0 || target >= prev.length) return prev;
            const copy = [...prev];
            [copy[index], copy[target]] = [copy[target], copy[index]];
            return copy;
        });
    }

    function removeSponsorRow(id) {
        setSponsors((prev) => {
            const target = prev.find((s) => s.id === id);
            if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
            return prev.filter((s) => s.id !== id);
        });
    }

    function removeSponsorLogo(id) {
        setSponsors((prev) =>
            prev.map((s) => {
                if (s.id !== id) return s;
                if (s.previewUrl) URL.revokeObjectURL(s.previewUrl);
                return {
                    ...s,
                    logo: "",
                    fileId: "",
                    pendingFile: null,
                    previewUrl: "",
                    sizeNote: "",
                };
            })
        );
    }

    async function handleSponsorLogoChange(id, file) {
        if (!file) return;
        setMessage({ type: "", text: "" });

        if (!file.type.startsWith("image/")) {
            setMessage({ type: "error", text: "Sponsor logo must be an image file." });
            return;
        }

        if (file.size > MAX_RAW_FILE_SIZE_MB * 1024 * 1024) {
            setMessage({
                type: "error",
                text: `Sponsor logo must be under ${MAX_RAW_FILE_SIZE_MB} MB.`,
            });
            return;
        }

        setSponsors((prev) =>
            prev.map((s) => (s.id === id ? { ...s, compressing: true } : s))
        );

        try {
            const optimized = await compressImage(file, MAX_LOGO_DIMENSION, true);
            if (optimized.size > MAX_UPLOAD_SIZE_MB * 1024 * 1024) {
                setMessage({
                    type: "error",
                    text: `Compressed sponsor logo is still over ${MAX_UPLOAD_SIZE_MB} MB.`,
                });
                setSponsors((prev) =>
                    prev.map((s) => (s.id === id ? { ...s, compressing: false } : s))
                );
                return;
            }

            const previewUrl = URL.createObjectURL(optimized);
            setSponsors((prev) =>
                prev.map((s) => {
                    if (s.id !== id) return s;
                    if (s.previewUrl) URL.revokeObjectURL(s.previewUrl);
                    return {
                        ...s,
                        pendingFile: optimized,
                        previewUrl,
                        sizeNote: `${formatFileSize(file.size)} → ${formatFileSize(optimized.size)}`,
                        compressing: false,
                    };
                })
            );
        } catch (err) {
            setMessage({
                type: "error",
                text: err.message || "Failed to optimize sponsor logo.",
            });
            setSponsors((prev) =>
                prev.map((s) => (s.id === id ? { ...s, compressing: false } : s))
            );
        }
    }

    async function handleRefreshCache() {
        if (refreshingCache) return;
        setRefreshingCache(true);
        setMessage({ type: "", text: "" });
        try {
            const res = await revalidateEventsCache();
            setMessage(
                res.ok
                    ? { type: "success", text: "Events cache refreshed successfully." }
                    : { type: "error", text: "Failed to refresh events cache." }
            );
        } finally {
            setRefreshingCache(false);
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (saving || compressingCover) return;
        if (sponsors.some((s) => s.compressing)) return;

        setMessage({ type: "", text: "" });

        const cleanTitle = title.trim();
        const cleanSlug = editingEvent ? editingEvent.slug : slugifyTitle(slug || title);
        const cleanCategory = category.trim();
        const cleanShortText = shortText.trim();
        const cleanTime = timeText.trim();
        const cleanVenue = venue.trim();
        const cleanStart = startDate.trim();
        const cleanEnd = dateMode === "single" ? cleanStart : endDate.trim();

        if (!cleanTitle) {
            setMessage({ type: "error", text: "Event title is required." });
            return;
        }
        if (!cleanSlug) {
            setMessage({ type: "error", text: "A valid URL slug is required." });
            return;
        }
        if (!cleanCategory) {
            setMessage({ type: "error", text: "Event category is required." });
            return;
        }
        if (!cleanShortText) {
            setMessage({
                type: "error",
                text: "Short card summary is required.",
            });
            return;
        }
        if (!cleanStart) {
            setMessage({ type: "error", text: "Please select an event date." });
            return;
        }
        if (dateMode === "multiple") {
            if (!cleanEnd) {
                setMessage({
                    type: "error",
                    text: "Please select an end date for a multi-day event.",
                });
                return;
            }
            if (cleanEnd < cleanStart) {
                setMessage({
                    type: "error",
                    text: "End date cannot be earlier than start date.",
                });
                return;
            }
        }
        if (!cleanVenue) {
            setMessage({ type: "error", text: "Event venue is required." });
            return;
        }

        const { url: cleanFbUrl, error: fbError } = normalizeUrl(facebookUrl);
        if (fbError) {
            setMessage({ type: "error", text: `Facebook link: ${fbError}` });
            return;
        }

        const cleanAboutHtml = sanitizeEventHtml(aboutHtml);
        const hasAbout = Boolean(stripHtmlToText(cleanAboutHtml));
        if (!hasAbout) {
            setMessage({
                type: "error",
                text: "Please write details inside 'About this event'.",
            });
            return;
        }

        const validSponsorDrafts = sponsors.filter(
            (s) => s.name.trim() || s.logo || s.pendingFile
        );

        setSaving(true);
        const newlyUploadedFileIds = [];

        try {
            const eventDocRef = doc(db, COLLECTION_NAME, cleanSlug);

            // Prevent overwriting an existing event when creating a new one
            if (!editingEvent) {
                const existingSnap = await getDoc(eventDocRef);
                if (existingSnap.exists()) {
                    setMessage({
                        type: "error",
                        text: `An event with slug "${cleanSlug}" already exists. Please use a different URL slug.`,
                    });
                    setSaving(false);
                    return;
                }
            }

            // Collect original ImageKit fileIds for post-save cleanup
            const originalFileIds = new Set();
            if (editingEvent?.imageFileId) originalFileIds.add(editingEvent.imageFileId);
            editingEvent?.sponsors?.forEach((s) => {
                if (s.fileId) originalFileIds.add(s.fileId);
            });

            // 1. Cover image upload if selected
            let nextImage = removeExistingCover ? "" : existingCover;
            let nextImageFileId = removeExistingCover ? "" : existingCoverFileId;

            if (coverFile) {
                const uploaded = await uploadToImageKit(coverFile, "/events");
                nextImage = uploaded.url;
                nextImageFileId = uploaded.fileId;
                if (uploaded.fileId) newlyUploadedFileIds.push(uploaded.fileId);
            }

            // 2. Upload any new sponsor logos
            const finalSponsors = [];
            for (const s of validSponsorDrafts) {
                let logoUrl = s.logo || "";
                let logoFileId = s.fileId || "";

                if (s.pendingFile) {
                    const uploaded = await uploadToImageKit(
                        s.pendingFile,
                        "/events/sponsors"
                    );
                    logoUrl = uploaded.url;
                    logoFileId = uploaded.fileId;
                    if (uploaded.fileId) newlyUploadedFileIds.push(uploaded.fileId);
                }

                finalSponsors.push({
                    id: s.id,
                    name: s.name.trim(),
                    logo: logoUrl,
                    fileId: logoFileId,
                });
            }

            // 3. Save document in Firestore
            const payload = {
                slug: cleanSlug,
                title: cleanTitle,
                category: cleanCategory,
                text: cleanShortText,
                dateMode,
                start: cleanStart,
                end: cleanEnd,
                time: cleanTime,
                venue: cleanVenue,
                facebookUrl: cleanFbUrl,
                image: nextImage,
                imageFileId: nextImageFileId,
                aboutHtml: cleanAboutHtml,
                sponsors: finalSponsors,
                published: true,
                updatedAt: serverTimestamp(),
            };

            if (!editingEvent) {
                payload.createdAt = serverTimestamp();
            }

            await setDoc(eventDocRef, payload, { merge: Boolean(editingEvent) });

            // 4. Clean up replaced/removed ImageKit assets after DB save succeeds
            const keptFileIds = new Set();
            if (nextImageFileId) keptFileIds.add(nextImageFileId);
            finalSponsors.forEach((s) => {
                if (s.fileId) keptFileIds.add(s.fileId);
            });

            const cleanupTargets = [...originalFileIds].filter(
                (fid) => !keptFileIds.has(fid)
            );
            await Promise.all(cleanupTargets.map((fid) => deleteFromImageKit(fid)));

            // 5. Revalidate Next.js cache
            const cacheRes = await revalidateEventsCache(cleanSlug);

            const actionLabel = editingEvent ? "updated" : "created";
            resetForm();
            setMessage({
                type: "success",
                text: cacheRes.ok
                    ? `Event "${cleanTitle}" ${actionLabel} and cache refreshed.`
                    : `Event "${cleanTitle}" ${actionLabel}, but cache refresh failed—please click Refresh Cache.`,
            });
        } catch (err) {
            // Roll back newly uploaded files if Firestore save failed
            if (newlyUploadedFileIds.length > 0) {
                await Promise.all(
                    newlyUploadedFileIds.map((fid) => deleteFromImageKit(fid))
                );
            }
            console.error("Failed to save event:", err);
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. Please sign in as a verified Admin or Editor."
                        : err.message || "Failed to save event.",
            });
        } finally {
            setSaving(false);
        }
    }

    async function handleConfirmDelete() {
        if (!deletingEvent || deleting) return;
        setDeleting(true);
        setMessage({ type: "", text: "" });

        const target = deletingEvent;
        try {
            await deleteDoc(doc(db, COLLECTION_NAME, target.slug));

            const fileIdsToDelete = [];
            if (target.imageFileId) fileIdsToDelete.push(target.imageFileId);
            target.sponsors?.forEach((s) => {
                if (s.fileId) fileIdsToDelete.push(s.fileId);
            });

            if (fileIdsToDelete.length > 0) {
                await Promise.all(fileIdsToDelete.map((fid) => deleteFromImageKit(fid)));
            }

            if (editingEvent?.slug === target.slug) {
                resetForm();
            }

            const cacheRes = await revalidateEventsCache(target.slug);
            setDeletingEvent(null);
            setMessage({
                type: "success",
                text: cacheRes.ok
                    ? `Deleted "${target.title}" and refreshed cache.`
                    : `Deleted "${target.title}". Click Refresh Cache if it still appears.`,
            });
        } catch (err) {
            console.error("Failed to delete event:", err);
            setMessage({
                type: "error",
                text:
                    err.code === "permission-denied"
                        ? "Permission denied. Please sign in as a verified Admin or Editor."
                        : err.message || "Failed to delete event.",
            });
        } finally {
            setDeleting(false);
        }
    }

    const activeCoverDisplay = coverPreview
        ? coverPreview
        : !removeExistingCover && isSafeHttpUrl(existingCover)
            ? existingCover
            : "";

    return (
        <main className="container mx-auto px-4 py-10 sm:px-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-[#0d4a85] sm:text-3xl">
                        Events Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Create and manage club events with single or multi-day dates, rich
                        descriptions, cover photos, and sponsors. Status updates
                        automatically using real server time.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        onClick={handleRefreshCache}
                        disabled={refreshingCache}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#0d4a85] hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <RefreshCw
                            className={`h-4 w-4 ${refreshingCache ? "animate-spin" : ""}`}
                            aria-hidden="true"
                        />
                        {refreshingCache ? "Refreshing..." : "Refresh Cache"}
                    </button>

                    <Link
                        href="/events"
                        className="rounded-lg border border-[#0d4a85] px-4 py-2 text-sm font-semibold text-[#0d4a85] transition hover:bg-[#0d4a85] hover:text-white"
                    >
                        View Events →
                    </Link>
                </div>
            </div>

            {/* Status message */}
            {message.text && (
                <div
                    role={message.type === "error" ? "alert" : "status"}
                    className={`mt-6 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${message.type === "error"
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700"
                        }`}
                >
                    {message.type === "error" ? (
                        <AlertCircle
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />
                    ) : (
                        <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />
                    )}
                    <p className="flex-1">{message.text}</p>
                    <button
                        type="button"
                        onClick={() => setMessage({ type: "", text: "" })}
                        aria-label="Dismiss message"
                        className="cursor-pointer rounded p-0.5 hover:bg-black/5"
                    >
                        <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>
            )}

            {/* Create / Edit Form */}
            <section
                ref={formRef}
                className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
            >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#0d4a85]/15 bg-[#0d4a85]/5 text-[#0d4a85]">
                            <CalendarDays className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                            <h2 className="text-base font-semibold text-[#0d4a85] sm:text-lg">
                                {editingEvent ? "Edit Event" : "Add New Event"}
                            </h2>
                            {editingEvent && (
                                <p className="text-xs text-slate-500">
                                    Editing: {editingEvent.title}
                                </p>
                            )}
                        </div>
                    </div>

                    {editingEvent && (
                        <button
                            type="button"
                            onClick={resetForm}
                            disabled={saving}
                            className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                            Cancel Edit
                        </button>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-6">
                    {/* Basic Info */}
                    <div className="grid gap-4 md:grid-cols-2">
                        <div>
                            <label
                                htmlFor="ev-title"
                                className="mb-1.5 block text-xs font-medium text-slate-700"
                            >
                                Event Title *
                            </label>
                            <input
                                id="ev-title"
                                type="text"
                                required
                                value={title}
                                onChange={(e) => handleTitleChange(e.target.value)}
                                disabled={saving}
                                placeholder="e.g. BUFT National Entrepreneurship Expo 3.0"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="ev-slug"
                                className="mb-1.5 block text-xs font-medium text-slate-700"
                            >
                                URL Slug * {editingEvent ? "(locked)" : "(auto-generated)"}
                            </label>
                            <input
                                id="ev-slug"
                                type="text"
                                required
                                value={slug}
                                onChange={(e) => {
                                    setSlugTouched(true);
                                    setSlug(e.target.value);
                                }}
                                onBlur={() => setSlug((s) => slugifyTitle(s))}
                                disabled={saving || Boolean(editingEvent)}
                                placeholder="buft-national-entrepreneurship-expo-3"
                                className={inputClass}
                            />
                            <p className="mt-1 text-[11px] text-slate-500">
                                Page link: /events/{slugifyTitle(slug) || "event-slug"}
                            </p>
                        </div>

                        <div>
                            <label
                                htmlFor="ev-category"
                                className="mb-1.5 block text-xs font-medium text-slate-700"
                            >
                                Category *
                            </label>
                            <input
                                id="ev-category"
                                type="text"
                                list="event-category-list"
                                required
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                disabled={saving}
                                placeholder="Expo, Workshop, Competition..."
                                className={inputClass}
                            />
                            <datalist id="event-category-list">
                                {CATEGORY_SUGGESTIONS.map((cat) => (
                                    <option key={cat} value={cat} />
                                ))}
                            </datalist>
                        </div>

                        <div>
                            <label
                                htmlFor="ev-venue"
                                className="mb-1.5 block text-xs font-medium text-slate-700"
                            >
                                Venue *
                            </label>
                            <input
                                id="ev-venue"
                                type="text"
                                required
                                value={venue}
                                onChange={(e) => setVenue(e.target.value)}
                                disabled={saving}
                                placeholder="e.g. BUFT Auditorium"
                                className={inputClass}
                            />
                        </div>
                    </div>

                    {/* Date Mode Toggle & Date Picker */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold text-slate-900">
                                    Event Date *
                                </p>
                                <p className="text-[11px] text-slate-500">
                                    Status updates automatically by Bangladesh Time (+06:00) on
                                    the server.
                                </p>
                            </div>

                            <div
                                role="group"
                                aria-label="Event date duration"
                                className="inline-flex rounded-lg border border-slate-200 bg-white p-1"
                            >
                                <button
                                    type="button"
                                    disabled={saving}
                                    aria-pressed={dateMode === "single"}
                                    onClick={() => handleDateModeChange("single")}
                                    className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition ${dateMode === "single"
                                            ? "bg-[#0d4a85] text-white"
                                            : "text-slate-600 hover:text-[#0d4a85]"
                                        }`}
                                >
                                    Single Day
                                </button>
                                <button
                                    type="button"
                                    disabled={saving}
                                    aria-pressed={dateMode === "multiple"}
                                    onClick={() => handleDateModeChange("multiple")}
                                    className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition ${dateMode === "multiple"
                                            ? "bg-[#0d4a85] text-white"
                                            : "text-slate-600 hover:text-[#0d4a85]"
                                        }`}
                                >
                                    Multiple Days
                                </button>
                            </div>
                        </div>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <label
                                    htmlFor="ev-start-date"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    {dateMode === "single" ? "Date *" : "Start Date *"}
                                </label>
                                <input
                                    id="ev-start-date"
                                    type="date"
                                    required
                                    value={startDate}
                                    onChange={(e) => {
                                        const nextStart = e.target.value;
                                        setStartDate(nextStart);
                                        if (dateMode === "multiple" && endDate && endDate < nextStart) {
                                            setEndDate(nextStart);
                                        }
                                    }}
                                    disabled={saving}
                                    className={inputClass}
                                />
                            </div>

                            {dateMode === "multiple" && (
                                <div>
                                    <label
                                        htmlFor="ev-end-date"
                                        className="mb-1.5 block text-xs font-medium text-slate-700"
                                    >
                                        End Date *
                                    </label>
                                    <input
                                        id="ev-end-date"
                                        type="date"
                                        required
                                        min={startDate || undefined}
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        disabled={saving}
                                        className={inputClass}
                                    />
                                </div>
                            )}

                            <div>
                                <label
                                    htmlFor="ev-time"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Time (optional)
                                </label>
                                <input
                                    id="ev-time"
                                    type="text"
                                    value={timeText}
                                    onChange={(e) => setTimeText(e.target.value)}
                                    disabled={saving}
                                    placeholder="e.g. 10:00 AM – 5:00 PM"
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Short Summary & Facebook Link */}
                    <div className="grid gap-4 md:grid-cols-2">
                        <div>
                            <div className="mb-1.5 flex items-center justify-between">
                                <label
                                    htmlFor="ev-short-text"
                                    className="block text-xs font-medium text-slate-700"
                                >
                                    Short Card Summary *
                                </label>
                                <span className="text-[11px] text-slate-400">
                                    {shortText.length}/220
                                </span>
                            </div>
                            <textarea
                                id="ev-short-text"
                                rows={3}
                                maxLength={220}
                                required
                                value={shortText}
                                onChange={(e) => setShortText(e.target.value)}
                                disabled={saving}
                                placeholder="One or two short lines shown on the events card..."
                                className={`${inter.className} w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 caret-[#0d4a85] [color-scheme:light] placeholder:font-normal placeholder:text-slate-400 focus:border-[#0d4a85] focus:outline-none focus:ring-2 focus:ring-[#0d4a85]/20 disabled:cursor-not-allowed disabled:bg-slate-50`}
                            />
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label
                                    htmlFor="ev-fb"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Facebook Event Link (optional)
                                </label>
                                <input
                                    id="ev-fb"
                                    type="text"
                                    value={facebookUrl}
                                    onChange={(e) => setFacebookUrl(e.target.value)}
                                    disabled={saving}
                                    placeholder="https://www.facebook.com/events/..."
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="ev-cover"
                                    className="mb-1.5 block text-xs font-medium text-slate-700"
                                >
                                    Cover Image (optional, 16:9 recommended, auto WebP)
                                </label>
                                <input
                                    id="ev-cover"
                                    ref={coverInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleCoverChange}
                                    disabled={saving}
                                    className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-[#0d4a85] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#093866]"
                                />
                                {compressingCover && (
                                    <p className="mt-1.5 text-xs text-slate-500">
                                        Optimizing cover image...
                                    </p>
                                )}
                                {coverSizeNote && (
                                    <p className="mt-1.5 text-xs font-medium text-emerald-700">
                                        Ready: {coverSizeNote}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Cover Preview */}
                    {activeCoverDisplay && (
                        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
                            <div className="relative h-24 w-44 shrink-0 overflow-hidden rounded-lg bg-[#0d4a85]">
                                {coverPreview ? (
                                    <img
                                        src={coverPreview}
                                        alt="Cover preview"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <Image
                                        src={activeCoverDisplay}
                                        alt="Current cover"
                                        fill
                                        sizes="176px"
                                        className="object-cover"
                                    />
                                )}
                            </div>
                            <div className="space-y-1.5 text-xs">
                                <p className="font-semibold text-slate-700">
                                    {coverPreview ? "New cover ready to upload" : "Current cover"}
                                </p>
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => {
                                        if (coverFile) {
                                            setCoverFile(null);
                                            setCoverSizeNote("");
                                            if (coverInputRef.current) coverInputRef.current.value = "";
                                        } else {
                                            setRemoveExistingCover(true);
                                        }
                                    }}
                                    className="cursor-pointer font-semibold text-red-600 hover:underline disabled:opacity-50"
                                >
                                    {coverFile ? "Cancel new cover" : "Remove cover"}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Rich Text Editor: About this event */}
                    <div>
                        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                            <label className="text-xs font-semibold text-slate-700">
                                About this event * (Rich Text Designer)
                            </label>
                            <span className="text-[11px] text-slate-500">
                                Format headings, bold, lists, colors, quotes, and links directly
                            </span>
                        </div>
                        <RichTextEditor
                            value={aboutHtml}
                            onChange={setAboutHtml}
                            disabled={saving}
                        />
                    </div>

                    {/* Sponsors */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h3 className="text-sm font-semibold text-slate-900">
                                    Sponsors (optional)
                                </h3>
                                <p className="text-[11px] text-slate-500">
                                    Upload a transparent logo or just enter the sponsor name.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={addSponsorRow}
                                disabled={saving}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#0d4a85] bg-white px-3 py-1.5 text-xs font-semibold text-[#0d4a85] transition hover:bg-[#0d4a85] hover:text-white disabled:opacity-50"
                            >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                Add Sponsor
                            </button>
                        </div>

                        {sponsors.length > 0 && (
                            <div className="mt-4 space-y-3">
                                {sponsors.map((sponsor, idx) => {
                                    const preview = sponsor.previewUrl || sponsor.logo;
                                    return (
                                        <div
                                            key={sponsor.id}
                                            className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"
                                        >
                                            {/* Logo preview */}
                                            <div className="relative flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-1">
                                                {sponsor.compressing ? (
                                                    <span
                                                        className="loading loading-spinner loading-xs text-[#0d4a85]"
                                                        aria-hidden="true"
                                                    />
                                                ) : preview ? (
                                                    <img
                                                        src={preview}
                                                        alt={sponsor.name || "Sponsor logo"}
                                                        className="h-full w-full object-contain"
                                                    />
                                                ) : (
                                                    <span className="text-[10px] font-medium text-slate-400">
                                                        No logo
                                                    </span>
                                                )}
                                            </div>

                                            <div className="min-w-[180px] flex-1 space-y-2">
                                                <input
                                                    type="text"
                                                    value={sponsor.name}
                                                    onChange={(e) =>
                                                        updateSponsorName(sponsor.id, e.target.value)
                                                    }
                                                    disabled={saving}
                                                    placeholder="Sponsor name"
                                                    className={`${inter.className} h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 focus:border-[#0d4a85] focus:outline-none`}
                                                />

                                                <div className="flex flex-wrap items-center gap-2">
                                                    <label className="cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#0d4a85] hover:text-[#0d4a85]">
                                                        {preview ? "Change Logo" : "Upload Logo"}
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            disabled={saving}
                                                            onChange={(e) => {
                                                                const f = e.target.files?.[0];
                                                                if (f) handleSponsorLogoChange(sponsor.id, f);
                                                                e.target.value = "";
                                                            }}
                                                            className="hidden"
                                                        />
                                                    </label>
                                                    {preview && (
                                                        <button
                                                            type="button"
                                                            onClick={() => removeSponsorLogo(sponsor.id)}
                                                            disabled={saving}
                                                            className="cursor-pointer text-[11px] font-medium text-red-600 hover:underline"
                                                        >
                                                            Remove logo
                                                        </button>
                                                    )}
                                                    {sponsor.sizeNote && (
                                                        <span className="text-[11px] text-emerald-700">
                                                            {sponsor.sizeNote}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => moveSponsor(idx, -1)}
                                                    disabled={saving || idx === 0}
                                                    aria-label="Move sponsor up"
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
                                                >
                                                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => moveSponsor(idx, 1)}
                                                    disabled={saving || idx === sponsors.length - 1}
                                                    aria-label="Move sponsor down"
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
                                                >
                                                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => removeSponsorRow(sponsor.id)}
                                                    disabled={saving}
                                                    aria-label="Remove sponsor"
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-40"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Submit */}
                    <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                        <button
                            type="submit"
                            disabled={saving || compressingCover || sponsors.some((s) => s.compressing)}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0d4a85] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#093866] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving ? (
                                <span
                                    className="loading loading-spinner loading-xs"
                                    aria-hidden="true"
                                />
                            ) : (
                                <Save className="h-4 w-4" aria-hidden="true" />
                            )}
                            {saving
                                ? editingEvent
                                    ? "Updating..."
                                    : "Creating..."
                                : editingEvent
                                    ? "Update Event"
                                    : "Publish Event"}
                        </button>

                        {editingEvent && (
                            <button
                                type="button"
                                onClick={resetForm}
                                disabled={saving}
                                className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </section>

            {/* Existing Events List */}
            <section className="mt-10">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="relative w-full sm:max-w-sm">
                        <Search
                            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                            aria-hidden="true"
                        />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search events..."
                            className={`${inputClass} pl-9`}
                        />
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {["all", "running", "upcoming", "ended"].map((key) => {
                            const active = statusFilter === key;
                            return (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setStatusFilter(key)}
                                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition ${active
                                            ? "border-[#0d4a85] bg-[#0d4a85] text-white"
                                            : "border-slate-200 bg-white text-slate-700 hover:border-[#0d4a85] hover:text-[#0d4a85]"
                                        }`}
                                >
                                    {key} ({counts[key]})
                                </button>
                            );
                        })}
                    </div>
                </div>

                {loading ? (
                    <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-slate-500">
                        <span
                            className="loading loading-spinner loading-md text-[#0d4a85]"
                            aria-hidden="true"
                        />
                        <p className="mt-3 text-sm font-medium">Loading events...</p>
                    </div>
                ) : filteredEvents.length === 0 ? (
                    <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-sm text-slate-500">
                        No events found. Use the form above to add your first event.
                    </div>
                ) : (
                    <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {filteredEvents.map((ev) => {
                            const status = ev.status ? STATUS_META[ev.status] : null;
                            const dateRange = formatEventDateRange(
                                ev.start,
                                ev.end,
                                ev.dateMode
                            );

                            return (
                                <article
                                    key={ev.slug}
                                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
                                >
                                    <div className="relative aspect-[16/9] bg-gradient-to-br from-[#0d4a85] to-[#072b4f]">
                                        {ev.image && (
                                            <Image
                                                src={ev.image}
                                                alt={ev.title}
                                                fill
                                                sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                                                className="object-cover"
                                            />
                                        )}
                                        {status && (
                                            <span
                                                className={`absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-sm ${status.style}`}
                                            >
                                                <status.Icon className="h-3 w-3" aria-hidden="true" />
                                                {status.label}
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex flex-1 flex-col p-4">
                                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#0d4a85]">
                                            <span>{ev.category}</span>
                                            <span className="text-slate-400">
                                                {ev.sponsors?.length || 0} sponsors
                                            </span>
                                        </div>

                                        <h3 className="mt-1.5 line-clamp-1 text-base font-bold text-slate-900">
                                            {ev.title}
                                        </h3>

                                        <div className="mt-2 space-y-1 text-xs text-slate-600">
                                            <p className="flex items-center gap-1.5">
                                                <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                                {dateRange}
                                            </p>
                                            {ev.time && (
                                                <p className="flex items-center gap-1.5">
                                                    <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                                    {ev.time}
                                                </p>
                                            )}
                                            <p className="flex items-center gap-1.5">
                                                <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                                {ev.venue}
                                            </p>
                                        </div>

                                        <div className="mt-auto flex items-center gap-2 border-t border-slate-100 pt-4">
                                            <Link
                                                href={`/events/${ev.slug}`}
                                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:border-[#0d4a85] hover:text-[#0d4a85]"
                                            >
                                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                                View
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => startEdit(ev)}
                                                className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#0d4a85]/30 px-2.5 text-xs font-semibold text-[#0d4a85] hover:bg-[#0d4a85]/5"
                                            >
                                                <Pencil className="h-3 w-3" aria-hidden="true" />
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setDeletingEvent(ev)}
                                                className="inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-lg border border-red-200 px-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                                            >
                                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Delete Confirmation Modal */}
            {deletingEvent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <button
                        type="button"
                        aria-label="Close delete dialog"
                        onClick={() => !deleting && setDeletingEvent(null)}
                        className="fixed inset-0 bg-slate-900/45"
                    />
                    <div
                        role="dialog"
                        aria-modal="true"
                        className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600">
                            <Trash2 className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <h2 className="mt-4 text-lg font-bold text-slate-900">
                            Delete this event?
                        </h2>
                        <p className="mt-2 text-sm text-slate-600">
                            Are you sure you want to delete{" "}
                            <span className="font-semibold text-slate-900">
                                {deletingEvent.title}
                            </span>
                            ? The event cover and sponsor logos will also be removed from
                            ImageKit.
                        </p>
                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={() => setDeletingEvent(null)}
                                className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={handleConfirmDelete}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                            >
                                {deleting && (
                                    <span
                                        className="loading loading-spinner loading-xs"
                                        aria-hidden="true"
                                    />
                                )}
                                {deleting ? "Deleting..." : "Delete Event"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
