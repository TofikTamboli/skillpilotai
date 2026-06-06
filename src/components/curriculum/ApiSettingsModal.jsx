import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, Eye, EyeOff, Check, AlertCircle, Loader2, 
  Settings, Key, Search, Sparkles, Copy, CheckCircle2 
} from "lucide-react";
import toast from "react-hot-toast";

const DEFAULT_SETTINGS = {
  aiProvider: "gemini",
  searchProvider: "tavily",
  geminiApiKey: "",
  mistralApiKey: "",
  tavilyApiKey: "",
  serperApiKey: ""
};

export function ApiSettingsModal({ user, isOpen, onClose }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [showKeys, setShowKeys] = useState({
    gemini: false,
    mistral: false,
    tavily: false,
    serper: false
  });
  
  const [validationErrors, setValidationErrors] = useState({});
  const [isValidating, setIsValidating] = useState(false);
  const [validatedFields, setValidatedFields] = useState({});

  // Load settings from localStorage
  useEffect(() => {
    if (user) {
      const saved = localStorage.getItem(`api_settings_${user.uid}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setSettings({ ...DEFAULT_SETTINGS, ...parsed });
          
          // Pre-validate saved keys
          const fields = {};
          if (parsed.geminiApiKey) fields.gemini = true;
          if (parsed.mistralApiKey) fields.mistral = true;
          if (parsed.tavilyApiKey) fields.tavily = true;
          if (parsed.serperApiKey) fields.serper = true;
          setValidatedFields(fields);
        } catch (e) {
          console.error("Error loading API settings:", e);
        }
      }
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  const toggleShowKey = (provider) => {
    setShowKeys(prev => ({ ...prev, [provider]: !prev[provider] }));
  };

  const handleInputChange = (field, val) => {
    setSettings(prev => ({ ...prev, [field]: val }));
    
    // Clear validation status when key is modified
    const keyName = field.replace("ApiKey", "");
    setValidatedFields(prev => ({ ...prev, [keyName]: false }));
    setValidationErrors(prev => ({ ...prev, [field]: null }));
  };

  // Perform quick syntactic validation
  const validateKeys = () => {
    const errors = {};
    const validated = {};

    // 1. Validate Gemini Key (Required if gemini selected, or optional if configured)
    if (settings.geminiApiKey) {
      const val = settings.geminiApiKey.trim();
      if (/\s{2,}/.test(val)) {
        errors.geminiApiKey = "Key cannot contain duplicate consecutive spaces.";
      } else if (!val.startsWith("AIzaSy")) {
        errors.geminiApiKey = "Gemini key should start with 'AIzaSy'.";
      } else {
        validated.gemini = true;
      }
    } else if (settings.aiProvider === "gemini") {
      errors.geminiApiKey = "Gemini API key is required when Gemini is active.";
    }

    // 2. Validate Mistral Key
    if (settings.mistralApiKey) {
      const val = settings.mistralApiKey.trim();
      if (/\s{2,}/.test(val)) {
        errors.mistralApiKey = "Key cannot contain duplicate consecutive spaces.";
      } else if (val.length < 20) {
        errors.mistralApiKey = "Key seems too short to be a valid Mistral API key.";
      } else {
        validated.mistral = true;
      }
    } else if (settings.aiProvider === "mistral") {
      errors.mistralApiKey = "Mistral API key is required when Mistral is active.";
    }

    // 3. Validate Tavily Key
    if (settings.tavilyApiKey) {
      const val = settings.tavilyApiKey.trim();
      if (/\s{2,}/.test(val)) {
        errors.tavilyApiKey = "Key cannot contain duplicate consecutive spaces.";
      } else if (!val.startsWith("tvly-")) {
        errors.tavilyApiKey = "Tavily API key should start with 'tvly-'.";
      } else {
        validated.tavily = true;
      }
    }

    // 4. Validate Serper Key
    if (settings.serperApiKey) {
      const val = settings.serperApiKey.trim();
      if (/\s{2,}/.test(val)) {
        errors.serperApiKey = "Key cannot contain duplicate consecutive spaces.";
      } else if (val.length < 20) {
        errors.serperApiKey = "Key seems too short to be a valid Serper API key.";
      } else {
        validated.serper = true;
      }
    }

    setValidationErrors(errors);
    setValidatedFields(validated);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    const isValid = validateKeys();
    if (!isValid) {
      toast.error("Please correct the validation errors before saving.");
      return;
    }

    setIsValidating(true);

    // Simulate key validation verification loading state
    setTimeout(() => {
      setIsValidating(false);
      localStorage.setItem(`api_settings_${user.uid}`, JSON.stringify(settings));
      
      // Dispatch global settings update event to notify dashboard/chat
      window.dispatchEvent(new Event("api-settings-updated"));
      
      toast.success("API settings saved successfully.");
      onClose();
    }, 1000);
  };

  const handleCopy = (val, label) => {
    if (!val) {
      toast.error("Nothing to copy.");
      return;
    }
    navigator.clipboard.writeText(val);
    toast.success(`${label} copied to clipboard!`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: "spring", damping: 25, stiffness: 350 }}
        className="bg-card-primary border border-border-primary rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-border-primary bg-card-secondary/20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-500">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider font-mono">
                API Developer Settings
              </h3>
              <p className="text-[10px] text-text-secondary">
                Configure your custom AI models and Search keys securely
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-card-secondary rounded-lg text-text-secondary hover:text-text-primary transition-all cursor-pointer border-none bg-transparent"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Scroll Body */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto font-sans text-xs">
          
          {/* Section: AI Provider Selection */}
          <div className="space-y-3">
            <h4 className="font-bold text-text-primary tracking-wide flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-500" />
              Active AI Provider
            </h4>
            <p className="text-[11px] text-text-secondary">
              Select which LLM provider will power your curriculum, roadmaps, and chat replies.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {/* Gemini Button Card */}
              <button
                type="button"
                onClick={() => setSettings(prev => ({ ...prev, aiProvider: "gemini" }))}
                className={`relative flex flex-col items-start p-4 rounded-xl border text-left transition-all cursor-pointer bg-transparent overflow-hidden ${
                  settings.aiProvider === "gemini"
                    ? "border-purple-500 bg-purple-500/5 shadow-[0_0_12px_rgba(131,87,218,0.1)]"
                    : "border-border-primary hover:bg-card-secondary/30 hover:border-text-secondary/20"
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="font-bold text-text-primary font-mono tracking-wider">Gemini API</span>
                  {settings.aiProvider === "gemini" && (
                    <motion.span 
                      layoutId="activeProviderIndicator"
                      className="w-2.5 h-2.5 bg-purple-500 rounded-full"
                    />
                  )}
                </div>
                <p className="text-[10px] text-text-secondary leading-relaxed">
                  Google's latest Flash and Pro models. Fast, reliable, and highly comprehensive.
                </p>
              </button>

              {/* Mistral Button Card */}
              <button
                type="button"
                onClick={() => setSettings(prev => ({ ...prev, aiProvider: "mistral" }))}
                className={`relative flex flex-col items-start p-4 rounded-xl border text-left transition-all cursor-pointer bg-transparent overflow-hidden ${
                  settings.aiProvider === "mistral"
                    ? "border-purple-500 bg-purple-500/5 shadow-[0_0_12px_rgba(131,87,218,0.1)]"
                    : "border-border-primary hover:bg-card-secondary/30 hover:border-text-secondary/20"
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="font-bold text-text-primary font-mono tracking-wider">Mistral API</span>
                  {settings.aiProvider === "mistral" && (
                    <motion.span 
                      layoutId="activeProviderIndicator"
                      className="w-2.5 h-2.5 bg-purple-500 rounded-full"
                    />
                  )}
                </div>
                <p className="text-[10px] text-text-secondary leading-relaxed">
                  Europe's leading open models. Excellent code generation and logical reasoning.
                </p>
              </button>
            </div>
          </div>

          <div className="border-t border-border-primary my-4" />

          {/* Section: API Keys Configuration */}
          <div className="space-y-4">
            <h4 className="font-bold text-text-primary tracking-wide flex items-center gap-1.5">
              <Key className="w-4 h-4 text-purple-500" />
              API Credentials
            </h4>
            
            {/* Input Field: Gemini */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-medium text-text-primary">
                  Gemini API Key <span className={settings.aiProvider === "gemini" ? "text-purple-500 font-bold" : "text-text-secondary"}>
                    {settings.aiProvider === "gemini" ? "(Required)" : "(Optional)"}
                  </span>
                </label>
                {validatedFields.gemini && (
                  <span className="text-[10px] text-green-500 flex items-center gap-0.5 font-bold font-mono">
                    <Check size={10} /> VALIDATED
                  </span>
                )}
              </div>
              <div className="relative flex items-center">
                <input
                  type={showKeys.gemini ? "text" : "password"}
                  value={settings.geminiApiKey}
                  onChange={(e) => handleInputChange("geminiApiKey", e.target.value)}
                  placeholder="Enter your Gemini API key (starts with AIzaSy)"
                  className={`w-full bg-card-secondary border rounded-xl py-2 pl-3 pr-20 text-xs font-mono tracking-wide focus:outline-none focus:ring-1 transition-all ${
                    validationErrors.geminiApiKey 
                      ? "border-red-500/50 focus:ring-red-500 focus:border-red-500" 
                      : "border-border-primary focus:ring-purple-500 focus:border-purple-500"
                  }`}
                />
                <div className="absolute right-2 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleShowKey("gemini")}
                    className="p-1 hover:bg-card-primary rounded text-text-secondary hover:text-text-primary cursor-pointer border-none bg-transparent"
                    title={showKeys.gemini ? "Hide Key" : "Show Key"}
                  >
                    {showKeys.gemini ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(settings.geminiApiKey, "Gemini Key")}
                    className="p-1 hover:bg-card-primary rounded text-text-secondary hover:text-text-primary cursor-pointer border-none bg-transparent"
                    title="Copy Key"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              </div>
              {validationErrors.geminiApiKey && (
                <p className="text-[10px] text-red-500 flex items-center gap-1">
                  <AlertCircle size={10} /> {validationErrors.geminiApiKey}
                </p>
              )}
            </div>

            {/* Input Field: Mistral */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-medium text-text-primary">
                  Mistral API Key <span className={settings.aiProvider === "mistral" ? "text-purple-500 font-bold" : "text-text-secondary"}>
                    {settings.aiProvider === "mistral" ? "(Required)" : "(Optional)"}
                  </span>
                </label>
                {validatedFields.mistral && (
                  <span className="text-[10px] text-green-500 flex items-center gap-0.5 font-bold font-mono">
                    <Check size={10} /> VALIDATED
                  </span>
                )}
              </div>
              <div className="relative flex items-center">
                <input
                  type={showKeys.mistral ? "text" : "password"}
                  value={settings.mistralApiKey}
                  onChange={(e) => handleInputChange("mistralApiKey", e.target.value)}
                  placeholder="Enter your Mistral API key"
                  className={`w-full bg-card-secondary border rounded-xl py-2 pl-3 pr-20 text-xs font-mono tracking-wide focus:outline-none focus:ring-1 transition-all ${
                    validationErrors.mistralApiKey 
                      ? "border-red-500/50 focus:ring-red-500 focus:border-red-500" 
                      : "border-border-primary focus:ring-purple-500 focus:border-purple-500"
                  }`}
                />
                <div className="absolute right-2 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleShowKey("mistral")}
                    className="p-1 hover:bg-card-primary rounded text-text-secondary hover:text-text-primary cursor-pointer border-none bg-transparent"
                    title={showKeys.mistral ? "Hide Key" : "Show Key"}
                  >
                    {showKeys.mistral ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(settings.mistralApiKey, "Mistral Key")}
                    className="p-1 hover:bg-card-primary rounded text-text-secondary hover:text-text-primary cursor-pointer border-none bg-transparent"
                    title="Copy Key"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              </div>
              {validationErrors.mistralApiKey && (
                <p className="text-[10px] text-red-500 flex items-center gap-1">
                  <AlertCircle size={10} /> {validationErrors.mistralApiKey}
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-border-primary my-4" />

          {/* Section: Search Provider Configuration */}
          <div className="space-y-4">
            <h4 className="font-bold text-text-primary tracking-wide flex items-center gap-1.5">
              <Search className="w-4 h-4 text-purple-500" />
              Web Search Settings (Optional)
            </h4>
            <p className="text-[11px] text-text-secondary">
              Configure search integration keys to fetch the latest tutorials and reference URLs automatically.
            </p>

            {/* Search Provider Toggle */}
            <div className="flex bg-card-secondary p-1 border border-border-primary rounded-xl max-w-xs gap-1 select-none">
              <button
                type="button"
                onClick={() => setSettings(prev => ({ ...prev, searchProvider: "tavily" }))}
                className={`flex-1 py-1.5 text-center rounded-lg text-[10px] font-bold font-mono tracking-wider cursor-pointer border-none transition-all ${
                  settings.searchProvider === "tavily"
                    ? "bg-purple-500 text-white shadow"
                    : "bg-transparent text-text-secondary hover:text-text-primary"
                }`}
              >
                TAVILY
              </button>
              <button
                type="button"
                onClick={() => setSettings(prev => ({ ...prev, searchProvider: "serper" }))}
                className={`flex-1 py-1.5 text-center rounded-lg text-[10px] font-bold font-mono tracking-wider cursor-pointer border-none transition-all ${
                  settings.searchProvider === "serper"
                    ? "bg-purple-500 text-white shadow"
                    : "bg-transparent text-text-secondary hover:text-text-primary"
                }`}
              >
                SERPER
              </button>
            </div>

            {/* Input Field: Tavily */}
            {settings.searchProvider === "tavily" && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-medium text-text-primary">Tavily Search API Key</label>
                  {validatedFields.tavily && (
                    <span className="text-[10px] text-green-500 flex items-center gap-0.5 font-bold font-mono">
                      <Check size={10} /> VALIDATED
                    </span>
                  )}
                </div>
                <div className="relative flex items-center">
                  <input
                    type={showKeys.tavily ? "text" : "password"}
                    value={settings.tavilyApiKey}
                    onChange={(e) => handleInputChange("tavilyApiKey", e.target.value)}
                    placeholder="Enter your Tavily API key (starts with tvly-)"
                    className={`w-full bg-card-secondary border rounded-xl py-2 pl-3 pr-20 text-xs font-mono tracking-wide focus:outline-none focus:ring-1 transition-all ${
                      validationErrors.tavilyApiKey 
                        ? "border-red-500/50 focus:ring-red-500 focus:border-red-500" 
                        : "border-border-primary focus:ring-purple-500 focus:border-purple-500"
                    }`}
                  />
                  <div className="absolute right-2 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleShowKey("tavily")}
                      className="p-1 hover:bg-card-primary rounded text-text-secondary hover:text-text-primary cursor-pointer border-none bg-transparent"
                      title={showKeys.tavily ? "Hide Key" : "Show Key"}
                    >
                      {showKeys.tavily ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(settings.tavilyApiKey, "Tavily Key")}
                      className="p-1 hover:bg-card-primary rounded text-text-secondary hover:text-text-primary cursor-pointer border-none bg-transparent"
                      title="Copy Key"
                    >
                      <Copy size={14} />
                    </button>
                  </div>
                </div>
                {validationErrors.tavilyApiKey && (
                  <p className="text-[10px] text-red-500 flex items-center gap-1">
                    <AlertCircle size={10} /> {validationErrors.tavilyApiKey}
                  </p>
                )}
              </div>
            )}

            {/* Input Field: Serper */}
            {settings.searchProvider === "serper" && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-medium text-text-primary">Serper API Key</label>
                  {validatedFields.serper && (
                    <span className="text-[10px] text-green-500 flex items-center gap-0.5 font-bold font-mono">
                      <Check size={10} /> VALIDATED
                    </span>
                  )}
                </div>
                <div className="relative flex items-center">
                  <input
                    type={showKeys.serper ? "text" : "password"}
                    value={settings.serperApiKey}
                    onChange={(e) => handleInputChange("serperApiKey", e.target.value)}
                    placeholder="Enter your Serper search key"
                    className={`w-full bg-card-secondary border rounded-xl py-2 pl-3 pr-20 text-xs font-mono tracking-wide focus:outline-none focus:ring-1 transition-all ${
                      validationErrors.serperApiKey 
                        ? "border-red-500/50 focus:ring-red-500 focus:border-red-500" 
                        : "border-border-primary focus:ring-purple-500 focus:border-purple-500"
                    }`}
                  />
                  <div className="absolute right-2 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleShowKey("serper")}
                      className="p-1 hover:bg-card-primary rounded text-text-secondary hover:text-text-primary cursor-pointer border-none bg-transparent"
                      title={showKeys.serper ? "Hide Key" : "Show Key"}
                    >
                      {showKeys.serper ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(settings.serperApiKey, "Serper Key")}
                      className="p-1 hover:bg-card-primary rounded text-text-secondary hover:text-text-primary cursor-pointer border-none bg-transparent"
                      title="Copy Key"
                    >
                      <Copy size={14} />
                    </button>
                  </div>
                </div>
                {validationErrors.serperApiKey && (
                  <p className="text-[10px] text-red-500 flex items-center gap-1">
                    <AlertCircle size={10} /> {validationErrors.serperApiKey}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="flex items-center justify-end gap-3 p-5 border-t border-border-primary bg-card-secondary/15">
          <button
            onClick={onClose}
            className="px-4 py-2 hover:bg-card-secondary text-text-secondary hover:text-text-primary font-medium rounded-xl transition-all cursor-pointer border-none bg-transparent text-xs"
          >
            Cancel
          </button>
          
          <button
            onClick={handleSave}
            disabled={isValidating}
            className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl shadow transition-all transform hover:scale-[1.02] active:scale-95 disabled:opacity-75 disabled:cursor-wait cursor-pointer text-xs"
          >
            {isValidating ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Verifying Keys...</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={13} />
                <span>Save Settings</span>
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
