import React, { useState } from 'react';
import { Check, Target, Award, Rocket, BarChart2 } from 'lucide-react';
import { motion } from 'motion/react';

export function Step3SkillAssessment({ data, updateData }) {
  const skillName = data.skill || 'selected domain';

  const experienceOptions = [
    { value: 'Beginner', label: 'Beginner', desc: 'Completely new or know basic concepts', icon: Target },
    { value: 'Intermediate', label: 'Intermediate', desc: 'Familiar and have built small things', icon: Award },
    { value: 'Advanced', label: 'Advanced', desc: 'Comfortable building complex apps', icon: Rocket },
  ];

  const projectOptions = [
    { value: 'none', label: 'No Projects Yet', desc: 'Looking to build my first project' },
    { value: 'basic', label: 'Basic Prototypes', desc: 'Built simple exercises or clones' },
    { value: 'production', label: 'Production Ready', desc: 'Built fully functional deployed apps' },
  ];

  const handleLevelSelect = (val) => {
    updateData({ 
      currentLevel: val 
    });
  };

  const handleProjectSelect = (val) => {
    updateData({ 
      projectExperience: val 
    });
  };

  const handleConfidenceChange = (val) => {
    updateData({
      confidenceScore: val
    });
  };

  const currentConf = data.confidenceScore || 3;

  return (
    <div className="flex flex-col flex-1 pb-12 text-text-primary">
      <h2 className="text-3xl font-bold mb-2">Assess your {skillName} level</h2>
      <p className="text-text-secondary mb-8">We calibrating your learning curve based on your background.</p>

      <div className="space-y-8">
        {/* Question 1: Experience Level */}
        <div>
          <h3 className="text-base font-bold text-text-primary mb-4 uppercase tracking-wider font-mono">
            1. Experience Level
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {experienceOptions.map((opt) => {
              const Icon = opt.icon;
              const isSelected = data.currentLevel === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => handleLevelSelect(opt.value)}
                  className={`group p-5 rounded-2xl border flex flex-col justify-between items-start text-left transition-all duration-300 min-h-[140px] cursor-pointer ${
                    isSelected
                      ? 'border-accent-primary bg-accent-primary/5 shadow-[0_0_15px_rgba(131,87,218,0.15)]'
                      : 'border-border-primary bg-card-primary hover:border-text-secondary/50 hover:bg-card-secondary/30'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-4">
                    <div className={`p-2.5 rounded-xl transition-colors ${
                      isSelected ? 'bg-accent-primary text-white' : 'bg-card-secondary text-text-secondary group-hover:text-text-primary'
                    }`}>
                      <Icon size={20} />
                    </div>
                    {isSelected && <Check className="text-accent-primary w-5 h-5" />}
                  </div>
                  <div>
                    <h4 className={`text-sm font-bold mb-1 ${isSelected ? 'text-accent-primary' : 'text-text-primary'}`}>
                      {opt.label}
                    </h4>
                    <p className="text-xs text-text-secondary leading-normal font-sans">
                      {opt.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Question 2: Project Experience */}
        {data.currentLevel && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="pt-4 border-t border-border-primary"
          >
            <h3 className="text-base font-bold text-text-primary mb-4 uppercase tracking-wider font-mono">
              2. Practical Project Experience
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {projectOptions.map((opt) => {
                const isSelected = data.projectExperience === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => handleProjectSelect(opt.value)}
                    className={`p-4 rounded-xl border flex flex-col justify-center items-start text-left transition-all duration-300 cursor-pointer ${
                      isSelected
                        ? 'border-accent-primary bg-accent-primary/5 ring-1 ring-accent-primary/20'
                        : 'border-border-primary bg-card-primary hover:border-text-secondary/50'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className="text-sm font-bold text-text-primary">{opt.label}</span>
                      {isSelected && <Check className="text-accent-primary w-4 h-4" />}
                    </div>
                    <p className="text-xs text-text-secondary leading-normal">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Question 3: Confidence Score Slider */}
        {data.currentLevel && data.projectExperience && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="pt-6 border-t border-border-primary"
          >
            <div className="flex items-center gap-3 mb-4">
              <BarChart2 className="w-5 h-5 text-accent-primary" />
              <h3 className="text-base font-bold text-text-primary uppercase tracking-wider font-mono">
                3. Confidence Level
              </h3>
            </div>
            <div className="p-6 bg-card-primary border border-border-primary rounded-2xl flex flex-col gap-6">
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary">How confident are you with this domain's concepts?</span>
                <span className="text-2xl font-black text-accent-primary font-mono bg-accent-primary/10 px-3 py-1 rounded-xl">
                  {currentConf} / 5
                </span>
              </div>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={currentConf}
                  onChange={(e) => handleConfidenceChange(parseInt(e.target.value))}
                  className="w-full h-2 bg-card-secondary rounded-lg appearance-none cursor-pointer accent-accent-primary"
                />
              </div>
              <div className="flex justify-between text-[10px] font-bold text-text-secondary uppercase tracking-wider font-mono">
                <span>1 - Needs full overview</span>
                <span>3 - Comfortable</span>
                <span>5 - Complete confidence</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
