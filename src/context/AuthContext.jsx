import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, googleProvider, db } from "../lib/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const [onboardingData, setOnboardingData] = useState(null);

  // Monitor Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        // Hydrate onboarding state for this user from localStorage
        const savedComplete = localStorage.getItem(`onboarding_complete_${firebaseUser.uid}`) === "true";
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

  // One-click Google Sign-In
  const signInWithGoogle = async () => {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (error) {
      console.error("Google Authentication failed:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sign In with Email/Password
  const loginWithEmail = async (email, password) => {
    setLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      return result.user;
    } catch (error) {
      console.error("Email Login failed:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Register with Email/Password
  const signUpWithEmail = async (email, password, name) => {
    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: name });
      setUser({ ...result.user, displayName: name });
      return result.user;
    } catch (error) {
      console.error("Email Registration failed:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Complete Onboarding Questionnaire
  const completeOnboarding = async (profileData) => {
    if (user) {
      localStorage.setItem(`onboarding_complete_${user.uid}`, "true");
      localStorage.setItem(`onboarding_data_${user.uid}`, JSON.stringify(profileData));
      setIsOnboardingComplete(true);
      setOnboardingData(profileData);

      // Save to Firestore
      try {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            name: user.displayName || user.email?.split('@')[0] || "Learner",
            domain: profileData.skill,
            xp: 0,
            profilePicture: user.photoURL || null,
            createdAt: new Date().toISOString()
          });
        } else {
          await setDoc(userRef, {
            domain: profileData.skill,
            updatedAt: new Date().toISOString()
          }, { merge: true });
        }
      } catch (err) {
        console.error("Failed to save user profile to Firestore:", err);
      }
    }
  };

  // Log Out
  const logout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoading(false);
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
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
