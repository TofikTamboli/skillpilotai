import React, { useState, useEffect, useRef } from "react";
import { CheckCircle2, PlayCircle, BookOpen } from "lucide-react";
import { DocsSection } from "./DocsSection";
import { VideoSection } from "./VideoSection";

export function LessonViewer({ lesson, isCompleted, onComplete }) {
  const [contentMode, setContentMode] = useState("doc"); // "doc" or "video"
  const [activeTocIdx, setActiveTocIdx] = useState(0);
  const scrollContainerRef = useRef(null);

  // Reset content mode and active TOC index when lesson changes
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
        <BookOpen className="w-12 h-12 text-gray-700 animate-bounce" />
        <h3 className="text-base font-bold text-gray-400 font-sans">
          Select a lesson to begin
        </h3>
        <p className="text-xs text-gray-600 max-w-[280px]">
          Use the left sidebar navigation to click on any unlocked lesson topic.
        </p>
      </div>
    );
  }

  const { title, duration, docContent, videoUrl, toc } = lesson;

  const handleTocClick = (idx) => {
    setActiveTocIdx(idx);
    // Find the section element if in doc mode
    if (contentMode === "doc") {
      const sectionElements = scrollContainerRef.current?.querySelectorAll("h3");
      if (sectionElements && sectionElements[idx - 1]) {
        sectionElements[idx - 1].scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (idx === 0) {
        // Scroll to top for Introduction
        scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  return (
    <div className="flex-1 flex overflow-hidden w-full h-full">
      {/* Center content scroll wrapper */}
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto px-6 py-8 md:px-12 md:py-10 space-y-8"
      >
        {/* Header Block */}
        <div className="flex flex-col gap-4 border-b border-gray-800 pb-6">
          <div className="flex items-center justify-between gap-4">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-1.5 font-mono text-[9px] text-gray-500 tracking-wider">
              <span>CURRICULUM</span>
              <span>/</span>
              <span className="text-purple-400 font-semibold uppercase">
                {title.toLowerCase().replace(/\s+/g, "-")}
              </span>
            </div>

            {/* Toggle Switch */}
            <div className="inline-flex bg-gray-900 border border-gray-800 rounded-xl p-1 gap-1 flex-shrink-0">
              <button
                onClick={() => setContentMode("doc")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold font-mono tracking-wider cursor-pointer transition-all ${
                  contentMode === "doc"
                    ? "bg-purple-500 text-white shadow-md shadow-purple-500/10"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <BookOpen className="w-3 h-3" />
                DOCS
              </button>
              <button
                onClick={() => setContentMode("video")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold font-mono tracking-wider cursor-pointer transition-all ${
                  contentMode === "video"
                    ? "bg-purple-500 text-white shadow-md shadow-purple-500/10"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <PlayCircle className="w-3 h-3" />
                VIDEO
              </button>
            </div>
          </div>

          {/* Lesson Title */}
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-50 font-sans tracking-wide leading-tight mb-2">
              {title}
            </h1>
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-bold text-gray-400 bg-gray-800/80 border border-gray-700/30 px-2 py-0.5 rounded-md font-mono">
                {duration} READ TIME
              </span>
              
              {isCompleted && (
                <span className="flex items-center gap-1 text-[10px] text-green-400 font-bold bg-green-950/20 border border-green-900/20 px-2 py-0.5 rounded-md font-mono">
                  <CheckCircle2 className="w-3 h-3" /> COMPLETED
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Content Viewer Body */}
        <div className="min-h-[350px]">
          {contentMode === "doc" ? (
            <DocsSection docContent={docContent} />
          ) : (
            <VideoSection videoUrl={videoUrl} title={title} description={docContent.intro} />
          )}
        </div>

        {/* Complete Lesson Action Footer */}
        <div className="pt-8 border-t border-gray-800/60 mt-12 flex justify-start">
          {isCompleted ? (
            <button
              onClick={() => onComplete(lesson.id)}
              className="flex items-center gap-2 px-6 py-3 bg-green-900/15 border border-green-500/20 rounded-xl text-green-400 font-bold font-sans text-xs cursor-pointer shadow-inner"
            >
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              Lesson Completed (Toggle State)
            </button>
          ) : (
            <button
              onClick={() => onComplete(lesson.id)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-primary-500 text-white font-bold font-sans text-xs cursor-pointer rounded-xl hover:opacity-95 active:scale-95 transition-all shadow-lg shadow-purple-500/10"
            >
              <span>Mark as Complete</span>
              <span className="text-sm font-semibold">→</span>
            </button>
          )}
        </div>
      </div>

      {/* Right Table of Contents panel */}
      {toc && toc.length > 0 && (
        <aside className="hidden lg:block w-[200px] border-l border-gray-800 py-8 px-4 flex-shrink-0 select-none bg-gray-950/20">
          <p className="text-[10px] font-bold text-gray-500 font-mono tracking-[0.15em] uppercase mb-4 pl-3">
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
                      ? "text-purple-400 font-semibold border-l-2 border-purple-500 pl-2 bg-purple-900/5"
                      : "text-gray-500 hover:text-gray-300"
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
