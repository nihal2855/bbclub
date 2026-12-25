"use client";

import { useEffect, useRef, useState } from "react";
import {
    AlignCenter,
    AlignLeft,
    AlignRight,
    Bold,
    Highlighter,
    Italic,
    Link2,
    List,
    ListOrdered,
    Minus,
    Palette,
    Quote,
    Redo2,
    RemoveFormatting,
    Strikethrough,
    Underline,
    Undo2,
    Unlink,
    X,
} from "lucide-react";
import { sanitizeEventHtml } from "@/lib/sanitizeHtml";

const TEXT_COLORS = [
    { label: "Dark", value: "#0f172a" },
    { label: "Club Blue", value: "#0d4a85" },
    { label: "Slate", value: "#475569" },
    { label: "Emerald", value: "#047857" },
    { label: "Amber", value: "#b45309" },
    { label: "Red", value: "#b91c1c" },
];

const HIGHLIGHT_COLORS = [
    { label: "Yellow", value: "#fef08a" },
    { label: "Sky", value: "#e0f2fe" },
    { label: "Green", value: "#dcfce7" },
    { label: "Clear", value: "transparent" },
];

function escapePlainText(text = "") {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function normalizeLinkUrl(raw = "") {
    const value = String(raw || "").trim();
    if (!value) return "";
    if (
        /^https?:\/\//i.test(value) ||
        /^mailto:/i.test(value) ||
        value.startsWith("/") ||
        value.startsWith("#")
    ) {
        if (value.startsWith("//")) return "";
        return value;
    }
    return `https://${value}`;
}

export default function RichTextEditor({
    value = "",
    onChange,
    disabled = false,
    placeholder = "Write full details about this event: who can join, schedule, highlights, rules, and what to expect...",
}) {
    const editorRef = useRef(null);
    const lastEmittedRef = useRef("");
    const savedRangeRef = useRef(null);

    const [showLinkBar, setShowLinkBar] = useState(false);
    const [linkUrl, setLinkUrl] = useState("");
    const [linkError, setLinkError] = useState("");
    const [openMenu, setOpenMenu] = useState(""); // "color" | "highlight" | ""

    // Sync external value changes (e.g. switching between edit events or resetting form)
    useEffect(() => {
        const el = editorRef.current;
        if (!el) return;
        const incoming = String(value || "");
        if (incoming !== lastEmittedRef.current && el.innerHTML !== incoming) {
            el.innerHTML = incoming;
            lastEmittedRef.current = incoming;
        }
    }, [value]);

    // Configure paragraph separator once
    useEffect(() => {
        try {
            document.execCommand("defaultParagraphSeparator", false, "p");
        } catch {
            // Ignore if unsupported
        }
    }, []);

    function emitChange() {
        const el = editorRef.current;
        if (!el) return;
        const html = el.innerHTML;
        lastEmittedRef.current = html;
        onChange?.(html);
    }

    function saveSelection() {
        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0) return;
        const range = sel.getRangeAt(0);
        if (editorRef.current?.contains(range.commonAncestorContainer)) {
            savedRangeRef.current = range.cloneRange();
        }
    }

    function restoreSelection() {
        const el = editorRef.current;
        if (!el) return;
        el.focus();
        const sel = window.getSelection();
        if (!sel || !savedRangeRef.current) return;
        sel.removeAllRanges();
        sel.addRange(savedRangeRef.current);
    }

    function runCommand(command, cmdValue = null) {
        if (disabled || !editorRef.current) return;
        editorRef.current.focus();
        try {
            document.execCommand(command, false, cmdValue);
        } catch (err) {
            console.error(`Editor command failed (${command}):`, err);
        }
        emitChange();
        saveSelection();
    }

    function handleFormatBlock(tag) {
        runCommand("formatBlock", `<${tag}>`);
    }

    function handleOpenLinkBar() {
        if (disabled) return;
        saveSelection();
        setOpenMenu("");
        setLinkError("");
        setLinkUrl("");
        setShowLinkBar((prev) => !prev);
    }

    function handleApplyLink(e) {
        e.preventDefault();
        if (disabled) return;
        const safe = normalizeLinkUrl(linkUrl);
        if (!safe) {
            setLinkError("Enter a valid URL (e.g. https://example.com).");
            return;
        }

        restoreSelection();
        const sel = window.getSelection();
        if (sel && sel.isCollapsed) {
            const html = `<a href="${escapePlainText(safe)}" target="_blank" rel="noopener noreferrer">${escapePlainText(safe)}</a>&nbsp;`;
            document.execCommand("insertHTML", false, html);
        } else {
            document.execCommand("createLink", false, safe);
            // Ensure external links open safely in a new tab
            const links = editorRef.current?.querySelectorAll("a[href]");
            links?.forEach((a) => {
                if (/^https?:\/\//i.test(a.getAttribute("href") || "")) {
                    a.setAttribute("target", "_blank");
                    a.setAttribute("rel", "noopener noreferrer");
                }
            });
        }

        emitChange();
        setShowLinkBar(false);
        setLinkUrl("");
        setLinkError("");
    }

    function handlePaste(e) {
        if (disabled) return;
        e.preventDefault();

        const htmlData = e.clipboardData?.getData("text/html") || "";
        const textData = e.clipboardData?.getData("text/plain") || "";

        let safeHtml = "";
        if (htmlData) {
            safeHtml = sanitizeEventHtml(htmlData);
        } else if (textData) {
            safeHtml = textData
                .split(/\r?\n\r?\n/)
                .map((para) => `<p>${escapePlainText(para).replace(/\r?\n/g, "<br />")}</p>`)
                .join("");
        }

        if (safeHtml) {
            try {
                document.execCommand("insertHTML", false, safeHtml);
            } catch {
                document.execCommand("insertText", false, textData);
            }
            emitChange();
        }
    }

    const toolBtnClass =
        "inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg border border-transparent px-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-200 hover:bg-slate-100 hover:text-[#0d4a85] disabled:cursor-not-allowed disabled:opacity-40";

    return (
        <div className="overflow-hidden rounded-xl border border-slate-300 bg-white focus-within:border-[#0d4a85] focus-within:ring-2 focus-within:ring-[#0d4a85]/20">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 p-2">
                {/* Blocks */}
                <button
                    type="button"
                    title="Paragraph"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleFormatBlock("p")}
                    className={toolBtnClass}
                >
                    P
                </button>
                <button
                    type="button"
                    title="Heading (H2)"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleFormatBlock("h2")}
                    className={toolBtnClass}
                >
                    H2
                </button>
                <button
                    type="button"
                    title="Subheading (H3)"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleFormatBlock("h3")}
                    className={toolBtnClass}
                >
                    H3
                </button>

                <span aria-hidden="true" className="mx-1 h-5 w-px bg-slate-200" />

                {/* Inline styles */}
                <button
                    type="button"
                    title="Bold"
                    aria-label="Bold"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand("bold")}
                    className={toolBtnClass}
                >
                    <Bold className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    title="Italic"
                    aria-label="Italic"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand("italic")}
                    className={toolBtnClass}
                >
                    <Italic className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    title="Underline"
                    aria-label="Underline"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand("underline")}
                    className={toolBtnClass}
                >
                    <Underline className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    title="Strikethrough"
                    aria-label="Strikethrough"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand("strikeThrough")}
                    className={toolBtnClass}
                >
                    <Strikethrough className="h-4 w-4" aria-hidden="true" />
                </button>

                <span aria-hidden="true" className="mx-1 h-5 w-px bg-slate-200" />

                {/* Text color & Highlight */}
                <div className="relative">
                    <button
                        type="button"
                        title="Text color"
                        aria-label="Text color"
                        disabled={disabled}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setOpenMenu((m) => (m === "color" ? "" : "color"))}
                        className={toolBtnClass}
                    >
                        <Palette className="h-4 w-4" aria-hidden="true" />
                    </button>
                    {openMenu === "color" && (
                        <div className="absolute left-0 top-9 z-20 flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                            {TEXT_COLORS.map((c) => (
                                <button
                                    key={c.value}
                                    type="button"
                                    title={c.label}
                                    aria-label={`Color ${c.label}`}
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => {
                                        runCommand("foreColor", c.value);
                                        setOpenMenu("");
                                    }}
                                    className="h-6 w-6 cursor-pointer rounded-full border border-slate-200 transition hover:scale-110"
                                    style={{ backgroundColor: c.value }}
                                />
                            ))}
                        </div>
                    )}
                </div>

                <div className="relative">
                    <button
                        type="button"
                        title="Highlight"
                        aria-label="Highlight"
                        disabled={disabled}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() =>
                            setOpenMenu((m) => (m === "highlight" ? "" : "highlight"))
                        }
                        className={toolBtnClass}
                    >
                        <Highlighter className="h-4 w-4" aria-hidden="true" />
                    </button>
                    {openMenu === "highlight" && (
                        <div className="absolute left-0 top-9 z-20 flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                            {HIGHLIGHT_COLORS.map((c) => (
                                <button
                                    key={c.value}
                                    type="button"
                                    title={c.label}
                                    aria-label={`Highlight ${c.label}`}
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => {
                                        runCommand("hiliteColor", c.value);
                                        setOpenMenu("");
                                    }}
                                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-slate-300 text-[10px] font-bold text-slate-600 transition hover:scale-110"
                                    style={{ backgroundColor: c.value }}
                                >
                                    {c.value === "transparent" ? "×" : ""}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <span aria-hidden="true" className="mx-1 h-5 w-px bg-slate-200" />

                {/* Lists, Quote, Divider */}
                <button
                    type="button"
                    title="Bullet list"
                    aria-label="Bullet list"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand("insertUnorderedList")}
                    className={toolBtnClass}
                >
                    <List className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    title="Numbered list"
                    aria-label="Numbered list"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand("insertOrderedList")}
                    className={toolBtnClass}
                >
                    <ListOrdered className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    title="Quote"
                    aria-label="Quote"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleFormatBlock("blockquote")}
                    className={toolBtnClass}
                >
                    <Quote className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    title="Divider line"
                    aria-label="Divider line"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand("insertHorizontalRule")}
                    className={toolBtnClass}
                >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                </button>

                <span aria-hidden="true" className="mx-1 h-5 w-px bg-slate-200" />

                {/* Alignment */}
                <button
                    type="button"
                    title="Align left"
                    aria-label="Align left"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand("justifyLeft")}
                    className={toolBtnClass}
                >
                    <AlignLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    title="Align center"
                    aria-label="Align center"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand("justifyCenter")}
                    className={toolBtnClass}
                >
                    <AlignCenter className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    title="Align right"
                    aria-label="Align right"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand("justifyRight")}
                    className={toolBtnClass}
                >
                    <AlignRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <span aria-hidden="true" className="mx-1 h-5 w-px bg-slate-200" />

                {/* Links */}
                <button
                    type="button"
                    title="Insert link"
                    aria-label="Insert link"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={handleOpenLinkBar}
                    className={toolBtnClass}
                >
                    <Link2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    title="Remove link"
                    aria-label="Remove link"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand("unlink")}
                    className={toolBtnClass}
                >
                    <Unlink className="h-4 w-4" aria-hidden="true" />
                </button>

                <span aria-hidden="true" className="mx-1 h-5 w-px bg-slate-200" />

                {/* Undo / Redo / Clear */}
                <button
                    type="button"
                    title="Undo"
                    aria-label="Undo"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand("undo")}
                    className={toolBtnClass}
                >
                    <Undo2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    title="Redo"
                    aria-label="Redo"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand("redo")}
                    className={toolBtnClass}
                >
                    <Redo2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    title="Clear formatting"
                    aria-label="Clear formatting"
                    disabled={disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runCommand("removeFormat")}
                    className={toolBtnClass}
                >
                    <RemoveFormatting className="h-4 w-4" aria-hidden="true" />
                </button>
            </div>

            {/* Inline Insert Link Bar */}
            {showLinkBar && (
                <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-sky-50/70 px-3 py-2">
                    <input
                        type="text"
                        value={linkUrl}
                        onChange={(e) => {
                            setLinkUrl(e.target.value);
                            setLinkError("");
                        }}
                        placeholder="https://example.com"
                        className="h-8 flex-1 min-w-[180px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0d4a85] focus:outline-none"
                    />
                    <button
                        type="button"
                        onClick={handleApplyLink}
                        className="h-8 cursor-pointer rounded-lg bg-[#0d4a85] px-3 text-xs font-semibold text-white hover:bg-[#093866]"
                    >
                        Apply Link
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setShowLinkBar(false);
                            setLinkError("");
                        }}
                        aria-label="Close link bar"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                    >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    {linkError && (
                        <p className="w-full text-[11px] font-medium text-red-600">
                            {linkError}
                        </p>
                    )}
                </div>
            )}

            {/* Editable Content Surface (WYSIWYG matching /events/[slug]) */}
            <div
                ref={editorRef}
                contentEditable={!disabled}
                suppressContentEditableWarning
                role="textbox"
                aria-multiline="true"
                aria-label="About this event rich text editor"
                data-placeholder={placeholder}
                onInput={emitChange}
                onBlur={() => {
                    saveSelection();
                    emitChange();
                }}
                onMouseUp={saveSelection}
                onKeyUp={saveSelection}
                onPaste={handlePaste}
                onClick={() => setOpenMenu("")}
                className={`min-h-[240px] max-h-[520px] overflow-y-auto px-4 py-3 text-sm leading-7 text-slate-700 outline-none empty:before:pointer-events-none empty:before:text-slate-400 empty:before:content-[attr(data-placeholder)] [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-slate-900 [&_p]:mb-3 [&_p:last-child]:mb-0 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-6 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-6 [&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-[#0d4a85] [&_blockquote]:bg-slate-50 [&_blockquote]:px-4 [&_blockquote]:py-2.5 [&_blockquote]:italic [&_blockquote]:text-slate-700 [&_a]:font-medium [&_a]:text-[#0d4a85] [&_a]:underline [&_strong]:font-semibold [&_strong]:text-slate-900 [&_b]:font-semibold [&_b]:text-slate-900 [&_hr]:my-4 [&_hr]:border-slate-200 ${disabled ? "cursor-not-allowed bg-slate-50 opacity-75" : "bg-white"
                    }`}
            />
        </div>
    );
}
