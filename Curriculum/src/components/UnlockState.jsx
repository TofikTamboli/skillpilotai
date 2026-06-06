import React from "react";
import { Lock, ArrowRight, ShieldAlert } from "lucide-react";

export function UnlockState({ moduleName, prevModuleName }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center select-none bg-gray-900/40">
      <div className="max-w-md p-8 bg-gray-950/80 rounded-2xl border border-gray-800 shadow-2xl relative overflow-hidden group">
        {/* Glow Element */}
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-purple-500/10 rounded-full blur-[80px]" />
        
        {/* Icon */}
        <div className="w-16 h-16 rounded-2xl bg-purple-950/40 border border-purple-800/20 flex items-center justify-center mx-auto mb-6 text-purple-400 shadow-inner group-hover:scale-105 transition-transform duration-300">
          <Lock className="w-8 h-8 text-purple-400" />
        </div>

        {/* Header */}
        <h3 className="text-xl font-bold text-gray-100 tracking-wide font-sans mb-3 uppercase">
          Module Locked
        </h3>

        {/* Body */}
        <p className="text-sm text-gray-400 leading-relaxed font-sans mb-6">
          Access to <span className="text-gray-200 font-semibold">{moduleName}</span> is restricted. 
          You must complete all lessons and projects in the preceding modules first.
        </p>

        {/* Milestone Steps */}
        {prevModuleName && (
          <div className="p-4 bg-gray-900/50 border border-gray-800 rounded-xl flex items-center gap-3 text-left">
            <ShieldAlert className="w-5 h-5 text-purple-400 flex-shrink-0" />
            <div>
              <h5 className="text-[10px] font-bold text-purple-400 font-mono tracking-wider uppercase">
                Prerequisite
              </h5>
              <p className="text-xs text-gray-400 leading-normal font-sans">
                Finish all tasks in <span className="text-gray-300 font-medium">{prevModuleName}</span>.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-purple-400 ml-auto flex-shrink-0" />
          </div>
        )}
      </div>
    </div>
  );
}
