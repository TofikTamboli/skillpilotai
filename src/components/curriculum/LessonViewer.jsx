import React, { useState, useEffect, useRef } from "react";
import { CheckCircle2, PlayCircle, BookOpen, Link2, Target } from "lucide-react";
import { DocsSection } from "./DocsSection";
import { VideoSection } from "./VideoSection";

export function LessonViewer({ lesson, moduleData, isCompleted, onComplete }) {
  const [contentMode, setContentMode] = useState("doc"); // "doc" | "video"
  const [activeTocIdx, setActiveTocIdx] = useState(0);
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    setContentMode("doc");
    setActiveTocIdx(0);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [lesson]);

  if (!lesson) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-4 select-none">
        <BookOpen className="w-12 h-12 text-text-secondary/30 animate-bounce" />
        <h3 className="text-base font-bold text-text-primary font-sans">Select a lesson to begin</h3>
        <p className="text-xs text-text-secondary max-w-[280px]">
          Use the left sidebar to navigate through the curriculum. Completed lessons unlock the next module.
        </p>
      </div>
    );
  }

  const { title, duration, docContent, videoUrl, toc } = lesson;
  const objectives = lesson.objectives || docContent?.objectives || [];

  const handleTocClick = (idx) => {
    setActiveTocIdx(idx);
    if (contentMode === "doc") {
      const sectionElements = scrollContainerRef.current?.querySelectorAll("h3");
      if (sectionElements && sectionElements[idx - 1]) {
        sectionElements[idx - 1].scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (idx === 0) {
        scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  const tabs = [
    { id: "doc",   icon: <BookOpen className="w-3 h-3" />, label: "LESSON" },
    { id: "video", icon: <PlayCircle className="w-3 h-3" />, label: "VIDEO" },
  ];

  return (
    <div className="flex-1 flex overflow-hidden w-full h-full text-text-primary bg-bg-base">
      {/* Main scrollable content */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-6 py-8 md:px-10 md:py-10 space-y-8">

        {/* ── Header ─────────────────────────────────────────────────── */}
        <div className="flex flex-col gap-4 border-b border-border-primary pb-6">
          {/* Breadcrumb + Tab Toggle */}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-1.5 font-mono text-[9px] text-text-secondary tracking-wider">
              {moduleData?.module && (
                <>
                  <span className="uppercase">{moduleData.module}</span>
                  <span>/</span>
                </>
              )}
              <span className="text-purple-400 font-semibold uppercase">
                {title.toLowerCase().replace(/\s+/g, "-")}
              </span>
            </div>

            {/* Content mode tabs */}
            <div className="inline-flex bg-card-secondary border border-border-primary rounded-xl p-1 gap-1 flex-shrink-0">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setContentMode(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold font-mono tracking-wider cursor-pointer transition-all ${
                    contentMode === tab.id
                      ? "bg-purple-500 text-white shadow-md shadow-purple-500/10"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Lesson title + meta */}
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-text-primary font-sans tracking-tight leading-tight mb-4">
              {title}
            </h1>
            <div className="flex items-center gap-3 flex-wrap text-xs">
              <span className="flex items-center gap-1.5 font-bold text-text-secondary bg-card-secondary border border-border-primary px-3 py-1.5 rounded-lg font-mono">
                ⏱ {duration || "30 min"}
              </span>
              {(lesson.difficulty) && (
                <span className="flex items-center gap-1.5 font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-lg font-mono">
                  📚 {lesson.difficulty}
                </span>
              )}
              {(lesson.prerequisites) && (
                <span className="flex items-center gap-1.5 font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-3 py-1.5 rounded-lg font-mono">
                  🛠 {lesson.prerequisites}
                </span>
              )}
              {objectives.length > 0 && (
                <span className="text-[11px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-lg font-mono flex items-center gap-1.5">
                  <Target size={12} /> {objectives.length} objectives
                </span>
              )}
              {(docContent?.resources || []).filter(r => typeof r === "object" && r.url && r.url !== "#").length > 0 && (
                <span className="text-[11px] font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-3 py-1.5 rounded-lg font-mono flex items-center gap-1.5">
                  <Link2 size={12} /> {docContent.resources.filter(r => typeof r === "object" && r.url && r.url !== "#").length} resources
                </span>
              )}
              {isCompleted && (
                <span className="flex items-center gap-1.5 text-[11px] text-green-400 font-bold bg-green-500/10 border border-green-500/20 px-3 py-1.5 rounded-lg font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5" /> COMPLETED
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── Content body ────────────────────────────────────────────── */}
        <div className="min-h-[350px]">
          {contentMode === "doc" ? (
            <DocsSection docContent={docContent} />
          ) : (
            <VideoSection videoUrl={videoUrl} title={title} description={docContent?.intro} />
          )}
        </div>

        {/* ── Complete button ─────────────────────────────────────────── */}
        <div className="pt-8 border-t border-border-primary mt-12 flex justify-start">
          {isCompleted ? (
            <button
              onClick={() => onComplete(lesson.id)}
              className="flex items-center gap-2 px-6 py-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 font-bold font-sans text-xs cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Completed — Click to toggle
            </button>
          ) : (
            <button
              onClick={() => onComplete(lesson.id)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-700 text-white font-bold font-sans text-xs cursor-pointer rounded-xl hover:opacity-95 active:scale-95 transition-all shadow-lg shadow-purple-500/20"
            >
              <span>Mark as Complete</span>
              <span className="text-base">→</span>
            </button>
          )}
        </div>
      </div>

      {/* ── Right TOC panel ─────────────────────────────────────────────── */}
      {toc && toc.length > 0 && (
        <aside className="hidden lg:block w-[200px] border-l border-border-primary py-8 px-4 flex-shrink-0 select-none bg-card-primary/10">
          <p className="text-[10px] font-bold text-text-secondary font-mono tracking-[0.15em] uppercase mb-4 pl-3">
            ON THIS PAGE
          </p>
          <nav className="space-y-1">
            {toc.map((item, idx) => {
              const isActive = activeTocIdx === idx;
              return (
                <button
                  key={idx}
                  onClick={() => handleTocClick(idx)}
                  className={`w-full text-left py-1.5 px-3 rounded-md text-xs font-sans transition-all cursor-pointer ${
                    isActive
                      ? "text-purple-400 font-semibold border-l-2 border-purple-500 pl-2 bg-purple-500/5"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </nav>
        </aside>
      )}
    </div>
  );
}
