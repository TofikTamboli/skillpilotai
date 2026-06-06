import React, { useState, useEffect, useRef } from "react";
import { Menu, LogOut, Plus, X, User, Settings, Palette, AlertCircle, RefreshCw, MessageSquare } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useAuth } from "../../context/AuthContext";
import { useProgress } from "../../hooks/useProgress";
import { curriculum as dummyCurriculum } from "../../data/dummyCurriculum";
import { ProgressBar } from "./ProgressBar";
import { Sidebar } from "./Sidebar";
import { LessonViewer } from "./LessonViewer";
import { ProjectSection } from "./ProjectSection";
import { UnlockState } from "./UnlockState";
import { ThemeToggle } from "../theme/ThemeToggle";
import { OnboardingFlow } from "../onboarding/OnboardingFlow";
import { ApiSettingsModal } from "./ApiSettingsModal";
import { ChatAssistant } from "./ChatAssistant";
import { CurriculumLoader } from "./CurriculumLoader";
import { 
  calcOverallProgress, 
  isModuleUnlocked 
} from "../../utils/progressHelpers";

// ─── Normalize AI-generated curriculum to ensure stable IDs ──────────────────
// Gemini returns modules/lessons without numeric IDs — we assign them here
function normalizeCurriculum(data) {
  if (!data || !Array.isArray(data.modules)) return data;
  return {
    ...data,
    modules: data.modules.map((mod, mi) => ({
      ...mod,
      id: mod.id || `module-${mi + 1}`,
      lessons: (mod.lessons || []).map((lesson, li) => ({
        ...lesson,
        id: lesson.id ?? `${mod.id || `mod-${mi}`}-lesson-${li + 1}`,
      })),
      projects: (mod.projects || []).map((proj, pi) => ({
        ...proj,
        id: proj.id || `${mod.id || `mod-${mi}`}-proj-${pi + 1}`,
      }))
    }))
  };
}

