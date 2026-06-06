import React, { createContext, useContext, useEffect, useState } from "react";
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  browserLocalPersistence,
  setPersistence,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, googleProvider, db } from "../lib/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // only true during initial auth check
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const [onboardingData, setOnboardingData] = useState(null);

  // Set local persistence on mount so sessions survive page refresh
  useEffect(() => {
    setPersistence(auth, browserLocalPersistence).catch(() => {});
  }, []);

  // Single source of truth — Firebase auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        const savedComplete =
          localStorage.getItem(`onboarding_complete_${firebaseUser.uid}`) === "true";
        const savedData = localStorage.getItem(`onboarding_data_${firebaseUser.uid}`);
        setIsOnboardingComplete(savedComplete);
        setOnboardingData(savedData ? JSON.parse(savedData) : null);
      } else {
        setIsOnboardingComplete(false);
        setOnboardingData(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // ─── Google Sign-In ────────────────────────────────────────────────────────
  const signInWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      // onAuthStateChanged will handle state update — no need to setUser here
      return result.user;
    } catch (error) {
      // Re-map common error codes to user-friendly messages
      const msg = getFriendlyError(error);
      throw new Error(msg);
    }
  };

  // ─── Email / Password Login ───────────────────────────────────────────────
  const loginWithEmail = async (email, password) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      return result.user;
    } catch (error) {
      throw new Error(getFriendlyError(error));
    }
  };

  // ─── Email / Password Register ────────────────────────────────────────────
  const signUpWithEmail = async (email, password, name) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      // Update display name immediately
      await updateProfile(result.user, { displayName: name });
      // Force-update local user state so the rest of the app sees displayName
      setUser({ ...result.user, displayName: name });
      return result.user;
    } catch (error) {
      throw new Error(getFriendlyError(error));
    }
  };

  // ─── Complete Onboarding ──────────────────────────────────────────────────
  const completeOnboarding = async (profileData) => {
    if (!user) return;

    localStorage.setItem(`onboarding_complete_${user.uid}`, "true");
    localStorage.setItem(`onboarding_data_${user.uid}`, JSON.stringify(profileData));
    setIsOnboardingComplete(true);
    setOnboardingData(profileData);

    try {
      const userRef = doc(db, "users", user.uid);
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        await setDoc(userRef, {
          name: user.displayName || user.email?.split("@")[0] || "Learner",
          email: user.email || "",
          domain: profileData.skill || "",
          xp: 0,
          profilePicture: user.photoURL || null,
          createdAt: new Date().toISOString(),
        });
      } else {
        await setDoc(
          userRef,
          { domain: profileData.skill || "", updatedAt: new Date().toISOString() },
          { merge: true }
        );
      }
    } catch (err) {
      console.warn("[AUTH] Firestore write failed (non-critical):", err.message);
    }
  };

  // ─── Logout ───────────────────────────────────────────────────────────────
  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("[AUTH] Logout failed:", error);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    onboardingComplete: isOnboardingComplete,
    isOnboardingComplete,
    onboardingData,
    signInWithGoogle,
    loginWithEmail,
    signUpWithEmail,
    completeOnboarding,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside an AuthProvider");
  return context;
}

// ─── Error Code → Friendly Message Map ────────────────────────────────────────
function getFriendlyError(error) {
  switch (error.code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/invalid-password":
      return "Incorrect email address or password.";
    case "auth/user-not-found":
      return "No account found with this email. Please sign up.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Please sign in.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/too-many-requests":
      return "Too many failed attempts. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "Network error. Please check your connection and try again.";
    case "auth/popup-closed-by-user":
      return "Sign-in popup was closed. Please try again.";
    case "auth/popup-blocked":
      return "Popup was blocked by your browser. Please allow popups and try again.";
    case "auth/cancelled-popup-request":
      return ""; // silent — user clicked elsewhere
    case "auth/unauthorized-domain":
      return "This domain is not authorized for Google Sign-In. Please contact support.";
    default:
      return error.message || "Authentication failed. Please try again.";
  }
}
