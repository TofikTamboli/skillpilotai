import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Brain, Cpu, Globe, Rocket } from "lucide-react";

export function CurriculumLoader() {
  const steps = [
    { text: "Analyzing your onboarding profiles and goals...", icon: Brain },
    { text: "Synthesizing learning path topics with Gemini AI...", icon: Cpu },
    { text: "Crawling latest developer references and tutorials via Tavily...", icon: Globe },
    { text: "Building dynamic hands-on coding milestones...", icon: Sparkles },
    { text: "Polishing your personalized learning workspace...", icon: Rocket },
  ];

  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) return prev + 1;
        return prev;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const ActiveIcon = steps[currentStep].icon;

  return (
    <div className="min-h-screen w-screen bg-[#0c1015] flex flex-col items-center justify-center text-white p-6 relative overflow-hidden select-none">
      {/* Background soft glowing circles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Center animated spinner container */}
      <div className="relative mb-10">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
          className="w-24 h-24 rounded-full border-2 border-dashed border-purple-500/30 flex items-center justify-center"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/20 text-white"
            >
              <ActiveIcon size={24} className="animate-pulse" />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Progress Text with slides */}
      <div className="max-w-md text-center">
        <h3 className="text-lg font-bold bg-gradient-to-r from-purple-400 via-indigo-200 to-blue-400 bg-clip-text text-transparent mb-2">
          Generating AI Curriculum
        </h3>
        
        <div className="h-12 flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentStep}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="text-xs font-mono text-gray-400 tracking-wider uppercase leading-relaxed px-4"
            >
              {steps[currentStep].text}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom status bar */}
      <div className="w-64 h-1 bg-gray-800 rounded-full overflow-hidden mt-8 border border-gray-700/40">
        <motion.div
          initial={{ width: "0%" }}
          animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          transition={{ duration: 20, ease: "linear" }}
          className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
        />
      </div>
    </div>
  );
}
