import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { SkillPilotAuth } from "./components/auth/SkillPilotAuth";
import { OnboardingFlow } from "./components/onboarding/OnboardingFlow";
import { CurriculumDashboard } from "./components/curriculum/CurriculumDashboard";
import SkillPilotLeaderboard from "./components/leaderboard/Leaderboard";
import { Loader2 } from "lucide-react";
import { Toaster } from "react-hot-toast";

// Route Guard for Guest / Unauthenticated users
function PublicRoute({ children }) {
  const { user, onboardingComplete, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (user) {
    if (onboardingComplete) {
      return <Navigate to="/curriculum" replace />;
    } else {
      return <Navigate to="/onboarding" replace />;
    }
  }

  return children;
}

// Route Guard for Onboarding questionnaire
function OnboardingRoute({ children }) {
  const { user, onboardingComplete, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (onboardingComplete) {
    return <Navigate to="/curriculum" replace />;
  }

  return children;
}

// Route Guard for Curriculum access
function CurriculumRoute({ children }) {
  const { user, onboardingComplete, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (!onboardingComplete) {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
}

// Polished fullscreen loading state spinner
function LoadingScreen() {
  return (
    <div className="min-h-screen w-screen bg-[#0c1015] flex flex-col items-center justify-center text-white select-none">
      <Loader2 className="w-10 h-10 text-purple-500 animate-spin mb-4" />
      <p className="text-xs font-mono tracking-widest uppercase text-gray-500 animate-pulse">
        Initializing SkillPilot Session...
      </p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster 
        position="top-right" 
        toastOptions={{
          className: 'font-sans text-xs border border-border-primary bg-card-primary text-text-primary rounded-xl shadow-lg',
          duration: 3000,
          style: {
            background: 'var(--card-primary)',
            color: 'var(--text-primary)',
            borderColor: 'var(--border-primary)',
          }
        }} 
      />
      <Routes>
        <Route 
          path="/auth" 
          element={
            <PublicRoute>
              <SkillPilotAuth />
            </PublicRoute>
          } 
        />
        <Route 
          path="/onboarding" 
          element={
            <OnboardingRoute>
              <OnboardingFlow />
            </OnboardingRoute>
          } 
        />
        <Route 
          path="/curriculum" 
          element={
            <CurriculumRoute>
              <CurriculumDashboard />
            </CurriculumRoute>
          } 
        />
        <Route 
          path="/leaderboard" 
          element={
            <CurriculumRoute>
              <SkillPilotLeaderboard />
            </CurriculumRoute>
          } 
        />
        <Route path="*" element={<Navigate to="/curriculum" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
