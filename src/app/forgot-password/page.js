"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Inter } from "next/font/google";
import { ArrowLeft, ArrowUp, CheckCircle2, Mail } from "lucide-react";
import { getAuthErrorMessage, useAuth } from "@/context/AuthContext";

// Use Inter font with larger size and darker text for clear input readability
const inter = Inter({ subsets: ["latin"], display: "swap" });

const inputClass = `${inter.className} h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 text-base font-medium text-slate-900 caret-[#0d4a85] [color-scheme:light] placeholder:font-normal placeholder:text-slate-400 autofill:[-webkit-text-fill-color:#0f172a] autofill:shadow-[inset_0_0_0_1000px_#ffffff] transition-colors focus:border-[#0d4a85] focus:outline-none focus:ring-2 focus:ring-[#0d4a85]/20`;

const RESEND_COOLDOWN_SECONDS = 60;

export default function ForgotPasswordPage() {
    const router = useRouter();
    const {
        user,
        loading: authLoading,
        isAdminOrEditor,
        resetPassword,
    } = useAuth();

    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [cooldown, setCooldown] = useState(0);
    const [error, setError] = useState("");
    const [sentEmail, setSentEmail] = useState("");
    const [resendMessage, setResendMessage] = useState("");

    useEffect(() => {
        if (!authLoading && user) {
            router.replace(isAdminOrEditor ? "/dashboard" : "/");
        }
    }, [authLoading, user, isAdminOrEditor, router]);

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setTimeout(() => {
            setCooldown((prev) => prev - 1);
        }, 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    async function handleSubmit(event) {
        event.preventDefault();
        if (loading || resending || authLoading) return;

        setError("");
        setResendMessage("");

        const cleanEmail = email.trim();
        if (!cleanEmail) {
            setError("Please enter your email address.");
            return;
        }

        setLoading(true);
        try {
            await resetPassword(cleanEmail);
            setSentEmail(cleanEmail);
            setCooldown(RESEND_COOLDOWN_SECONDS);
        } catch (err) {
            if (err?.code === "auth/user-not-found") {
                setSentEmail(cleanEmail);
                setCooldown(RESEND_COOLDOWN_SECONDS);
                return;
            }
            setError(getAuthErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    async function handleResend() {
        if (!sentEmail || resending || cooldown > 0) return;

        setError("");
        setResendMessage("");
        setResending(true);

        try {
            await resetPassword(sentEmail);
            setResendMessage(
                "A new reset link has been sent. Check your email inbox and also your Spam or Junk folder."
            );
            setCooldown(RESEND_COOLDOWN_SECONDS);
        } catch (err) {
            if (err?.code === "auth/user-not-found") {
                setResendMessage(
                    "A new reset link has been sent. Check your email inbox and also your Spam or Junk folder."
                );
                setCooldown(RESEND_COOLDOWN_SECONDS);
                return;
            }
            setError(getAuthErrorMessage(err));
        } finally {
            setResending(false);
        }
    }

    if (user) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-white px-4">
                <div className="flex flex-col items-center gap-3 text-slate-600">
                    <span
                        className="loading loading-spinner loading-md text-[#0d4a85]"
                        aria-hidden="true"
                    />
                    <p className="text-sm font-medium">Redirecting...</p>
                </div>
            </main>
        );
    }

    return (
        <main className="grid min-h-screen lg:grid-cols-2">
            {/* Left: brand panel */}
            <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#0d4a85] to-[#072b4f] p-12 text-white lg:flex lg:flex-col">
                <div
                    aria-hidden="true"
                    className="absolute -right-24 -top-24 h-96 w-96 rounded-full border-[48px] border-white/5"
                />
                <div
                    aria-hidden="true"
                    className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl"
                />

                <Link
                    href="/"
                    className="relative inline-flex w-fit items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d4a85]"
                >
                    <Image
                        src="/Main_Logo.png"
                        alt="BUFT Business Club Logo"
                        width={260}
                        height={80}
                        className="block h-14 w-auto max-w-full object-contain"
                        priority
                    />
                </Link>

                <div className="relative my-auto">
                    <h2 className="text-5xl font-light leading-tight tracking-tight">
                        Think Beyond.
                        <br />
                        <span className="font-semibold text-sky-300">
                            Lead With Vision.
                        </span>
                    </h2>
                    <p className="mt-5 max-w-sm leading-7 text-white/70">
                        Bridging classroom theories with entrepreneurship, innovation and
                        industry leadership.
                    </p>
                </div>
            </section>

            {/* Right: form */}
            <section className="flex flex-col bg-white px-4 py-8 sm:px-8">
                <Link
                    href="/"
                    className="flex h-11 w-fit items-center gap-2 rounded-full px-3 text-sm font-semibold text-[#0d4a85] transition-colors duration-200 hover:bg-[#0d4a85]/10 active:bg-[#0d4a85]/15"
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Back to website
                </Link>

                <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
                    <Link
                        href="/"
                        className="inline-flex w-fit items-center rounded-xl bg-gradient-to-br from-[#0d4a85] to-[#072b4f] px-4 py-2.5 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d4a85] focus-visible:ring-offset-2 lg:hidden"
                    >
                        <Image
                            src="/Main_Logo.png"
                            alt="BUFT Business Club Logo"
                            width={260}
                            height={80}
                            className="block h-10 w-auto max-w-full object-contain"
                            priority
                        />
                    </Link>

                    {sentEmail ? (
                        <div className="mt-6 lg:mt-0">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0d4a85]/10 text-[#0d4a85]">
                                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                            </div>

                            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.35em] text-[#0d4a85]">
                                Reset link sent
                            </p>
                            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                                Check your email
                            </h1>
                            <p className="mt-3 leading-7 text-slate-600">
                                If an account exists for{" "}
                                <span className="font-semibold text-slate-900">
                                    {sentEmail}
                                </span>
                                , we sent a password reset link. Open the link to create a new
                                password.
                            </p>

                            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600">
                                Check your email inbox and also your Spam or Junk folder. Follow
                                the link in the email to reset your password.
                            </div>

                            {resendMessage && (
                                <div
                                    role="status"
                                    className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
                                >
                                    <CheckCircle2
                                        className="mt-0.5 h-4 w-4 shrink-0"
                                        aria-hidden="true"
                                    />
                                    <p>{resendMessage}</p>
                                </div>
                            )}

                            {error && (
                                <p
                                    role="alert"
                                    className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                                >
                                    {error}
                                </p>
                            )}

                            <div className="mt-8 space-y-3">
                                <Link
                                    href="/sign-in"
                                    className="group relative isolate inline-flex w-full cursor-pointer items-center justify-between gap-2 overflow-hidden whitespace-nowrap rounded-full border-2 border-[#0d4a85] bg-[#0d4a85] py-1 pl-5 pr-1.5 text-base font-semibold text-white transition-colors duration-500 hover:text-[#0d4a85] before:absolute before:-inset-[2px] before:-z-10 before:-translate-x-full before:bg-white before:transition-transform before:duration-500 hover:before:translate-x-0"
                                >
                                    Go to Sign in
                                    <ArrowUp
                                        className="h-8 w-8 rotate-45 rounded-full bg-white p-1.5 text-[#0d4a85] transition-all duration-300 group-hover:rotate-90 group-hover:bg-[#0d4a85] group-hover:text-white"
                                        aria-hidden="true"
                                    />
                                </Link>

                                <button
                                    type="button"
                                    onClick={handleResend}
                                    disabled={resending || cooldown > 0}
                                    className="w-full cursor-pointer rounded-full border border-[#0d4a85]/30 py-2.5 text-sm font-semibold text-[#0d4a85] transition hover:bg-[#0d4a85]/5 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {resending
                                        ? "Sending..."
                                        : cooldown > 0
                                            ? `Resend reset link (${cooldown}s)`
                                            : "Resend reset link"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setSentEmail("");
                                        setError("");
                                        setResendMessage("");
                                        setCooldown(0);
                                    }}
                                    className="w-full cursor-pointer rounded-full border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                >
                                    Use a different email
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.35em] text-[#0d4a85] lg:mt-0">
                                Password recovery
                            </p>
                            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                                Forgot password
                            </h1>
                            <p className="mt-3 leading-7 text-slate-600">
                                Enter your email address and we will send you a link to reset
                                your password.
                            </p>

                            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                                {error && (
                                    <p
                                        role="alert"
                                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                                    >
                                        {error}
                                    </p>
                                )}

                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-2 block text-sm font-medium text-slate-700"
                                    >
                                        Email
                                    </label>
                                    <div className="relative">
                                        <Mail
                                            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                                            aria-hidden="true"
                                        />
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            autoComplete="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="you@example.com"
                                            className={`${inputClass} pr-4`}
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading || resending || authLoading}
                                    className="group relative isolate inline-flex w-full cursor-pointer items-center justify-between gap-2 overflow-hidden whitespace-nowrap rounded-full border-2 border-[#0d4a85] bg-[#0d4a85] py-1 pl-5 pr-1.5 text-base font-semibold text-white transition-colors duration-500 hover:text-[#0d4a85] before:absolute before:-inset-[2px] before:-z-10 before:-translate-x-full before:bg-white before:transition-transform before:duration-500 hover:before:translate-x-0 disabled:cursor-not-allowed disabled:opacity-70"
                                >
                                    {loading ? "Sending..." : "Send reset link"}
                                    {loading ? (
                                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0d4a85]">
                                            <span
                                                className="loading loading-spinner loading-sm"
                                                aria-hidden="true"
                                            />
                                        </span>
                                    ) : (
                                        <ArrowUp
                                            className="h-8 w-8 rotate-45 rounded-full bg-white p-1.5 text-[#0d4a85] transition-all duration-300 group-hover:rotate-90 group-hover:bg-[#0d4a85] group-hover:text-white"
                                            aria-hidden="true"
                                        />
                                    )}
                                </button>
                            </form>

                            <p className="mt-8 text-center text-sm text-slate-600">
                                Remember your password?{" "}
                                <Link
                                    href="/sign-in"
                                    className="font-semibold text-[#0d4a85] hover:underline"
                                >
                                    Sign in
                                </Link>
                            </p>
                        </>
                    )}
                </div>
            </section>
        </main>
    );
}
