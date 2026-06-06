import React, { useState, useRef, useCallback } from "react";
import { Youtube, Info, RefreshCw, AlertCircle, Play, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export function VideoSection({ videoUrl, title, description }) {
  const [status, setStatus]   = useState("loading"); // "loading" | "ready" | "error"
  const [key, setKey]         = useState(0);         // bump to force iframe remount
  const iframeRef             = useRef(null);

  const handleLoad  = () => setStatus("ready");
  const handleError = () => setStatus("error");

  const reload = useCallback(() => {
    setStatus("loading");
    setKey(k => k + 1);   // remount iframe
  }, []);

  // Extract YouTube video ID for thumbnail fallback
  const ytId = videoUrl?.match(/embed\/([^?&]+)/)?.[1] ?? null;
  const thumbnail = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : null;
  const ytWatch   = ytId ? `https://www.youtube.com/watch?v=${ytId}` : null;

  return (
    <div className="space-y-6 w-full text-text-primary">

      {/* ── Video frame ──────────────────────────────────────────────────── */}
      <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-border-primary shadow-2xl shadow-black/40">

        {videoUrl ? (
          <>
            {/* Loading shimmer */}
            <AnimatePresence>
              {status === "loading" && (
                <motion.div
                  key="shimmer"
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#0a0a12]"
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                    className="w-10 h-10 border-2 border-purple-500/30 border-t-purple-500 rounded-full mb-4"
                  />
                  <p className="text-xs text-text-secondary font-mono">Loading video…</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error overlay */}
            <AnimatePresence>
              {status === "error" && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[#0a0a12] p-6 text-center"
                >
                  {/* Thumbnail fallback */}
                  {thumbnail && (
                    <div
                      className="absolute inset-0 bg-cover bg-center opacity-10"
                      style={{ backgroundImage: `url(${thumbnail})` }}
                    />
                  )}
                  <div className="relative z-10 flex flex-col items-center gap-4">
                    <div className="p-3 bg-red-500/15 rounded-full border border-red-500/25">
                      <AlertCircle className="w-8 h-8 text-red-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-text-primary mb-1">Video failed to load</h4>
                      <p className="text-xs text-text-secondary max-w-[260px]">
                        This can happen due to regional restrictions or network issues.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {/* Reload button */}
                      <button
                        onClick={reload}
                        className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 active:scale-95 text-white text-sm font-semibold rounded-xl shadow-lg shadow-purple-500/25 transition-all cursor-pointer border-none"
                      >
                        <motion.div
                          key={key}
                          animate={status === "loading" ? { rotate: 360 } : {}}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        >
                          <RefreshCw size={15} />
                        </motion.div>
                        Reload Video
                      </button>

                      {/* Open on YouTube */}
                      {ytWatch && (
                        <a
                          href={ytWatch}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-5 py-2.5 bg-red-600/90 hover:bg-red-600 active:scale-95 text-white text-sm font-semibold rounded-xl shadow-lg shadow-red-500/20 transition-all cursor-pointer border-none no-underline"
                        >
                          <Youtube size={15} />
                          Open on YouTube
                          <ExternalLink size={11} className="opacity-70" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* The actual iframe */}
            <iframe
              key={key}
              ref={iframeRef}
              width="100%"
              height="100%"
              src={`${videoUrl}${videoUrl.includes("?") ? "&" : "?"}rel=0&modestbranding=1`}
              title={title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              onLoad={handleLoad}
              onError={handleError}
              className="absolute inset-0 w-full h-full"
            />
          </>
        ) : (
          /* No video URL at all */
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 gap-4 bg-[#0a0a12]">
            <div className="p-4 bg-card-secondary rounded-2xl border border-border-primary">
              <Youtube className="w-10 h-10 text-text-secondary/40" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-text-primary mb-1">No Video Available</h4>
              <p className="text-xs text-text-secondary max-w-[260px]">
                Switch to the <strong>Lesson</strong> tab to read the documentation instead.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── Reload bar (always visible when video exists) ─────────────────── */}
      {videoUrl && status !== "loading" && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between px-4 py-2.5 rounded-xl border border-border-primary bg-card-secondary/20"
        >
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${status === "ready" ? "bg-green-500" : "bg-red-500"}`} />
            <span className="text-[11px] font-mono text-text-secondary">
              {status === "ready" ? "Video loaded successfully" : "Video failed to load"}
            </span>
          </div>
          <button
            onClick={reload}
            className="flex items-center gap-1.5 text-[11px] font-mono text-text-secondary hover:text-purple-400 transition-colors cursor-pointer bg-transparent border-none px-2 py-1 rounded-lg hover:bg-purple-500/10"
          >
            <RefreshCw size={11} />
            Reload
          </button>
        </motion.div>
      )}

      {/* ── Description callout ───────────────────────────────────────────── */}
      {description && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex gap-3 p-4 bg-purple-500/5 border border-purple-500/15 rounded-xl"
        >
          <Info className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-[10px] font-bold text-purple-400 font-mono tracking-widest uppercase mb-1.5">
              About This Lesson
            </p>
            <p className="text-sm leading-relaxed text-text-secondary font-sans">{description}</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
