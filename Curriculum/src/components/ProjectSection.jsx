import React, { useState } from "react";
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

export function ProjectSection({ moduleName, projects, submittedProjects, onSubmitProject }) {
  const [inputs, setInputs] = useState(() => {
    // Initialize inputs with stored URLs if present
    const init = {};
    projects.forEach((proj) => {
      init[proj.id] = submittedProjects[proj.id]?.repoUrl || "";
    });
    return init;
  });

  const [expandedGuides, setExpandedGuides] = useState({});
  const [validations, setValidations] = useState({});
  const [loadingStates, setLoadingStates] = useState({});

  const toggleGuide = (id) => {
    setExpandedGuides((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleInputChange = (id, val) => {
    setInputs((prev) => ({ ...prev, [id]: val }));
    // Clear validation error if they start typing again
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

    // Trigger mock validation loader for 1.5 seconds to make it feel premium
    setLoadingStates((prev) => ({ ...prev, [projectId]: true }));
    
    setTimeout(() => {
      setLoadingStates((prev) => ({ ...prev, [projectId]: false }));
      onSubmitProject(projectId, url);
    }, 1500);
  };

  return (
    <div className="space-y-8 animate-fade-in py-2">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-800 pb-5 gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-50 flex items-center gap-2.5 font-sans tracking-wide uppercase">
            <Award className="w-5 h-5 text-purple-400" />
            {moduleName} Mini Projects
          </h2>
          <p className="text-xs text-gray-400 font-sans mt-1">
            Apply what you've learned. Submit your GitHub repositories to unlock the next module.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-purple-950/10 border border-purple-800/10 px-3 py-1.5 rounded-lg flex-shrink-0 text-purple-300 font-mono text-xs">
          <span>02 PROJECTS REQUIRED</span>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {projects.map((proj) => {
          const submission = submittedProjects[proj.id];
          const isSubmitted = submission?.completed;
          const isLoading = loadingStates[proj.id];
          const validationError = validations[proj.id];
          const isGuideOpen = expandedGuides[proj.id];

          return (
            <div 
              key={proj.id} 
              className={`p-6 rounded-2xl border transition-all duration-300 bg-gray-950 flex flex-col justify-between ${
                isSubmitted 
                  ? "border-green-500/20 shadow-lg shadow-green-500/5" 
                  : "border-gray-800 hover:border-gray-700/80"
              }`}
            >
              <div>
                {/* Meta Header */}
                <div className="flex items-center justify-between mb-4">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wider ${
                    proj.difficulty === "Easy" 
                      ? "bg-green-950/30 text-green-400" 
                      : "bg-orange-950/30 text-orange-400"
                  }`}>
                    {proj.difficulty} DIFFICULTY
                  </span>
                  
                  {isSubmitted && (
                    <span className="flex items-center gap-1 text-[10px] text-green-400 font-mono font-bold">
                      <CheckCircle className="w-3.5 h-3.5" /> SUBMITTED
                    </span>
                  )}
                </div>

                {/* Title & Description */}
                <h3 className="text-base font-bold text-gray-100 font-sans mb-2">
                  {proj.title}
                </h3>
                <p className="text-xs text-gray-400 leading-relaxed mb-4 font-sans">
                  {proj.description}
                </p>

                {/* Outcomes */}
                <div className="mb-4 text-xs font-sans">
                  <span className="font-bold text-gray-300 block mb-1">Learning Outcome:</span>
                  <p className="text-gray-400 leading-normal">{proj.outcome}</p>
                </div>

                {/* Guide Accordion */}
                <div className="border border-gray-800 rounded-xl overflow-hidden mb-6 bg-gray-900/10">
                  <button
                    onClick={() => toggleGuide(proj.id)}
                    className="w-full flex items-center justify-between p-3.5 hover:bg-gray-900/30 text-left transition-all"
                  >
                    <span className="text-xs font-semibold text-gray-300 flex items-center gap-2 font-mono">
                      <HelpCircle className="w-3.5 h-3.5 text-purple-400" />
                      Step-by-Step Guide
                    </span>
                    {isGuideOpen ? (
                      <ChevronUp className="w-3.5 h-3.5 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </button>
                  {isGuideOpen && (
                    <div className="p-3.5 border-t border-gray-800 text-[11px] text-gray-400 leading-relaxed font-mono whitespace-pre-line bg-gray-950/40">
                      {proj.guide}
                    </div>
                  )}
                </div>
              </div>

              {/* Submission Box */}
              <div className="space-y-3 mt-auto pt-4 border-t border-gray-900">
                <label className="text-[10px] font-bold text-gray-500 font-mono tracking-wider block uppercase">
                  Submit GitHub Repository
                </label>
                
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={inputs[proj.id]}
                      onChange={(e) => handleInputChange(proj.id, e.target.value)}
                      disabled={isSubmitted || isLoading}
                      placeholder="https://github.com/username/project"
                      className={`w-full bg-gray-900/40 border text-xs text-gray-200 placeholder-gray-600 rounded-xl px-4 py-2.5 outline-none font-mono focus:border-purple-500 transition-colors ${
                        validationError 
                          ? "border-red-500/50 focus:border-red-500" 
                          : isSubmitted
                            ? "border-green-500/20 text-gray-500 bg-green-950/5"
                            : "border-gray-800"
                      }`}
                    />
                    {isSubmitted && (
                      <a
                        href={inputs[proj.id]}
                        target="_blank"
                        rel="noreferrer"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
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
                        ? "bg-green-900/10 border border-green-500/20 text-green-400 cursor-not-allowed"
                        : isLoading
                          ? "bg-purple-900/20 border border-purple-500/20 text-purple-300 cursor-wait"
                          : "bg-gradient-to-r from-purple-500 to-primary-500 text-white hover:opacity-90 active:scale-95 shadow-md shadow-purple-500/10"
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
                  <p className="flex items-center gap-1.5 text-[10px] text-red-400 font-sans mt-1 leading-normal">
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
