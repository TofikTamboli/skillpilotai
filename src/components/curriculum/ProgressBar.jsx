import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Award, Zap } from "lucide-react";

export function ProgressBar({ percent }) {
  // Smooth percentage counter using requestAnimationFrame
  const [displayPercent, setDisplayPercent] = useState(0);

  useEffect(() => {
    let start = displayPercent;
    const end = percent;
    if (start === end) return;
    
    const duration = 700; // ms
    const startTime = performance.now();
    let animationFrameId;

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Easing function: easeOutQuad
      const ease = progress * (2 - progress);
      const current = Math.round(start + (end - start) * ease);
      setDisplayPercent(current);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };
    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [percent]);

  const milestones = [25, 50, 75];

  return (
    <div className="flex items-center gap-4 px-6 h-full w-full select-none text-text-primary">
      {/* Dynamic Keyframes Styling for Progress Shimmer */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes shimmer-slide {
          0% { transform: translateX(-100%) skewX(-20deg); }
          100% { transform: translateX(200%) skewX(-20deg); }
        }
        @keyframes pulse-glow {
          0%, 100% { filter: drop-shadow(0 0 4px rgba(16,185,129,0.3)); }
          50% { filter: drop-shadow(0 0 12px rgba(16,185,129,0.5)); }
        }
        @keyframes gold-glow {
          0%, 100% { filter: drop-shadow(0 0 8px rgba(234,179,8,0.4)); }
          50% { filter: drop-shadow(0 0 18px rgba(234,179,8,0.7)); }
        }
        .animate-shimmer {
          animation: shimmer-slide 3.5s infinite ease-in-out;
        }
        .progress-glow-active {
          animation: pulse-glow 3s infinite ease-in-out;
        }
        .progress-glow-complete {
          animation: gold-glow 2.5s infinite ease-in-out;
        }
      `}} />

      {/* Title */}
      <span className="hidden sm:inline text-[10px] font-bold text-text-secondary font-mono tracking-[0.2em] whitespace-nowrap uppercase">
        Roadmap
      </span>

      {/* Main Track Container */}
      <div className="flex-grow relative h-6 bg-card-secondary/40 border border-border-primary/80 rounded-full px-[3.5px] flex items-center shadow-inner hover:border-accent-primary/40 transition-all duration-300">
        
        {/* Background Depth */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-b from-black/5 to-transparent dark:from-white/[0.02] dark:to-transparent pointer-events-none" />
        
        {/* Progress Fill Bar */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ type: "spring", stiffness: 70, damping: 15 }}
          className={`relative h-[18px] rounded-full overflow-hidden bg-gradient-to-r from-emerald-500 via-teal-500 via-cyan-500 to-blue-500 ${
            percent === 100 ? 'progress-glow-complete' : 'progress-glow-active'
          }`}
        >
          {/* Subtle Diagonal Shimmer Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent w-[50%] animate-shimmer pointer-events-none" />
          
          {/* Glow edge tip */}
          {percent > 0 && percent < 100 && (
            <div className="absolute right-0 top-0 bottom-0 w-[4px] bg-white shadow-[0_0_10px_#fff]" />
          )}
        </motion.div>

        {/* Milestone Indicators */}
        {milestones.map((m) => {
          const isPassed = percent >= m;
          return (
            <div
              key={m}
              className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full border transition-all duration-500 z-10 ${
                isPassed
                  ? 'bg-emerald-400 border-emerald-500 shadow-[0_0_8px_#10b881]'
                  : 'bg-card-primary border-border-primary'
              }`}
              style={{ left: `${m}%` }}
              title={`Milestone ${m}%`}
            />
          );
        })}
      </div>

      {/* Animated Percentage Text */}
      <div className="flex items-center gap-1.5 min-w-[50px] justify-end">
        {percent === 100 ? (
          <motion.div 
            animate={{ scale: [1, 1.2, 1] }} 
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-yellow-500 dark:text-yellow-400"
          >
            <Award size={18} />
          </motion.div>
        ) : (
          <Zap size={14} className="text-accent-primary animate-pulse" />
        )}
        <span className={`text-sm font-black font-mono tracking-tighter ${
          percent === 100 ? 'text-yellow-500 dark:text-yellow-400' : 'text-text-primary'
        }`}>
          {displayPercent}%
        </span>
      </div>
    </div>
  );
}
