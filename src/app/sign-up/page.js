"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Inter } from "next/font/google";
import {
    ArrowLeft,
    ArrowUp,
    CheckCircle2,
    Eye,
    EyeOff,
    Lock,
    Mail,
    User,
} from "lucide-react";
import { getAuthErrorMessage, useAuth } from "@/context/AuthContext";

// Use Inter font with larger size and darker text for clear input readability
const inter = Inter({ subsets: ["latin"], display: "swap" });

const inputClass = `${inter.className} h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 text-base font-medium text-slate-900 caret-[#0d4a85] [color-scheme:light] placeholder:font-normal placeholder:text-slate-400 autofill:[-webkit-text-fill-color:#0f172a] autofill:shadow-[inset_0_0_0_1000px_#ffffff] transition-colors focus:border-[#0d4a85] focus:outline-none focus:ring-2 focus:ring-[#0d4a85]/20`;

const iconClass =
    "pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400";

function Field({ id, label, Icon, ...props }) {
    return (
        <div>
            <label
                htmlFor={id}
                className="mb-2 block text-sm font-medium text-slate-700"
            >
                {label}
            </label>
            <div className="relative">
                <Icon className={iconClass} aria-hidden="true" />
                <input
                    id={id}
                    name={id}
                    required
                    className={`${inputClass} pr-4`}
                    {...props}
                />
            </div>
        </div>
    );
}

function PasswordField({ id, label, ...props }) {
    const [show, setShow] = useState(false);

    return (
        <div>
            <label
                htmlFor={id}
                className="mb-2 block text-sm font-medium text-slate-700"
            >
                {label}
            </label>
            <div className="relative">
                <Lock className={iconClass} aria-hidden="true" />
                <input
                    id={id}
                    name={id}
                    type={show ? "text" : "password"}
                    required
                    className={`${inputClass} pr-14`}
                    {...props}
                />
                <button
                    type="button"
                    onClick={() => setShow((value) => !value)}
                    aria-label={show ? "Hide password" : "Show password"}
                    aria-pressed={show}
                    className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors duration-200 hover:bg-[#0d4a85]/10 hover:text-[#0d4a85] active:bg-[#0d4a85]/15"
                >
                    {show ? (
                        <EyeOff className="h-5 w-5" aria-hidden="true" />
                    ) : (
                        <Eye className="h-5 w-5" aria-hidden="true" />
                    )}
                </button>
            </div>
        </div>
    );
}

export default function SignUpPage() {
    const router = useRouter();
    const { user, loading: authLoading, isAdminOrEditor, signUp } = useAuth();
    const hasSubmittedRef = useRef(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [errorCode, setErrorCode] = useState("");
    const [sentEmail, setSentEmail] = useState("");

    useEffect(() => {
        if (!authLoading && user && !hasSubmittedRef.current) {
            router.replace(isAdminOrEditor ? "/dashboard" : "/");
        }
    }, [authLoading, user, isAdminOrEditor, router]);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setErrorCode("");

        const data = new FormData(event.currentTarget);
        const name = String(data.get("name") || "").trim();
        const email = String(data.get("email") || "").trim();
        const password = String(data.get("password") || "");
        const confirmPassword = String(data.get("confirmPassword") || "");

        if (!name) {
            setError("Please enter your full name.");
            return;
        }

        if (password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        hasSubmittedRef.current = true;
        setLoading(true);
        try {
            const result = await signUp(name, email, password);
            setSentEmail(result.email);
        } catch (err) {
            hasSubmittedRef.current = false;
            setErrorCode(err?.code || "");
            setError(getAuthErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    if (authLoading || (user && !hasSubmittedRef.current)) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-white px-4">
                <div className="flex flex-col items-center gap-3 text-slate-600">
                    <span
                        className="loading loading-spinner loading-md text-[#0d4a85]"
                        aria-hidden="true"
                    />
                    <p className="text-sm font-medium">
                        {user ? "Redirecting..." : "Checking session..."}
                    </p>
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
                    className="relative inline-flex w-fit items-center gap-3 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d4a85]"
                >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-sm font-extrabold text-[#0d4a85]">
                        BBC
                    </span>
                    <span className="font-semibold">BUFT Business Club</span>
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
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0d4a85] text-sm font-extrabold text-white lg:hidden">
                        BBC
                    </span>

                    {sentEmail ? (
                        <div className="mt-6 lg:mt-0">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0d4a85]/10 text-[#0d4a85]">
                                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                            </div>

                            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.35em] text-[#0d4a85]">
                                Verification sent
                            </p>
                            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                                Verify your email
                            </h1>
                            <p className="mt-3 leading-7 text-slate-600">
                                We sent a verification link to{" "}
                                <span className="font-semibold text-slate-900">{sentEmail}</span>
                                . Please open your email and click the link before signing in.
                            </p>

                            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600">
                                Check your email inbox and also your Spam or Junk folder. You
                                cannot sign in until your email is verified.
                            </div>

                            <div className="mt-8 space-y-4">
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
                                    onClick={() => {
                                        hasSubmittedRef.current = false;
                                        setSentEmail("");
                                        setError("");
                                        setErrorCode("");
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
                                Be part of us
                            </p>
                            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                                Sign up
                            </h1>
                            <p className="mt-3 leading-7 text-slate-600">
                                Create your account to join BUFT Business Club.
                            </p>

                            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                                {error && (
                                    <div
                                        role="alert"
                                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                                    >
                                        <p>{error}</p>
                                        {errorCode === "auth/verification-email-failed" && (
                                            <Link
                                                href="/sign-in"
                                                className="mt-2 inline-block font-semibold text-[#0d4a85] hover:underline"
                                            >
                                                Go to Sign in to resend verification link
                                            </Link>
                                        )}
                                    </div>
                                )}

                                <Field
                                    id="name"
                                    label="Full name"
                                    Icon={User}
                                    type="text"
                                    autoComplete="name"
                                    placeholder="Your full name"
                                />
                                <Field
                                    id="email"
                                    label="Email"
                                    Icon={Mail}
                                    type="email"
                                    autoComplete="email"
                                    placeholder="you@example.com"
                                />
                                <PasswordField
                                    id="password"
                                    label="Password"
                                    autoComplete="new-password"
                                    minLength={8}
                                    placeholder="At least 8 characters"
                                />
                                <PasswordField
                                    id="confirmPassword"
                                    label="Confirm password"
                                    autoComplete="new-password"
                                    minLength={8}
                                    placeholder="Re-enter your password"
                                />

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="group relative isolate inline-flex w-full cursor-pointer items-center justify-between gap-2 overflow-hidden whitespace-nowrap rounded-full border-2 border-[#0d4a85] bg-[#0d4a85] py-1 pl-5 pr-1.5 text-base font-semibold text-white transition-colors duration-500 hover:text-[#0d4a85] before:absolute before:-inset-[2px] before:-z-10 before:-translate-x-full before:bg-white before:transition-transform before:duration-500 hover:before:translate-x-0 disabled:cursor-not-allowed disabled:opacity-70"
                                >
                                    {loading ? "Loading..." : "Sign up"}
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
                                Already have an account?{" "}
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
