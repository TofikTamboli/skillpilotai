import React, { useState } from "react";
import { 
  Lock, 
  Unlock, 
  CheckCircle2, 
  PlayCircle, 
  FileText, 
  Terminal, 
  ChevronDown, 
  ChevronRight, 
  Sparkles,
  Award
} from "lucide-react";
import { 
  isModuleUnlocked, 
  isModuleCompleted, 
  areModuleLessonsCompleted 
} from "../utils/progressHelpers";

export function Sidebar({ 
  curriculum, 
  activeItem, 
  completedLessons, 
  submittedProjects, 
  onSelectItem, 
  collapsed 
}) {
  const [expandedModules, setExpandedModules] = useState(() => {
    // Keep the first module expanded by default
    return curriculum.length > 0 ? [curriculum[0].id] : [];
  });

  const toggleModule = (id, isLocked) => {
    if (isLocked) return; // Prevent expanding locked modules
    setExpandedModules((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  return (
    <aside
      className={`bg-gray-950 border-r border-gray-800 flex flex-col transition-all duration-300 select-none overflow-hidden h-full`}
      style={{
        width: collapsed ? "0px" : "280px",
        minWidth: collapsed ? "0px" : "280px",
      }}
    >
      {/* Brand Header */}
      <div className="p-5 border-b border-gray-800 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-primary-500 flex items-center justify-center shadow-lg shadow-purple-500/10">
            <Sparkles className="w-4.5 h-4.5 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-gray-50 tracking-wide font-sans">
              AI Learning Path
            </h2>
            <p className="text-[10px] text-gray-500 font-mono tracking-wider">
              FULL-STACK PATH
            </p>
          </div>
        </div>
      </div>

      {/* Modules List */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-2">
        {curriculum.map((mod, idx) => {
          const isUnlocked = isModuleUnlocked(
            curriculum,
            mod.id,
            completedLessons,
            submittedProjects
          );
          const isCompleted = isModuleCompleted(
            mod,
            completedLessons,
            submittedProjects
          );
          const isExpanded = expandedModules.includes(mod.id) && isUnlocked;
          
          // Count completed lessons in this module
          const completedLessonsCount = mod.lessons.filter((l) =>
            completedLessons.has(l.id)
          ).length;

          return (
            <div 
              key={mod.id} 
              className={`rounded-lg transition-all duration-200 ${
                isUnlocked ? "bg-transparent" : "opacity-40 pointer-events-none"
              }`}
            >
              {/* Module Header Row */}
              <button
                onClick={() => toggleModule(mod.id, !isUnlocked)}
                disabled={!isUnlocked}
                className={`w-full flex items-center justify-between p-2.5 rounded-lg text-left transition-all group ${
                  isUnlocked 
                    ? "hover:bg-gray-900/60 cursor-pointer" 
                    : "cursor-not-allowed"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`text-xs font-mono w-6 h-6 rounded flex items-center justify-center ${
                    isCompleted 
                      ? "bg-green-900/30 text-green-400" 
                      : isUnlocked 
                        ? "bg-purple-900/20 text-purple-400" 
                        : "bg-gray-800 text-gray-600"
                  }`}>
                    {mod.icon}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-gray-200 truncate group-hover:text-white transition-colors uppercase tracking-wider font-mono">
                      {mod.module}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                  {/* Status Indicator */}
                  {!isUnlocked ? (
                    <Lock className="w-3.5 h-3.5 text-gray-600" />
                  ) : isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                  ) : (
                    <span className="text-[10px] text-gray-500 font-mono">
                      {completedLessonsCount}/{mod.lessons.length}
                    </span>
                  )}
                  {isUnlocked && (
                    <span className="text-gray-500 group-hover:text-gray-300 transition-colors">
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </span>
                  )}
                </div>
              </button>

              {/* Module Sub-items (Lessons & Projects) */}
              {isExpanded && (
                <div className="mt-1 ml-4 pl-2 border-l border-gray-800 space-y-1 py-1">
                  {/* Lessons */}
                  {mod.lessons.map((lesson) => {
                    const isActive = activeItem.type === "lesson" && activeItem.id === lesson.id;
                    const isDone = completedLessons.has(lesson.id);

                    return (
                      <button
                        key={lesson.id}
                        onClick={() => onSelectItem({ type: "lesson", id: lesson.id, lesson, module: mod })}
                        className={`w-full flex items-center gap-2.5 py-1.5 px-3 rounded-md text-left transition-all ${
                          isActive
                            ? "bg-gray-900 text-purple-300 font-semibold border-l-2 border-purple-500 pl-2.5"
                            : "text-gray-400 hover:text-gray-200 hover:bg-gray-900/30"
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                        ) : (
                          <PlayCircle className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? "text-purple-400" : "text-gray-600"}`} />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs truncate font-medium">{lesson.title}</p>
                          <span className="text-[9px] text-gray-600 font-mono block">{lesson.duration}</span>
                        </div>
                      </button>
                    );
                  })}

                  {/* Module Mini Projects Section */}
                  {mod.projects && mod.projects.length > 0 && (
                    <button
                      onClick={() => {
                        const lessonsDone = areModuleLessonsCompleted(mod, completedLessons);
                        if (lessonsDone) {
                          onSelectItem({ type: "projects", moduleId: mod.id, module: mod });
                        }
                      }}
                      className={`w-full flex items-center gap-2.5 py-2 px-3 rounded-md text-left transition-all mt-2 border border-dashed ${
                        !areModuleLessonsCompleted(mod, completedLessons)
                          ? "opacity-50 cursor-not-allowed border-gray-800/50 text-gray-600"
                          : activeItem.type === "projects" && activeItem.moduleId === mod.id
                            ? "bg-gray-900/80 border-purple-500/50 text-purple-300 font-semibold"
                            : "border-gray-800 text-gray-400 hover:text-purple-300 hover:bg-purple-900/5 hover:border-purple-900/20"
                      }`}
                    >
                      <Award className={`w-3.5 h-3.5 flex-shrink-0 ${
                        !areModuleLessonsCompleted(mod, completedLessons)
                          ? "text-gray-600"
                          : activeItem.type === "projects" && activeItem.moduleId === mod.id
                            ? "text-purple-400"
                            : "text-purple-500/70"
                      }`} />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold">Mini Projects</p>
                        <span className="text-[9px] text-gray-500 font-mono block">
                          {!areModuleLessonsCompleted(mod, completedLessons) 
                            ? "Locked (complete lessons)"
                            : mod.projects.every(p => submittedProjects[p.id]?.completed)
                              ? "Completed ✓"
                              : "Pending submission"
                          }
                        </span>
                      </div>
                      {!areModuleLessonsCompleted(mod, completedLessons) && (
                        <Lock className="w-3 h-3 text-gray-600 ml-auto flex-shrink-0" />
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-gray-800 text-center flex-shrink-0 bg-gray-950/80">
        <p className="text-[10px] text-gray-600 font-mono">
          Vite + React 19 + Tailwind v4
        </p>
      </div>
    </aside>
  );
}
