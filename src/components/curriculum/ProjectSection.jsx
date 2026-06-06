import React, { useState, useEffect } from "react";
import { 
  Github, 
  CheckCircle, 
  AlertCircle, 
  ExternalLink, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  Loader2,
  Award
} from "lucide-react";

export function ProjectSection({ user, moduleName, projects, submittedProjects, onSubmitProject }) {
  const [inputs, setInputs] = useState({});

  useEffect(() => {
    if (user && projects) {
      const init = {};
      projects.forEach((proj) => {
        const savedUrl = localStorage.getItem(`project_url_${user.uid}_${proj.id}`) || "";
        init[proj.id] = savedUrl;
      });
      setInputs(init);
    }
  }, [user, projects]);

  const [expandedGuides, setExpandedGuides] = useState({});
  const [validations, setValidations] = useState({});
  const [loadingStates, setLoadingStates] = useState({});

  const toggleGuide = (id) => {
    setExpandedGuides((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleInputChange = (id, val) => {
    setInputs((prev) => ({ ...prev, [id]: val }));
    if (validations[id]) {
      setValidations((prev) => ({ ...prev, [id]: null }));
    }
  };

  const validateAndSubmit = (projectId) => {
    const url = inputs[projectId]?.trim() || "";
    
    // Simple GitHub URL validation regex
    const githubRegex = /^(https?:\/\/)?(www\.)?github\.com\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+\/?$/;
    
    if (!url) {
      setValidations((prev) => ({ ...prev, [projectId]: "Repository URL cannot be empty." }));
      return;
    }
    
    if (!githubRegex.test(url)) {
      setValidations((prev) => ({ 
        ...prev, 
        [projectId]: "Please enter a valid GitHub repository URL (e.g., https://github.com/username/project)." 
      }));
      return;
    }

    setLoadingStates((prev) => ({ ...prev, [projectId]: true }));
    
    setTimeout(() => {
      setLoadingStates((prev) => ({ ...prev, [projectId]: false }));
      onSubmitProject(projectId, url);
    }, 1500);
  };

  return (
    <div className="space-y-8 animate-fade-in py-2 text-text-primary">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-border-primary pb-5 gap-4">
        <div>
          <h2 className="text-xl font-bold text-text-primary flex items-center gap-2.5 font-sans tracking-wide uppercase">
            <Award className="w-5 h-5 text-purple-500" />
            {moduleName} Mini Projects
          </h2>
          <p className="text-xs text-text-secondary font-sans mt-1">
            Apply what you've learned. Submit your GitHub repositories to unlock the next module.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 px-3 py-1.5 rounded-lg flex-shrink-0 text-purple-600 dark:text-purple-300 font-mono text-xs">
          <span>02 PROJECTS REQUIRED</span>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {projects.map((proj) => {
          const isSubmitted = submittedProjects.has(proj.id);
          const isLoading = loadingStates[proj.id];
          const validationError = validations[proj.id];
          const isGuideOpen = expandedGuides[proj.id];

          return (
            <div 
              key={proj.id} 
              className={`p-6 rounded-2xl border transition-all duration-300 bg-card-primary flex flex-col justify-between ${
                isSubmitted 
                  ? "border-green-500/30 shadow-lg shadow-green-500/5" 
                  : "border-border-primary hover:border-text-secondary/50"
              }`}
            >
              <div>
                {/* Meta Header */}
                <div className="flex items-center justify-between mb-4">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wider ${
                    proj.difficulty === "Easy" 
                      ? "bg-green-500/10 text-green-600 dark:text-green-400" 
                      : "bg-orange-500/10 text-orange-600 dark:text-orange-400"
                  }`}>
                    {proj.difficulty} DIFFICULTY
                  </span>
                  
                  {isSubmitted && (
                    <span className="flex items-center gap-1 text-[10px] text-green-500 dark:text-green-400 font-mono font-bold">
                      <CheckCircle className="w-3.5 h-3.5" /> SUBMITTED
                    </span>
                  )}
                </div>

                {/* Title & Description */}
                <h3 className="text-base font-bold text-text-primary font-sans mb-2">
                  {proj.title}
                </h3>
                <p className="text-xs text-text-secondary leading-relaxed mb-4 font-sans font-normal">
                  {proj.description}
                </p>

                {/* Outcomes */}
                <div className="mb-4 text-xs font-sans">
                  <span className="font-bold text-text-primary block mb-1">Learning Outcome:</span>
                  <p className="text-text-secondary leading-normal">{proj.outcome}</p>
                </div>

                {/* Guide Accordion */}
                <div className="border border-border-primary rounded-xl overflow-hidden mb-6 bg-card-secondary">
                  <button
                    onClick={() => toggleGuide(proj.id)}
                    className="w-full flex items-center justify-between p-3.5 hover:bg-card-primary/30 text-left transition-all cursor-pointer"
                  >
                    <span className="text-xs font-semibold text-text-primary flex items-center gap-2 font-mono">
                      <HelpCircle className="w-3.5 h-3.5 text-purple-500" />
                      Step-by-Step Guide
                    </span>
                    {isGuideOpen ? (
                      <ChevronUp className="w-3.5 h-3.5 text-text-secondary" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-text-secondary" />
                    )}
                  </button>
                  {isGuideOpen && (
                    <div className="p-3.5 border-t border-border-primary text-[11px] text-text-secondary leading-relaxed font-mono whitespace-pre-line bg-card-primary/50">
                      {proj.guide}
                    </div>
                  )}
                </div>
              </div>

              {/* Submission Box */}
              <div className="space-y-3 mt-auto pt-4 border-t border-border-primary">
                <label className="text-[10px] font-bold text-text-secondary font-mono tracking-wider block uppercase">
                  Submit GitHub Repository
                </label>
                
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={inputs[proj.id] || ""}
                      onChange={(e) => handleInputChange(proj.id, e.target.value)}
                      disabled={isSubmitted || isLoading}
                      placeholder="https://github.com/username/project"
                      className={`w-full bg-card-secondary border text-xs text-text-primary placeholder-text-secondary/60 rounded-xl px-4 py-2.5 outline-none font-mono focus:border-purple-500 transition-colors ${
                        validationError 
                          ? "border-red-500/50 focus:border-red-500" 
                          : isSubmitted
                            ? "border-green-500/20 text-text-secondary opacity-70"
                            : "border-border-primary"
                      }`}
                    />
                    {isSubmitted && inputs[proj.id] && (
                      <a
                        href={inputs[proj.id]}
                        target="_blank"
                        rel="noreferrer"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary"
                        title="View Repo"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <button
                    onClick={() => validateAndSubmit(proj.id)}
                    disabled={isSubmitted || isLoading}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold font-sans cursor-pointer transition-all ${
                      isSubmitted
                        ? "bg-green-500/10 border border-green-500/20 text-green-500 cursor-not-allowed"
                        : isLoading
                          ? "bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-300 cursor-wait"
                          : "bg-gradient-to-r from-purple-500 to-purple-700 text-white hover:opacity-90 active:scale-95 shadow-md shadow-purple-500/10"
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Verifying
                      </>
                    ) : isSubmitted ? (
                      "Success"
                    ) : (
                      <>
                        <Github className="w-3.5 h-3.5" />
                        Submit
                      </>
                    )}
                  </button>
                </div>

                {/* Validation Error */}
                {validationError && (
                  <p className="flex items-center gap-1.5 text-[10px] text-red-500 font-sans mt-1 leading-normal">
                    <AlertCircle className="w-3 h-3 flex-shrink-0" />
                    {validationError}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
