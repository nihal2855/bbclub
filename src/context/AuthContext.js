"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";
import {
    GoogleAuthProvider,
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    sendEmailVerification,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
    updateProfile,
} from "firebase/auth";
import {
    doc,
    getDoc,
    onSnapshot,
    serverTimestamp,
    setDoc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

const AuthContext = createContext(null);

const INVALID_SESSION_CODES = new Set([
    "auth/user-disabled",
    "auth/user-not-found",
    "auth/user-token-expired",
]);

function createAuthError(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
}

async function ensureUserDocument(firebaseUser, fallbackName = "") {
    const userRef = doc(db, "users", firebaseUser.uid);
    const snapshot = await getDoc(userRef);

    if (!snapshot.exists()) {
        await setDoc(userRef, {
            name: fallbackName || firebaseUser.displayName || "",
            email: firebaseUser.email || "",
            photoURL: firebaseUser.photoURL || "",
            role: "reader",
            createdAt: serverTimestamp(),
        });
    }
}

export function getAuthErrorMessage(error) {
    switch (error?.code) {
        case "auth/email-not-verified":
            return "Please verify your email address before signing in. Check your inbox and spam folder for the verification link.";
        case "auth/verification-email-failed":
            return "Your account was created, but the verification email could not be sent. Please go to Sign in to resend it.";
        case "auth/email-already-in-use":
            return "An account with this email already exists.";
        case "auth/invalid-email":
            return "Please enter a valid email address.";
        case "auth/weak-password":
            return "Password must be at least 6 characters.";
        case "auth/user-not-found":
        case "auth/wrong-password":
        case "auth/invalid-credential":
            return "Invalid email or password.";
        case "auth/user-disabled":
            return "This account has been disabled.";
        case "auth/too-many-requests":
            return "Too many attempts. Please try again later.";
        case "auth/popup-closed-by-user":
            return "Sign-in popup was closed before completing.";
        case "auth/popup-blocked":
            return "Sign-in popup was blocked by your browser.";
        case "auth/network-request-failed":
            return "Network error. Please check your internet connection.";
        case "permission-denied":
            return "Permission denied while saving user profile.";
        default:
            return error?.message || "Authentication failed. Please try again.";
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const authFlowInProgressRef = useRef(false);
    const unsubscribeProfileRef = useRef(null);
    const authEventIdRef = useRef(0);
    const isMountedRef = useRef(true);

    const stopProfileListener = useCallback(() => {
        if (unsubscribeProfileRef.current) {
            unsubscribeProfileRef.current();
            unsubscribeProfileRef.current = null;
        }
    }, []);

    const clearAuthState = useCallback(() => {
        stopProfileListener();
        if (isMountedRef.current) {
            setUser(null);
            setProfile(null);
            setLoading(false);
        }
    }, [stopProfileListener]);

    const attachUserProfile = useCallback(
        (firebaseUser) => {
            stopProfileListener();
            if (!isMountedRef.current) return;

            setLoading(true);
            setUser(firebaseUser);

            const userRef = doc(db, "users", firebaseUser.uid);
            unsubscribeProfileRef.current = onSnapshot(
                userRef,
                (snapshot) => {
                    if (!isMountedRef.current) return;
                    setProfile(
                        snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null
                    );
                    setLoading(false);
                },
                (err) => {
                    console.error("Failed to load user profile:", err);
                    if (!isMountedRef.current) return;
                    setProfile(null);
                    setLoading(false);
                }
            );
        },
        [stopProfileListener]
    );

    useEffect(() => {
        isMountedRef.current = true;

        const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
            const eventId = ++authEventIdRef.current;

            if (!firebaseUser) {
                if (!authFlowInProgressRef.current) {
                    clearAuthState();
                }
                return;
            }

            if (authFlowInProgressRef.current) {
                return;
            }

            let activeUser = firebaseUser;

            // Only hit the Auth server to reload when the cached user is not verified yet
            if (!activeUser.emailVerified) {
                try {
                    await activeUser.reload();
                    activeUser = auth.currentUser || firebaseUser;
                } catch (err) {
                    if (INVALID_SESSION_CODES.has(err?.code)) {
                        try {
                            await signOut(auth);
                        } catch (signOutErr) {
                            console.error("Failed to sign out invalid user:", signOutErr);
                        }
                        if (eventId === authEventIdRef.current) {
                            clearAuthState();
                        }
                        return;
                    }
                    console.error("Failed to reload user status:", err);
                }
            }

            if (eventId !== authEventIdRef.current || !isMountedRef.current) {
                return;
            }

            if (!activeUser.emailVerified) {
                try {
                    await signOut(auth);
                } catch (err) {
                    console.error("Failed to sign out unverified user:", err);
                }
                if (eventId === authEventIdRef.current) {
                    clearAuthState();
                }
                return;
            }

            try {
                const tokenResult = await activeUser.getIdTokenResult();
                if (!tokenResult?.claims?.email_verified) {
                    await activeUser.getIdToken(true);
                }
            } catch (err) {
                if (INVALID_SESSION_CODES.has(err?.code)) {
                    try {
                        await signOut(auth);
                    } catch (signOutErr) {
                        console.error("Failed to sign out invalid user:", signOutErr);
                    }
                    if (eventId === authEventIdRef.current) {
                        clearAuthState();
                    }
                    return;
                }
                console.error("Failed to refresh ID token:", err);
            }

            if (eventId !== authEventIdRef.current || !isMountedRef.current) {
                return;
            }

            attachUserProfile(activeUser);
        });

        return () => {
            isMountedRef.current = false;
            authEventIdRef.current += 1;
            unsubscribeAuth();
            stopProfileListener();
        };
    }, [attachUserProfile, clearAuthState, stopProfileListener]);

    async function signUp(name, email, password) {
        const cleanName = name.trim();
        const cleanEmail = email.trim();

        authFlowInProgressRef.current = true;
        authEventIdRef.current += 1;

        try {
            const credential = await createUserWithEmailAndPassword(
                auth,
                cleanEmail,
                password
            );
            const firebaseUser = credential.user;

            await setDoc(doc(db, "users", firebaseUser.uid), {
                name: cleanName,
                email: firebaseUser.email || cleanEmail,
                photoURL: firebaseUser.photoURL || "",
                role: "reader",
                createdAt: serverTimestamp(),
            });

            if (cleanName) {
                try {
                    await updateProfile(firebaseUser, { displayName: cleanName });
                } catch (err) {
                    console.error("Failed to update display name:", err);
                }
            }

            try {
                await sendEmailVerification(firebaseUser);
            } catch (emailErr) {
                console.error("Failed to send verification email:", emailErr);
                throw createAuthError(
                    "auth/verification-email-failed",
                    "Account created, but failed to send verification email."
                );
            }

            return { email: firebaseUser.email || cleanEmail, verificationSent: true };
        } finally {
            if (auth.currentUser) {
                try {
                    await signOut(auth);
                } catch (err) {
                    console.error("Failed to sign out after sign up:", err);
                }
            }
            clearAuthState();
            authFlowInProgressRef.current = false;
        }
    }

    async function signIn(email, password) {
        const cleanEmail = email.trim();

        authFlowInProgressRef.current = true;
        authEventIdRef.current += 1;

        try {
            const credential = await signInWithEmailAndPassword(
                auth,
                cleanEmail,
                password
            );

            await credential.user.reload();
            const activeUser = auth.currentUser || credential.user;

            if (!activeUser.emailVerified) {
                try {
                    await signOut(auth);
                } catch (err) {
                    console.error("Failed to sign out unverified user:", err);
                }
                clearAuthState();
                throw createAuthError(
                    "auth/email-not-verified",
                    "Please verify your email address before signing in."
                );
            }

            await activeUser.getIdToken(true);
            await ensureUserDocument(activeUser);
            attachUserProfile(activeUser);
            return activeUser;
        } catch (err) {
            if (auth.currentUser) {
                try {
                    await signOut(auth);
                } catch (signOutErr) {
                    console.error("Failed to sign out after sign-in error:", signOutErr);
                }
            }
            clearAuthState();
            throw err;
        } finally {
            authFlowInProgressRef.current = false;
        }
    }

    async function resendVerificationEmail(email, password) {
        const cleanEmail = email.trim();

        authFlowInProgressRef.current = true;
        authEventIdRef.current += 1;

        try {
            const credential = await signInWithEmailAndPassword(
                auth,
                cleanEmail,
                password
            );

            await credential.user.reload();
            const activeUser = auth.currentUser || credential.user;

            if (activeUser.emailVerified) {
                return { status: "already-verified" };
            }

            await sendEmailVerification(activeUser);
            return { status: "sent" };
        } finally {
            if (auth.currentUser) {
                try {
                    await signOut(auth);
                } catch (err) {
                    console.error("Failed to sign out after resending verification:", err);
                }
            }
            clearAuthState();
            authFlowInProgressRef.current = false;
        }
    }

    async function signInWithGoogle() {
        authFlowInProgressRef.current = true;
        authEventIdRef.current += 1;

        try {
            const provider = new GoogleAuthProvider();
            provider.setCustomParameters({ prompt: "select_account" });
            const credential = await signInWithPopup(auth, provider);

            try {
                await credential.user.reload();
            } catch (err) {
                console.error("Failed to reload Google user status:", err);
            }

            const activeUser = auth.currentUser || credential.user;
            if (!activeUser.emailVerified) {
                try {
                    await signOut(auth);
                } catch (err) {
                    console.error("Failed to sign out unverified Google user:", err);
                }
                clearAuthState();
                throw createAuthError(
                    "auth/email-not-verified",
                    "Please verify your email address before signing in."
                );
            }

            await activeUser.getIdToken(true);
            await ensureUserDocument(activeUser);
            attachUserProfile(activeUser);
            return activeUser;
        } catch (err) {
            if (auth.currentUser) {
                try {
                    await signOut(auth);
                } catch (signOutErr) {
                    console.error("Failed to sign out after Google sign-in error:", signOutErr);
                }
            }
            clearAuthState();
            throw err;
        } finally {
            authFlowInProgressRef.current = false;
        }
    }

    async function resetPassword(email) {
        await sendPasswordResetEmail(auth, email.trim());
    }

    async function logOut() {
        await signOut(auth);
    }

    const role = profile?.role ?? null;
    const isAdmin = role === "admin";
    const isEditor = role === "editor";
    const isAdminOrEditor = isAdmin || isEditor;

    const value = {
        user,
        profile,
        role,
        loading,
        isAdmin,
        isEditor,
        isAdminOrEditor,
        signUp,
        signIn,
        resendVerificationEmail,
        signInWithGoogle,
        resetPassword,
        logOut,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider.");
    }
    return context;
}
