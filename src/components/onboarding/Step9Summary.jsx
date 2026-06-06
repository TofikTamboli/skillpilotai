import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Terminal, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function Step9Summary({ data, onSubmit }) {
  const { user } = useAuth();
  const [generating, setGenerating] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState(null);

  const proceedWithFallback = () => {
    // Navigate to curriculum using static data — no AI needed
    onSubmit(data);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);

    try {
      // Build API headers from saved settings
      const apiHeaders = { "Content-Type": "application/json" };
      if (user) {
        try {
          const saved = localStorage.getItem(`api_settings_${user.uid}`);
          if (saved) {
            const settings = JSON.parse(saved);
            if (settings.aiProvider) apiHeaders["x-ai-provider"] = settings.aiProvider;
            if (settings.geminiApiKey?.trim()) apiHeaders["x-gemini-key"] = settings.geminiApiKey.trim();
            if (settings.mistralApiKey?.trim()) apiHeaders["x-mistral-key"] = settings.mistralApiKey.trim();
            if (settings.tavilyApiKey?.trim()) apiHeaders["x-tavily-key"] = settings.tavilyApiKey.trim();
          }
        } catch (_) {}
      }

      console.log("[FRONTEND] Requesting AI curriculum for:", data.skill);

      // Add a 30s timeout so we never hang forever
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000);

      let response;
      try {
        response = await fetch("/api/generate-curriculum", {
          method: "POST",
          headers: apiHeaders,
          body: JSON.stringify(data),
          signal: controller.signal,
        });
      } catch (fetchErr) {
        clearTimeout(timeout);
        // Network error (server down, no connection, timeout)
        console.warn("[FRONTEND] Server unreachable — proceeding with default curriculum:", fetchErr.message);
        setGenerating(false);
        setComplete(true);
        setTimeout(proceedWithFallback, 1500);
        return;
      }
      clearTimeout(timeout);

      if (!response.ok) {
        let errMsg = `Server error (${response.status})`;
        try {
          const errData = await response.json();
          if (errData?.error) errMsg = errData.error;
        } catch (_) {}
        throw new Error(errMsg);
      }

      const curriculumData = await response.json();

      if (!curriculumData || !Array.isArray(curriculumData.modules) || curriculumData.modules.length === 0) {
        throw new Error("Invalid curriculum received from server.");
      }

      // Save to localStorage for CurriculumDashboard
      if (user) {
        localStorage.setItem(`generated_curriculum_${user.uid}`, JSON.stringify(curriculumData));
        console.log("[FRONTEND] ✅ AI curriculum saved for uid:", user.uid);
      }

      setGenerating(false);
      setComplete(true);
      setTimeout(proceedWithFallback, 1500);

    } catch (err) {
      console.error("[FRONTEND] ❌ Generation error:", err.message);
      setError(err.message || "Something went wrong.");
      setGenerating(false);
    }
  };

  // ── Success state ────────────────────────────────────────────────────────
  if (complete) {
    return (
      <div className="flex flex-col flex-1 items-center justify-center text-center py-12 text-text-primary">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', damping: 15 }}
          className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-6"
        >
          <CheckCircle2 size={40} />
        </motion.div>
        <h2 className="text-3xl font-bold mb-4">Curriculum Ready!</h2>
        <p className="text-text-secondary mb-4 max-w-md">
          Your personalized AI learning roadmap has been generated. Opening your curriculum now…
        </p>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center gap-2 text-sm text-purple-400 font-mono"
        >
          <motion.span
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            ●
          </motion.span>
          Redirecting to your dashboard…
        </motion.div>
      </div>
    );
  }

  // ── Main summary view ────────────────────────────────────────────────────
  return (
    <div className="flex flex-col flex-1 text-text-primary">
      <div className="flex items-center gap-3 mb-2">
        <Sparkles className="text-purple-400 w-6 h-6" />
        <h2 className="text-3xl font-bold">AI Profile Summary</h2>
      </div>
      <p className="text-text-secondary mb-8">Review your learning parameters before we build the roadmap.</p>

      <div className="bg-card-primary border border-border-primary rounded-2xl overflow-hidden mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border-primary">

          <div className="p-6 space-y-6">
            <div>
              <p className="text-xs text-text-secondary uppercase tracking-wider mb-1">Target Skill</p>
              <p className="font-semibold text-lg">{data.skill}</p>
            </div>
            <div>
              <p className="text-xs text-text-secondary uppercase tracking-wider mb-1">Current Level</p>
              <p className="font-medium">{data.currentLevel || 'Not assessed'}</p>
            </div>
            <div>
              <p className="text-xs text-text-secondary uppercase tracking-wider mb-1">Primary Goal</p>
              <p className="font-medium">{data.goal}</p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="flex gap-4">
              <div>
                <p className="text-xs text-text-secondary uppercase tracking-wider mb-1">Timeline</p>
                <p className="font-medium">{data.completionTime}</p>
              </div>
              <div>
                <p className="text-xs text-text-secondary uppercase tracking-wider mb-1">Daily Pace</p>
                <p className="font-medium">{data.dailyStudyTime}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-text-secondary uppercase tracking-wider mb-1">Learning Style</p>
              <p className="font-medium">{data.learningStyle}</p>
            </div>
            <div>
              <p className="text-xs text-text-secondary uppercase tracking-wider mb-1">Materials</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {(data.contentPreference || []).map(p => (
                  <span key={p} className="px-2 py-1 bg-card-secondary text-xs rounded-md text-text-secondary border border-border-primary">
                    {p}
                  </span>
                ))}
                {(!data.contentPreference || data.contentPreference.length === 0) && (
                  <span className="text-sm text-text-secondary">Any</span>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Error banner */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex flex-col gap-3 p-4 bg-red-500/5 border border-red-500/20 rounded-xl text-red-400 text-sm"
        >
          <div className="flex items-start gap-3">
            <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold mb-0.5">Generation Failed</p>
              <p className="text-xs opacity-80">{error}</p>
            </div>
          </div>
          <div className="flex gap-2 pl-7">
            <button
              onClick={proceedWithFallback}
              className="text-xs px-4 py-2 bg-card-secondary border border-border-primary text-text-secondary hover:text-text-primary rounded-lg transition-all cursor-pointer"
            >
              Skip & Continue with Default Curriculum →
            </button>
          </div>
        </motion.div>
      )}


      <div className="flex justify-center">
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="flex items-center gap-3 px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl text-lg shadow-[0_0_20px_rgba(131,87,218,0.3)] transition-all transform hover:scale-105 active:scale-95 disabled:opacity-75 disabled:cursor-wait disabled:hover:scale-100 cursor-pointer"
        >
          {generating ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >
                <Terminal size={24} />
              </motion.div>
              Generating Your Roadmap...
            </>
          ) : error ? (
            <>
              <RefreshCw size={24} />
              Retry Generation
            </>
          ) : (
            <>
              <Sparkles size={24} />
              Generate My AI Roadmap
            </>
          )}
        </button>
      </div>
    </div>
  );
}
