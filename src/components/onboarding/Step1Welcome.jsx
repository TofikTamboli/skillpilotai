import React from 'react';
import { motion } from 'motion/react';
import { Target, Compass, Sparkles, TrendingUp, BarChart2, FolderGit2 } from 'lucide-react';

export function Step1Welcome({ onNext }) {
  const features = [
    { 
      icon: Target, 
      title: 'Skill Mastery', 
      desc: 'From zero to professional-grade skills.',
      gradient: 'from-blue-500/10 to-indigo-500/10',
      iconColor: 'text-blue-500 dark:text-blue-400',
      glow: 'hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]'
    },
    { 
      icon: Compass, 
      title: 'AI Roadmaps', 
      desc: 'Custom curriculum designed by AI for your goals.',
      gradient: 'from-purple-500/10 to-pink-500/10',
      iconColor: 'text-purple-500 dark:text-purple-400',
      glow: 'hover:shadow-[0_0_30px_rgba(139,92,246,0.15)]'
    },
    { 
      icon: Sparkles, 
      title: 'Adaptive Learning', 
      desc: 'Curated learning materials that update in real-time.',
      gradient: 'from-cyan-500/10 to-blue-500/10',
      iconColor: 'text-cyan-500 dark:text-cyan-400',
      glow: 'hover:shadow-[0_0_30px_rgba(6,182,212,0.15)]'
    },
    { 
      icon: TrendingUp, 
      title: 'Career Growth', 
      desc: 'Unlock milestones, level up, and build your resume.',
      gradient: 'from-indigo-500/10 to-purple-500/10',
      iconColor: 'text-indigo-500 dark:text-indigo-400',
      glow: 'hover:shadow-[0_0_30px_rgba(99,102,241,0.15)]'
    },
    { 
      icon: BarChart2, 
      title: 'Real-Time Progress', 
      desc: 'Interactive charts tracking your study velocity.',
      gradient: 'from-emerald-500/10 to-teal-500/10',
      iconColor: 'text-emerald-500 dark:text-emerald-400',
      glow: 'hover:shadow-[0_0_30px_rgba(16,185,129,0.15)]'
    },
    { 
      icon: FolderGit2, 
      title: 'Smart Projects', 
      desc: 'Build production-ready code with GitHub verification.',
      gradient: 'from-purple-500/10 to-indigo-500/10',
      iconColor: 'text-purple-500 dark:text-purple-400',
      glow: 'hover:shadow-[0_0_30px_rgba(139,92,246,0.15)]'
    },
  ];

  return (
    <div className="flex flex-col items-center justify-center flex-1 text-center py-8 w-full max-w-full overflow-hidden">
      {/* Dynamic Keyframes Styling for Borders */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes border-glow {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animated-card-border {
          background: linear-gradient(270deg, rgba(59,130,246,0.2), rgba(139,92,246,0.2), rgba(6,182,212,0.2), rgba(16,185,129,0.2));
          background-size: 400% 400%;
          animation: border-glow 10s ease infinite;
        }
        .animated-card-border:hover {
          background: linear-gradient(270deg, #3b82f6, #8b5cf6, #06b6d4, #10b881);
          background-size: 400% 400%;
          animation: border-glow 4s ease infinite;
        }
      `}} />

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="mb-8 p-4 bg-accent-primary/10 rounded-2xl border border-accent-primary/20"
      >
        <Sparkles className="w-12 h-12 text-accent-primary" />
      </motion.div>

      <h1 className="text-4xl sm:text-5xl font-bold mb-4 tracking-tight">
        Welcome to <span className="text-accent-primary bg-gradient-to-r from-purple-500 to-indigo-400 bg-clip-text text-transparent">SkillPilot-AI</span>
      </h1>
      
      <p className="text-xl text-text-secondary mb-12 max-w-md">
        Your personalized AI learning companion.
      </p>

      {/* Horizontal Carousel Section */}
      <div className="w-full max-w-6xl mx-auto overflow-x-auto scrollbar-none snap-x snap-mandatory pb-8 mb-12">
        <div className="flex gap-6 px-4 md:px-6">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + idx * 0.1, type: 'spring', stiffness: 100 }}
                whileHover={{ y: -8, scale: 1.02 }}
                className={`animated-card-border p-[1.5px] rounded-2xl min-w-[280px] sm:min-w-[320px] flex-shrink-0 snap-center transition-all duration-300 ${feature.glow}`}
              >
                <div className="bg-card-primary/95 backdrop-blur-md rounded-2xl p-6 h-full flex flex-col justify-between text-left">
                  <div>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 bg-gradient-to-br ${feature.gradient} ${feature.iconColor}`}>
                      <Icon size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-text-primary mb-2 tracking-tight">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-text-secondary leading-relaxed font-normal">
                      {feature.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <button
        onClick={onNext}
        className="px-8 py-4 bg-accent-primary hover:bg-accent-hover text-white font-semibold rounded-xl text-lg shadow-[0_0_30px_rgba(131,87,218,0.3)] transition-all hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-accent-primary/50 focus:ring-offset-2 focus:ring-offset-bg-base cursor-pointer"
      >
        Start Your Journey
      </button>
    </div>
  );
}
