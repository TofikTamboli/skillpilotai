import React from "react";

export function ProgressBar({ percent }) {
  return (
    <div className="flex items-center gap-3 px-6 h-full w-full select-none">
      <span className="text-[11px] font-bold text-green-400 font-mono min-w-[36px] tracking-wider transition-all duration-300">
        {percent}%
      </span>
      <div className="flex-1 h-2.5 bg-gray-800 rounded-full overflow-hidden border border-gray-700/30">
        <div
          className="h-full bg-gradient-to-r from-green-400 to-teal-200 rounded-full transition-all duration-600 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="text-[10px] font-bold text-gray-500 font-mono tracking-[0.15em] whitespace-nowrap">
        PROGRESS
      </span>
    </div>
  );
}
