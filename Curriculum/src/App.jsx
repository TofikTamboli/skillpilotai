import React, { useState, useEffect } from "react";
import { Menu, RotateCcw, Award } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { curriculum } from "./data/dummyCurriculum";
import { useProgress } from "./hooks/useProgress";
import { ProgressBar } from "./components/ProgressBar";
import { Sidebar } from "./components/Sidebar";
import { LessonViewer } from "./components/LessonViewer";
import { ProjectSection } from "./components/ProjectSection";
import { UnlockState } from "./components/UnlockState";
import { 
  calcOverallProgress, 
  isModuleUnlocked,
  areModuleLessonsCompleted 
} from "./utils/progressHelpers";

export default function App() {
  const {
    completedLessons,
    submittedProjects,
    toggleLessonCompletion,
    submitProjectRepo,
    resetProgress
  } = useProgress();

  const [activeItem, setActiveItem] = useState(() => {
    // Defaults to the first lesson of the first module
    const firstMod = curriculum[0];
    const firstLesson = firstMod?.lessons[0];
    return {
      type: "lesson",
      id: firstLesson?.id,
      lesson: firstLesson,
      module: firstMod
    };
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Sync active lesson title with page header meta title
  useEffect(() => {
    if (activeItem.type === "lesson" && activeItem.lesson) {
      document.title = `${activeItem.lesson.title} | AI Curriculum`;
    } else if (activeItem.type === "projects") {
      document.title = `${activeItem.module.module} Projects | AI Curriculum`;
    }
  }, [activeItem]);

  const percent = calcOverallProgress(curriculum, completedLessons, submittedProjects);
  const totalLessons = curriculum.reduce((acc, m) => acc + m.lessons.length, 0);

  // Auto-advance to the next item when a lesson is marked complete
  const handleCompleteLesson = (lessonId) => {
    toggleLessonCompletion(lessonId);

    // Find current lesson index in the master flat list of lessons
    const flatLessons = curriculum.flatMap((m) => m.lessons);
    const currIdx = flatLessons.findIndex((l) => l.id === lessonId);
    
    // Auto-advance helper: after a short delay, select the next lesson if available
    if (!completedLessons.has(lessonId) && currIdx !== -1 && currIdx < flatLessons.length - 1) {
      const nextLesson = flatLessons[currIdx + 1];
      const nextModule = curriculum.find(m => m.lessons.some(l => l.id === nextLesson.id));
      
      // Only auto-advance if the next module is unlocked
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

  const handleResetProgress = () => {
    if (window.confirm("Are you sure you want to reset all curriculum progress? This cannot be undone.")) {
      resetProgress();
      // Reset active item to the first lesson
      const firstMod = curriculum[0];
      const firstLesson = firstMod?.lessons[0];
      setActiveItem({
        type: "lesson",
        id: firstLesson?.id,
        lesson: firstLesson,
        module: firstMod
      });
    }
  };

  // Determine locked status of active selected item
  let isLocked = false;
  let prevModuleName = "";
  if (activeItem.module) {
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
    <div className="flex flex-col h-screen w-screen bg-gray-950 font-sans overflow-hidden">
      
      {/* Top Bar Banner Header */}
      <header className="h-14 flex-shrink-0 bg-gray-950 border-b border-gray-800 flex items-stretch select-none">
        
        {/* Toggle Sidebar Trigger */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="w-14 flex items-center justify-center border-r border-gray-800 text-gray-500 hover:text-gray-200 hover:bg-gray-900/40 cursor-pointer transition-colors"
          title="Toggle Sidebar Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Dynamic overall progress */}
        <div className="flex-1 min-w-0">
          <ProgressBar percent={percent} />
        </div>

        {/* Action Controls & Stats */}
        <div className="flex items-center px-4 border-l border-gray-800 gap-4 flex-shrink-0 bg-gray-950/80">
          
          {/* Milestone stats */}
          <div className="hidden sm:flex items-center gap-1.5 font-mono text-[10px] text-gray-400">
            <span className="text-green-400 font-bold">{completedLessons.size}</span>
            <span className="text-gray-600">/</span>
            <span>{totalLessons} LESSONS DONE</span>
          </div>

          {/* Reset progress trigger */}
          <button
            onClick={handleResetProgress}
            className="p-2 border border-gray-800 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-950/15 hover:border-red-900/20 cursor-pointer transition-all"
            title="Reset All Progress"
          >
            <RotateCcw className="w-4 h-4" />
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
        />

        {/* Main Content Pane */}
        <main className="flex-1 bg-gray-900/20 flex flex-col overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeItem.type + "_" + (activeItem.id || activeItem.moduleId)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="flex-grow flex flex-col overflow-hidden w-full h-full"
            >
              {isLocked ? (
                /* Module is locked */
                <UnlockState 
                  moduleName={activeItem.module?.module} 
                  prevModuleName={prevModuleName} 
                />
              ) : activeItem.type === "lesson" ? (
                /* Unlocked Lesson Content View */
                <LessonViewer
                  lesson={activeItem.lesson}
                  isCompleted={completedLessons.has(activeItem.lesson?.id)}
                  onComplete={handleCompleteLesson}
                />
              ) : (
                /* Mini Projects View */
                <div className="flex-1 overflow-y-auto px-6 py-8 md:px-12 md:py-10">
                  <ProjectSection
                    moduleName={activeItem.module?.module}
                    projects={activeItem.module?.projects}
                    submittedProjects={submittedProjects}
                    onSubmitProject={submitProjectRepo}
                  />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
