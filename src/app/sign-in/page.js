"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Inter } from "next/font/google";
import {
    AlertCircle,
    ArrowLeft,
    ArrowUp,
    CheckCircle2,
    Eye,
    EyeOff,
    Lock,
    Mail,
} from "lucide-react";
import { getAuthErrorMessage, useAuth } from "@/context/AuthContext";

// Use Inter font with larger size and darker text for clear input readability
const inter = Inter({ subsets: ["latin"], display: "swap" });

const baseInputClass = `${inter.className} h-12 w-full rounded-xl border bg-white pl-11 text-base font-medium text-slate-900 [color-scheme:light] placeholder:font-normal placeholder:text-slate-400 autofill:[-webkit-text-fill-color:#0f172a] autofill:shadow-[inset_0_0_0_1000px_#ffffff] transition-colors duration-300 focus:outline-none focus:ring-2`;

const normalInputClass = `${baseInputClass} border-slate-300 caret-[#0d4a85] focus:border-[#0d4a85] focus:ring-[#0d4a85]/20`;
const errorInputClass = `${baseInputClass} border-red-400 caret-red-600 focus:border-red-600 focus:ring-red-500/20`;

export default function SignInPage() {
    const router = useRouter();
    const formRef = useRef(null);
    const {
        user,
        loading: authLoading,
        isAdminOrEditor,
        signIn,
        resendVerificationEmail,
    } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [error, setError] = useState("");
    const [errorCode, setErrorCode] = useState("");
    const [infoMessage, setInfoMessage] = useState("");

    const isError = Boolean(error);
    const inputClass = isError ? errorInputClass : normalInputClass;

    useEffect(() => {
        if (!authLoading && user) {
            router.replace(isAdminOrEditor ? "/dashboard" : "/");
        }
    }, [authLoading, user, isAdminOrEditor, router]);

    function handleInputChange() {
        if (error) {
            setError("");
            setErrorCode("");
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (loading || resending || authLoading) return;

        setError("");
        setErrorCode("");
        setInfoMessage("");

        const data = new FormData(event.currentTarget);
        const email = String(data.get("email") || "").trim();
        const password = String(data.get("password") || "");

        if (!email || !password) {
            setError("Please enter your email and password.");
            return;
        }

        setLoading(true);
        try {
            await signIn(email, password);
        } catch (err) {
            setErrorCode(err?.code || "");
            setError(getAuthErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    async function handleResendVerification() {
        const form = formRef.current;
        if (!form || loading || resending) return;

        const data = new FormData(form);
        const email = String(data.get("email") || "").trim();
        const password = String(data.get("password") || "");

        if (!email || !password) {
            setInfoMessage("");
            setError("Please enter your email and password first.");
            return;
        }

        setResending(true);
        setInfoMessage("");
        try {
            const result = await resendVerificationEmail(email, password);
            setError("");
            setErrorCode("");

            if (result.status === "already-verified") {
                setInfoMessage(
                    "Your email is already verified. Please click Sign in to continue."
                );
            } else {
                setInfoMessage(
                    "Verification link sent. Check your email inbox and also your Spam or Junk folder."
                );
            }
        } catch (err) {
            setErrorCode(err?.code || "");
            setError(getAuthErrorMessage(err));
        } finally {
            setResending(false);
        }
    }

    if (user && !error) {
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
            <section
                className={`relative hidden overflow-hidden p-12 text-white transition-colors duration-500 lg:flex lg:flex-col ${isError ? "bg-red-950" : "bg-[#072b4f]"
                    }`}
            >
                {/* Default blue gradient layer */}
                <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0d4a85] to-[#072b4f] transition-opacity duration-500 ${isError ? "opacity-0" : "opacity-100"
                        }`}
                />
                {/* Error red gradient layer */}
                <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br from-red-700 to-red-950 transition-opacity duration-500 ${isError ? "opacity-100" : "opacity-0"
                        }`}
                />

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full border-[48px] border-white/5"
                />
                <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full blur-3xl transition-colors duration-500 ${isError ? "bg-red-400/20" : "bg-sky-400/10"
                        }`}
                />

                <Link
                    href="/"
                    className={`relative inline-flex w-fit items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 ${isError
                            ? "focus-visible:ring-offset-red-700"
                            : "focus-visible:ring-offset-[#0d4a85]"
                        }`}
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
                        <span
                            className={`font-semibold transition-colors duration-500 ${isError ? "text-red-200" : "text-sky-300"
                                }`}
                        >
                            Lead With Vision.
                        </span>
                    </h2>
                    <p
                        className={`mt-5 max-w-sm leading-7 transition-colors duration-500 ${isError ? "text-red-100/80" : "text-white/70"
                            }`}
                    >
                        Bridging classroom theories with entrepreneurship, innovation and
                        industry leadership.
                    </p>
                </div>
            </section>

            {/* Right: form */}
            <section
                className={`flex flex-col px-4 py-8 transition-colors duration-500 sm:px-8 ${isError ? "bg-red-50/50" : "bg-white"
                    }`}
            >
                <Link
                    href="/"
                    className={`flex h-11 w-fit items-center gap-2 rounded-full px-3 text-sm font-semibold transition-colors duration-300 ${isError
                            ? "text-red-700 hover:bg-red-100/80 active:bg-red-200/70"
                            : "text-[#0d4a85] hover:bg-[#0d4a85]/10 active:bg-[#0d4a85]/15"
                        }`}
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Back to website
                </Link>

                <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
                    <Link
                        href="/"
                        className={`inline-flex w-fit items-center rounded-xl px-4 py-2.5 shadow-sm transition-colors duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 lg:hidden ${isError
                                ? "bg-gradient-to-br from-red-700 to-red-950 focus-visible:ring-red-600"
                                : "bg-gradient-to-br from-[#0d4a85] to-[#072b4f] focus-visible:ring-[#0d4a85]"
                            }`}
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

                    <p
                        className={`mt-6 text-xs font-semibold uppercase tracking-[0.35em] transition-colors duration-300 lg:mt-0 ${isError ? "text-red-600" : "text-[#0d4a85]"
                            }`}
                    >
                        Welcome back
                    </p>
                    <h1
                        className={`mt-3 text-3xl font-bold tracking-tight transition-colors duration-300 sm:text-4xl ${isError ? "text-red-950" : "text-slate-900"
                            }`}
                    >
                        Sign in
                    </h1>
                    <p
                        className={`mt-3 leading-7 transition-colors duration-300 ${isError ? "text-red-900/75" : "text-slate-600"
                            }`}
                    >
                        Enter your email and password to access your account.
                    </p>

                    <form ref={formRef} onSubmit={handleSubmit} className="mt-8 space-y-5">
                        {infoMessage && (
                            <div
                                role="status"
                                className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
                            >
                                <CheckCircle2
                                    className="mt-0.5 h-4 w-4 shrink-0"
                                    aria-hidden="true"
                                />
                                <p>{infoMessage}</p>
                            </div>
                        )}

                        {error && (
                            <div
                                role="alert"
                                className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-100/80 px-4 py-3 text-sm text-red-800"
                            >
                                <AlertCircle
                                    className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                                    aria-hidden="true"
                                />
                                <div>
                                    <p className="font-medium">{error}</p>
                                    {errorCode === "auth/email-not-verified" && (
                                        <button
                                            type="button"
                                            onClick={handleResendVerification}
                                            disabled={loading || resending}
                                            className="mt-2 cursor-pointer font-semibold text-red-800 underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {resending
                                                ? "Sending..."
                                                : "Resend verification email"}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        <div>
                            <label
                                htmlFor="email"
                                className={`mb-2 block text-sm font-medium transition-colors duration-300 ${isError ? "text-red-900" : "text-slate-700"
                                    }`}
                            >
                                Email
                            </label>
                            <div className="relative">
                                <Mail
                                    className={`pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-300 ${isError ? "text-red-500" : "text-slate-400"
                                        }`}
                                    aria-hidden="true"
                                />
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    aria-invalid={isError}
                                    onChange={handleInputChange}
                                    placeholder="you@example.com"
                                    className={`${inputClass} pr-4`}
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className={`mb-2 block text-sm font-medium transition-colors duration-300 ${isError ? "text-red-900" : "text-slate-700"
                                    }`}
                            >
                                Password
                            </label>
                            <div className="relative">
                                <Lock
                                    className={`pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-300 ${isError ? "text-red-500" : "text-slate-400"
                                        }`}
                                    aria-hidden="true"
                                />
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="current-password"
                                    required
                                    aria-invalid={isError}
                                    onChange={handleInputChange}
                                    placeholder="Enter your password"
                                    className={`${inputClass} pr-14`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((value) => !value)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    aria-pressed={showPassword}
                                    className={`absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 ${isError
                                            ? "text-red-600 hover:bg-red-100 hover:text-red-800 active:bg-red-200/70"
                                            : "text-slate-500 hover:bg-[#0d4a85]/10 hover:text-[#0d4a85] active:bg-[#0d4a85]/15"
                                        }`}
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-5 w-5" aria-hidden="true" />
                                    ) : (
                                        <Eye className="h-5 w-5" aria-hidden="true" />
                                    )}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || resending || authLoading}
                            className={`group relative isolate inline-flex w-full cursor-pointer items-center justify-between gap-2 overflow-hidden whitespace-nowrap rounded-full border-2 py-1 pl-5 pr-1.5 text-base font-semibold text-white transition-colors duration-500 before:absolute before:-inset-[2px] before:-z-10 before:-translate-x-full before:bg-white before:transition-transform before:duration-500 hover:before:translate-x-0 disabled:cursor-not-allowed disabled:opacity-70 ${isError
                                    ? "border-red-700 bg-red-700 hover:text-red-700"
                                    : "border-[#0d4a85] bg-[#0d4a85] hover:text-[#0d4a85]"
                                }`}
                        >
                            {loading ? "Loading..." : "Sign in"}
                            {loading ? (
                                <span
                                    className={`flex h-8 w-8 items-center justify-center rounded-full bg-white ${isError ? "text-red-700" : "text-[#0d4a85]"
                                        }`}
                                >
                                    <span
                                        className="loading loading-spinner loading-sm"
                                        aria-hidden="true"
                                    />
                                </span>
                            ) : (
                                <ArrowUp
                                    className={`h-8 w-8 rotate-45 rounded-full bg-white p-1.5 transition-all duration-300 group-hover:rotate-90 group-hover:text-white ${isError
                                            ? "text-red-700 group-hover:bg-red-700"
                                            : "text-[#0d4a85] group-hover:bg-[#0d4a85]"
                                        }`}
                                    aria-hidden="true"
                                />
                            )}
                        </button>
                    </form>

                    <p className="mt-8 text-center">
                        <Link
                            href="/forgot-password"
                            className={`text-sm font-semibold transition-colors duration-300 hover:underline ${isError ? "text-red-700" : "text-[#0d4a85]"
                                }`}
                        >
                            Forgot password?
                        </Link>
                    </p>
                </div>
            </section>
        </main>
    );
}