// -------------------------------------------------------------
// Subcomponent: ProfileDropdown (Avatar dropdown)
// -------------------------------------------------------------
function ProfileDropdown({ onOpenSettings }) {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getInitials = () => {
    if (!user) return "U";
    if (user.displayName) {
      const parts = user.displayName.split(" ");
      return parts.map(p => p[0]).join("").slice(0, 2).toUpperCase();
    }
    if (user.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  return (
    <div className="relative flex items-center" ref={dropdownRef}>
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="relative flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 p-[1.5px] shadow-md shadow-purple-500/10 cursor-pointer focus:outline-none"
        title="Account Menu"
      >
        <div className="w-full h-full rounded-full overflow-hidden bg-card-primary flex items-center justify-center">
          {user?.photoURL ? (
            <img src={user.photoURL} alt={user.displayName || "User"} className="w-full h-full object-cover" />
          ) : (
            <span className="text-xs font-black text-accent-primary font-mono tracking-tighter">
              {getInitials()}
            </span>
          )}
        </div>
        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-card-primary rounded-full shadow-[0_0_8px_#22c55e]" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-[38px] w-56 bg-card-primary/95 backdrop-blur-md border border-border-primary rounded-2xl shadow-2xl p-2 z-50 text-text-primary"
          >
            <div className="p-3 border-b border-border-primary mb-1.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl overflow-hidden bg-gradient-to-br from-purple-500/20 to-indigo-500/20 border border-border-primary flex items-center justify-center">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || "User"} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs font-black text-accent-primary font-mono">
                    {getInitials()}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-[11px] font-bold text-text-primary truncate uppercase tracking-wider font-mono">
                  {user?.displayName || "SkillPilot User"}
                </h4>
                <p className="text-[10px] text-text-secondary truncate mt-0.5 font-sans">
                  {user?.email || "user@skillpilot.ai"}
                </p>
              </div>
            </div>

            <div className="space-y-0.5">
              <button className="w-full text-left px-3 py-2 rounded-xl hover:bg-card-secondary transition-all flex items-center gap-2.5 text-xs text-text-secondary hover:text-text-primary cursor-pointer border-none bg-transparent">
                <User size={14} className="text-text-secondary" />
                <span>Profile</span>
              </button>
              <button 
                onClick={() => {
                  setIsOpen(false);
                  onOpenSettings();
                }}
                className="w-full text-left px-3 py-2 rounded-xl hover:bg-card-secondary transition-all flex items-center gap-2.5 text-xs text-text-secondary hover:text-text-primary cursor-pointer border-none bg-transparent"
              >
                <Settings size={14} className="text-text-secondary" />
                <span>Settings</span>
              </button>
              <button className="w-full text-left px-3 py-2 rounded-xl hover:bg-card-secondary transition-all flex items-center gap-2.5 text-xs text-text-secondary hover:text-text-primary cursor-pointer border-none bg-transparent">
                <Palette size={14} className="text-text-secondary" />
                <span>Preferences</span>
              </button>
              <div className="border-t border-border-primary my-1.5" />
              <button
                onClick={logout}
                className="w-full text-left px-3 py-2 rounded-xl hover:bg-red-500/10 text-red-400 hover:text-red-500 transition-all flex items-center gap-2.5 text-xs cursor-pointer font-bold border-none bg-transparent"
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// -------------------------------------------------------------
// Main Dashboard Container Component
// -------------------------------------------------------------
export function CurriculumDashboard() {
  const { user, logout } = useAuth();
  const {
    completedLessons,
    submittedProjects,
    toggleLessonCompletion,
    submitProjectRepo,
    resetProgress
  } = useProgress();

  // Curriculum state
  const [curriculumData, setCurriculumData] = useState(null);
  const [loadingCurriculum, setLoadingCurriculum] = useState(false);
  const [generationError, setGenerationError] = useState(null);
  const [activeItem, setActiveItem] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [showApiSettings, setShowApiSettings] = useState(false);
  const [showChatAssistant, setShowChatAssistant] = useState(false);
  const modalRef = useRef(null);

  // Close modal on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        setShowOnboardingModal(false);
      }
    }
    if (showOnboardingModal) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showOnboardingModal]);

  // Close modal on ESC
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") setShowOnboardingModal(false);
    }
    if (showOnboardingModal) window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showOnboardingModal]);

  // Document title sync
  useEffect(() => {
    if (activeItem?.type === "lesson" && activeItem.lesson) {
      document.title = `${activeItem.lesson.title} | Catalyst`;
    } else if (activeItem?.type === "projects" && activeItem.module) {
      document.title = `${activeItem.module.module} Projects | Catalyst`;
    }
  }, [activeItem]);

  // ─── Load curriculum: localStorage → CurriculumLoader → error ────────────────
  const fetchAndSetCurriculum = async (onboarding) => {
    setLoadingCurriculum(true);
    setGenerationError(null);
    try {
      const apiHeaders = { "Content-Type": "application/json" };
      const saved = localStorage.getItem(`api_settings_${user.uid}`);
      if (saved) {
        const s = JSON.parse(saved);
        if (s.geminiApiKey?.trim()) apiHeaders["x-gemini-key"] = s.geminiApiKey.trim();
        if (s.mistralApiKey?.trim()) apiHeaders["x-mistral-key"] = s.mistralApiKey.trim();
        if (s.tavilyApiKey?.trim()) apiHeaders["x-tavily-key"] = s.tavilyApiKey.trim();
      }
      const res = await fetch("/api/generate-curriculum", {
        method: "POST",
        headers: apiHeaders,
        body: JSON.stringify(onboarding),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Server error (${res.status})`);
      }
      const data = await res.json();
      if (!data || !Array.isArray(data.modules) || data.modules.length === 0) {
        throw new Error("AI returned an empty curriculum. Please try again.");
      }
      const normalized = normalizeCurriculum(data);
      localStorage.setItem(`generated_curriculum_${user.uid}`, JSON.stringify(normalized));
      setCurriculumData(normalized);
      console.log("[DASHBOARD] ✅ AI curriculum loaded");
    } catch (err) {
      console.error("[DASHBOARD] Generation failed:", err.message);
      setGenerationError(err.message);
    } finally {
      setLoadingCurriculum(false);
    }
  };

  useEffect(() => {
    if (!user) return;

    // 1. Try localStorage first (instant — no fetch needed)
    try {
      const cached = localStorage.getItem(`generated_curriculum_${user.uid}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && Array.isArray(parsed.modules) && parsed.modules.length > 0) {
          console.log("[DASHBOARD] ✅ Loaded from localStorage");
          setCurriculumData(normalizeCurriculum(parsed));
          return;
        }
        localStorage.removeItem(`generated_curriculum_${user.uid}`);
      }
    } catch (_) {
      localStorage.removeItem(`generated_curriculum_${user.uid}`);
    }

    // 2. No cache — try fetching from AI using onboarding data
    const savedOnboarding = localStorage.getItem(`onboarding_data_${user.uid}`);
    if (savedOnboarding) {
      try {
        const onboarding = JSON.parse(savedOnboarding);
        if (onboarding?.skill) {
          fetchAndSetCurriculum(onboarding);
          return;
        }
      } catch (_) {}
    }

    // 3. No onboarding data at all — use default as last resort
    console.log("[DASHBOARD] No onboarding data found, using default curriculum");
    setCurriculumData({ title: "Web Development Fundamentals", modules: dummyCurriculum });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Update active lesson when a new curriculum loads
  useEffect(() => {
    if (curriculumData && curriculumData.modules && curriculumData.modules.length > 0) {
      const firstMod = curriculumData.modules[0];
      const firstLesson = firstMod?.lessons?.[0];
      if (firstLesson) {
        setActiveItem({
          type: "lesson",
          id: firstLesson.id,
          lesson: firstLesson,
          module: firstMod
        });
      }
    }
  }, [curriculumData]);

  // ─── Regenerate curriculum ────────────────────────────────────────────────
  const handleRegenerateCurriculum = () => {
    if (!user) return;
    resetProgress();
    localStorage.removeItem(`generated_curriculum_${user.uid}`);
    setCurriculumData(null);
    setGenerationError(null);
    const savedOnboarding = localStorage.getItem(`onboarding_data_${user.uid}`);
    if (savedOnboarding) {
      try { fetchAndSetCurriculum(JSON.parse(savedOnboarding)); } catch (_) {}
    } else {
      setCurriculumData({ title: "Web Development Fundamentals", modules: dummyCurriculum });
    }
  };

  // Determine active dataset
  const curriculum = curriculumData?.modules || dummyCurriculum;

  const percent = calcOverallProgress(curriculum, completedLessons, submittedProjects);
  const totalLessons = curriculum.reduce((acc, m) => acc + m.lessons.length, 0);

  const handleCompleteLesson = (lessonId) => {
    toggleLessonCompletion(lessonId);

    const flatLessons = curriculum.flatMap((m) => m.lessons);
    const currIdx = flatLessons.findIndex((l) => l.id === lessonId);
    
    if (!completedLessons.has(lessonId) && currIdx !== -1 && currIdx < flatLessons.length - 1) {
      const nextLesson = flatLessons[currIdx + 1];
      const nextModule = curriculum.find(m => m.lessons.some(l => l.id === nextLesson.id));
      
      const nextModUnlocked = isModuleUnlocked(curriculum, nextModule.id, completedLessons, submittedProjects);
      if (nextModUnlocked) {
        setTimeout(() => {
          setActiveItem({
            type: "lesson",
            id: nextLesson.id,
            lesson: nextLesson,
            module: nextModule
          });
        }, 600);
      }
    }
  };

  const handleSelectItem = (item) => {
    setActiveItem(item);
  };

  // ─── Render: CurriculumLoader while generating ────────────────────────────────
  if (loadingCurriculum) return <CurriculumLoader />;

  // ─── Render: Generation failed error screen ───────────────────────────────────
  if (generationError && !curriculumData) {
    const savedOnboarding = localStorage.getItem(`onboarding_data_${user?.uid}`);
    const skill = savedOnboarding ? JSON.parse(savedOnboarding)?.skill : null;
    return (
      <div className="min-h-screen w-screen bg-[#0c1015] flex flex-col items-center justify-center text-white p-8">
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-red-500/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="max-w-md w-full rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto">
            <AlertCircle className="w-7 h-7 text-red-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white mb-1">Curriculum Generation Failed</h2>
            {skill && <p className="text-xs font-mono text-red-400/80 mb-3">Skill: {skill}</p>}
            <p className="text-sm text-gray-400 leading-relaxed">{generationError}</p>
          </div>
          <div className="space-y-2 pt-2">
            <button
              onClick={() => { const ob = localStorage.getItem(`onboarding_data_${user?.uid}`); if (ob) fetchAndSetCurriculum(JSON.parse(ob)); }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-sm font-semibold transition-all cursor-pointer border-none text-white"
            >
              <RefreshCw size={14} /> Retry Generation
            </button>
            <button
              onClick={() => setShowApiSettings(true)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border-primary hover:bg-card-secondary text-sm text-text-secondary hover:text-text-primary transition-all cursor-pointer bg-transparent"
            >
              <Settings size={14} /> Check API Settings
            </button>
            <button
              onClick={() => setCurriculumData({ title: "Web Development Fundamentals", modules: dummyCurriculum })}
              className="w-full py-2 text-xs text-text-secondary/50 hover:text-text-secondary transition-colors cursor-pointer bg-transparent border-none"
            >
              Load Sample Web Dev Path instead
            </button>
          </div>
        </div>
        {showApiSettings && <ApiSettingsModal user={user} onClose={() => setShowApiSettings(false)} />}
      </div>
    );
  }

  // ─── Render: Spinner for initial Firebase auth load ───────────────────────────
  if (!curriculumData) {
    return (
      <div className="min-h-screen w-screen bg-[#0c1015] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  let isLocked = false;
  let prevModuleName = "";
  if (activeItem && activeItem.module) {
    const modUnlocked = isModuleUnlocked(curriculum, activeItem.module.id, completedLessons, submittedProjects);
    if (!modUnlocked) {
      isLocked = true;
      const modIdx = curriculum.findIndex(m => m.id === activeItem.module.id);
      if (modIdx > 0) {
        prevModuleName = curriculum[modIdx - 1].module;
      }
    }
  }

  return (
    <div className="flex flex-col h-screen w-screen bg-bg-base text-text-primary font-sans overflow-hidden">
      
      {/* Top Bar Header */}
      <header className="h-14 flex-shrink-0 bg-card-primary border-b border-border-primary flex items-stretch select-none">
        
        {/* Toggle Sidebar Trigger */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="w-14 flex items-center justify-center border-r border-border-primary text-text-secondary hover:text-text-primary hover:bg-card-secondary cursor-pointer transition-colors"
          title="Toggle Sidebar Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Overall Progress Bar */}
        <div className="flex-1 min-w-0">
          <ProgressBar percent={percent} />
        </div>

        {/* Controls, Theme Switcher & Logout */}
        <div className="flex items-center px-4 border-l border-border-primary gap-4 flex-shrink-0">
          
          {/* Lessons Done Stats */}
          <div className="hidden md:flex items-center gap-1.5 font-mono text-[10px] text-text-secondary">
            <span className="text-green-500 font-bold">{completedLessons.size}</span>
            <span className="text-text-secondary opacity-50">/</span>
            <span>{totalLessons} LESSONS DONE</span>
          </div>

          {/* User Profile dropdown */}
          <ProfileDropdown onOpenSettings={() => setShowApiSettings(true)} />

          {/* Theme switcher */}
          <ThemeToggle />

          {/* AI Chat toggle */}
          <button
            onClick={() => setShowChatAssistant(prev => !prev)}
            className={`p-2 border rounded-lg cursor-pointer transition-all flex items-center justify-center ${
              showChatAssistant
                ? "border-purple-500 bg-purple-500/10 text-purple-500"
                : "border-border-primary text-text-secondary hover:text-text-primary hover:bg-card-secondary"
            }`}
            title="Toggle AI Chat Assistant"
          >
            <MessageSquare className="w-4 h-4" />
          </button>

          {/* Add roadmap button */}
          <button
            onClick={() => setShowOnboardingModal(true)}
            className="p-2 border border-border-primary rounded-lg text-text-secondary hover:text-text-primary hover:bg-card-secondary cursor-pointer transition-all flex items-center justify-center"
            title="Create New Learning Roadmap"
          >
            <Plus className="w-4 h-4" />
          </button>

          {/* Logout */}
          <button
            onClick={logout}
            className="p-2 border border-border-primary rounded-lg text-text-secondary hover:text-text-primary hover:bg-card-secondary cursor-pointer transition-all"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Body Layout */}
      <div className="flex-1 flex overflow-hidden w-full">
        {/* Sidebar */}
        <Sidebar
          curriculum={curriculum}
          activeItem={activeItem}
          completedLessons={completedLessons}
          submittedProjects={submittedProjects}
          onSelectItem={handleSelectItem}
          collapsed={sidebarCollapsed}
          curriculumTitle={curriculumData?.title}
        />

        {/* Main Content Panel */}
        <main className="flex-1 bg-card-secondary/20 flex flex-col overflow-hidden relative">
          <AnimatePresence mode="wait">
            {activeItem && (
              <motion.div
                key={activeItem.type + "_" + (activeItem.id || activeItem.moduleId)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="flex-grow flex flex-col overflow-hidden w-full h-full"
              >
                {isLocked ? (
                  <UnlockState 
                    moduleName={activeItem.module?.module} 
                    prevModuleName={prevModuleName} 
                  />
                ) : activeItem.type === "lesson" ? (
                  <LessonViewer
                    lesson={activeItem.lesson}
                    moduleData={activeItem.module}
                    isCompleted={completedLessons.has(activeItem.lesson?.id)}
                    onComplete={handleCompleteLesson}
                  />
                ) : (
                  <div className="flex-grow overflow-y-auto px-6 py-8 md:px-12 md:py-10">
                    <ProjectSection
                      user={user}
                      moduleName={activeItem.module?.module}
                      projects={activeItem.module?.projects}
                      submittedProjects={submittedProjects}
                      onSubmitProject={submitProjectRepo}
                    />
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* AI Chat Assistant Side Panel */}
        <AnimatePresence>
          {showChatAssistant && (
            <ChatAssistant
              user={user}
              activeLesson={activeItem?.type === "lesson" ? activeItem.lesson : null}
              isOpen={showChatAssistant}
              onClose={() => setShowChatAssistant(false)}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Onboarding Flow Popup Modal */}
      <AnimatePresence>
        {showOnboardingModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-card-primary border border-border-primary rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden my-8"
              ref={modalRef}
            >
              {/* Top Bar Header Close Button */}
              <button
                onClick={() => setShowOnboardingModal(false)}
                className="absolute top-4 right-4 z-50 p-2 hover:bg-card-secondary rounded-xl text-text-secondary hover:text-text-primary transition-all cursor-pointer border-none bg-transparent"
                title="Close Onboarding"
              >
                <X size={20} />
              </button>

              <div className="max-h-[90vh] overflow-y-auto">
                <OnboardingFlow 
                  isModal={true} 
                  onClose={() => {
                    setShowOnboardingModal(false);
                    handleRegenerateCurriculum();
                  }} 
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* API Settings Modal */}
      <AnimatePresence>
        {showApiSettings && (
          <ApiSettingsModal
            user={user}
            isOpen={showApiSettings}
            onClose={() => setShowApiSettings(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
