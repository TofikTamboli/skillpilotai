import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Lock, 
  CheckCircle2, 
  PlayCircle, 
  Sparkles,
  Award,
  Trophy,
  ChevronDown,
  ChevronRight
} from "lucide-react";
import { 
  isModuleUnlocked, 
  isModuleCompleted, 
  areModuleLessonsCompleted 
} from "../../utils/progressHelpers";

export function Sidebar({ 
  curriculum, 
  activeItem, 
  completedLessons, 
  submittedProjects, 
  onSelectItem, 
  collapsed,
  curriculumTitle
}) {
  const navigate = useNavigate();
  const [expandedModules, setExpandedModules] = useState(() => {
    return curriculum.length > 0 ? [curriculum[0].id] : [];
  });

  const toggleModule = (id, isLocked) => {
    if (isLocked) return;
    setExpandedModules((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  return (
    <aside
      className="bg-card-primary border-r border-border-primary flex flex-col transition-all duration-300 select-none overflow-hidden h-full"
      style={{
        width: collapsed ? "0px" : "280px",
        minWidth: collapsed ? "0px" : "280px",
      }}
    >
      {/* Brand Header */}
      <div className="p-5 border-b border-border-primary flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-primary-500 flex items-center justify-center shadow-lg shadow-purple-500/10 flex-shrink-0">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[11px] font-bold text-text-primary tracking-wide font-sans truncate">
              {curriculumTitle || "AI Learning Path"}
            </h2>
            <p className="text-[9px] text-text-secondary font-mono tracking-wider uppercase">
              {curriculum.length} modules · {curriculum.reduce((a, m) => a + (m.lessons?.length || 0), 0)} lessons
            </p>
          </div>
        </div>
      </div>

      {/* Modules List */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-2">
        {curriculum.map((mod) => {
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
                className={`w-full flex items-center justify-between p-2.5 rounded-lg text-left transition-all group cursor-pointer ${
                  isUnlocked 
                    ? "hover:bg-card-secondary" 
                    : "cursor-not-allowed"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`text-xs font-mono w-6 h-6 rounded flex items-center justify-center ${
                    isCompleted 
                      ? "bg-green-500/10 text-green-500 dark:bg-green-900/30 dark:text-green-400" 
                      : isUnlocked 
                        ? "bg-purple-500/10 text-purple-500 dark:bg-purple-900/20 dark:text-purple-400" 
                        : "bg-card-secondary text-text-secondary/50"
                  }`}>
                    {mod.icon}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-text-primary truncate group-hover:text-purple-500 dark:group-hover:text-purple-300 transition-colors uppercase tracking-wider font-mono">
                      {mod.module}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                  {!isUnlocked ? (
                    <Lock className="w-3.5 h-3.5 text-text-secondary/40" />
                  ) : isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                  ) : (
                    <span className="text-[10px] text-text-secondary font-mono">
                      {completedLessonsCount}/{mod.lessons.length}
                    </span>
                  )}
                  {isUnlocked && (
                    <span className="text-text-secondary group-hover:text-text-primary transition-colors">
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </span>
                  )}
                </div>
              </button>

              {/* Module Sub-items */}
              {isExpanded && (
                <div className="mt-1 ml-4 pl-2 border-l border-border-primary space-y-1 py-1">
                  {mod.lessons.map((lesson) => {
                    const isActive = activeItem?.type === "lesson" && activeItem?.id === lesson.id;
                    const isDone = completedLessons.has(lesson.id);

                    return (
                      <button
                        key={lesson.id}
                        onClick={() => onSelectItem({ type: "lesson", id: lesson.id, lesson, module: mod })}
                        className={`w-full flex items-center gap-2.5 py-1.5 px-3 rounded-md text-left transition-all cursor-pointer ${
                          isActive
                            ? "bg-card-secondary text-purple-600 dark:text-purple-300 font-semibold border-l-2 border-purple-500 pl-2.5"
                            : "text-text-secondary hover:text-text-primary hover:bg-card-secondary/50"
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                        ) : (
                          <PlayCircle className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? "text-purple-500" : "text-text-secondary/50"}`} />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs truncate font-medium">{lesson.title}</p>
                          <span className="text-[9px] text-text-secondary font-mono block">{lesson.duration}</span>
                        </div>
                      </button>
                    );
                  })}

                  {/* Projects Button */}
                  {mod.projects && mod.projects.length > 0 && (
                    <button
                      onClick={() => {
                        const lessonsDone = areModuleLessonsCompleted(mod, completedLessons);
                        if (lessonsDone) {
                          onSelectItem({ type: "projects", moduleId: mod.id, module: mod });
                        }
                      }}
                      className={`w-full flex items-center gap-2.5 py-2 px-3 rounded-md text-left transition-all mt-2 border border-dashed cursor-pointer ${
                        !areModuleLessonsCompleted(mod, completedLessons)
                          ? "opacity-50 cursor-not-allowed border-border-primary text-text-secondary/50"
                          : activeItem?.type === "projects" && activeItem?.moduleId === mod.id
                            ? "bg-card-secondary border-purple-500 text-purple-600 dark:text-purple-300 font-semibold"
                            : "border-border-primary text-text-secondary hover:text-purple-500 hover:bg-purple-500/5 hover:border-purple-500/20"
                      }`}
                    >
                      <Award className={`w-3.5 h-3.5 flex-shrink-0 ${
                        !areModuleLessonsCompleted(mod, completedLessons)
                          ? "text-text-secondary/50"
                          : activeItem?.type === "projects" && activeItem?.moduleId === mod.id
                            ? "text-purple-500"
                            : "text-purple-500/70"
                      }`} />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold">Mini Projects</p>
                        <span className="text-[9px] text-text-secondary font-mono block">
                          {!areModuleLessonsCompleted(mod, completedLessons) 
                            ? "Locked (complete lessons)"
                            : mod.projects.every(p => submittedProjects.has(p.id))
                              ? "Completed ✓"
                              : "Pending submission"
                          }
                        </span>
                      </div>
                      {!areModuleLessonsCompleted(mod, completedLessons) && (
                        <Lock className="w-3 h-3 text-text-secondary/50 ml-auto flex-shrink-0" />
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Global Actions */}
      <div className="p-4 border-t border-border-primary flex-shrink-0 space-y-2">
        <button
          onClick={() => navigate('/leaderboard')}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 text-amber-500 hover:bg-amber-500/20 transition-colors font-semibold text-sm cursor-pointer"
        >
          <Trophy className="w-4 h-4" />
          View Leaderboard
        </button>
      </div>
    </aside>
  );
}
