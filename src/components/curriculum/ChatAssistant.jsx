import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, X, Bot, User, Loader2, Sparkles, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

export function ChatAssistant({ user, activeLesson, isOpen, onClose }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Load initial welcome message when lesson changes
  useEffect(() => {
    if (activeLesson) {
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content: `Hi! I am your AI study assistant. Ask me anything about this lesson: **"${activeLesson.title}"**! I can explain concepts, write code examples, or help debug tasks.`
        }
      ]);
    }
  }, [activeLesson]);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  if (!isOpen) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    // Get API credentials from localStorage
    let apiHeaders = {};
    if (user) {
      const savedSettings = localStorage.getItem(`api_settings_${user.uid}`);
      if (savedSettings) {
        try {
          const settings = JSON.parse(savedSettings);
          // Only include headers when keys are actually non-empty
          if (settings.aiProvider) apiHeaders["x-ai-provider"] = settings.aiProvider;
          if (settings.geminiApiKey?.trim()) apiHeaders["x-gemini-key"] = settings.geminiApiKey.trim();
          if (settings.mistralApiKey?.trim()) apiHeaders["x-mistral-key"] = settings.mistralApiKey.trim();
        } catch (err) {
          console.warn("[CHAT] Failed to parse API settings:", err);
        }
      }
    }

    try {
      // Build conversation history — last 8 messages for context window
      const recentMessages = messages
        .concat(userMessage)
        .filter(m => m.role !== "system") // Strip any system messages from history
        .map(msg => ({ role: msg.role, content: msg.content }))
        .slice(-8);

      // Prepend lesson context into the first user message's content
      // (Gemini does not support role: "system" — context must be part of user message)
      let chatPayload = [...recentMessages];
      if (activeLesson && chatPayload.length > 0) {
        const lessonContext = `[CONTEXT — You are an expert developer tutor. The student is studying the lesson: "${activeLesson.title}".\nLesson intro: ${activeLesson.docContent?.intro || ""}\nKey topics: ${(activeLesson.docContent?.sections || []).map(s => s.heading).join(", ")}.\nAnswer questions clearly and helpfully.]\n\n`;
        // Inject context before the first user message
        const firstUserIdx = chatPayload.findIndex(m => m.role === "user");
        if (firstUserIdx !== -1) {
          chatPayload[firstUserIdx] = {
            ...chatPayload[firstUserIdx],
            content: lessonContext + chatPayload[firstUserIdx].content
          };
        }
      }

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...apiHeaders
        },
        body: JSON.stringify({ messages: chatPayload })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Unable to get response from AI assistant.");
      }

      const data = await res.json();
      
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString() + "-assistant",
          role: "assistant",
          content: data.response
        }
      ]);
    } catch (error) {
      console.error("[CHAT] Error:", error.message);

      // Determine user-friendly message based on error type
      let friendlyMessage = "Sorry, I ran into an error. Please try again.";
      let toastMsg = error.message || "Failed to contact AI Assistant.";

      if (error.message?.includes("rate") || error.message?.includes("429") || error.message?.includes("rate-limited")) {
        friendlyMessage = "⏱️ The AI is currently rate-limited across all available models. Please wait 1-2 minutes and try again. Alternatively, open **API Settings** (profile icon → Settings) and switch to **Mistral** as your AI provider for instant access.";
        toastMsg = "Rate limit hit on all models. Wait a moment or switch to Mistral in Settings.";
      } else if (error.message?.includes("403") || error.message?.includes("Invalid") || error.message?.includes("API key")) {
        friendlyMessage = "🔑 Your API key appears to be invalid or expired. Open **API Settings** (profile icon → Settings) to update it.";
        toastMsg = "API key invalid. Check Settings.";
      } else if (error.message?.includes("timeout") || error.message?.includes("Timed out")) {
        friendlyMessage = "⌛ The request timed out. This can happen with long questions — try asking something shorter, or wait a moment and retry.";
        toastMsg = "Request timed out. Try again.";
      }

      toast.error(toastMsg, { duration: 5000 });
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString() + "-error",
          role: "assistant",
          content: friendlyMessage,
          isError: true
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.aside
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", damping: 24, stiffness: 200 }}
      className="w-full sm:w-[380px] md:w-[420px] bg-card-primary border-l border-border-primary flex flex-col h-full flex-shrink-0 z-40 select-none shadow-2xl relative"
    >
      {/* Header */}
      <div className="p-4 border-b border-border-primary flex items-center justify-between bg-card-secondary/20">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-500 border border-purple-500/20">
            <Bot size={18} />
          </div>
          <div>
            <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider font-mono">
              AI Tutor Assistant
            </h3>
            <p className="text-[9px] text-text-secondary">
              Active context: {activeLesson?.title.slice(0, 28) || "General"}
            </p>
          </div>
        </div>
        
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-card-secondary rounded-lg text-text-secondary hover:text-text-primary transition-all cursor-pointer border-none bg-transparent"
        >
          <X size={16} />
        </button>
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans text-xs">
        {messages.map((msg) => {
          const isAi = msg.role === "assistant";
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${!isAi ? "flex-row-reverse" : ""}`}
            >
              {/* Avatar */}
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center border flex-shrink-0 ${
                isAi 
                  ? "bg-purple-500/10 border-purple-500/20 text-purple-500" 
                  : "bg-indigo-500/10 border-indigo-500/20 text-indigo-500"
              }`}>
                {isAi ? <Bot size={14} /> : <User size={14} />}
              </div>

              {/* Bubble */}
              <div className={`max-w-[78%] rounded-xl p-3 leading-relaxed border ${
                !isAi
                  ? "bg-purple-600 text-white border-purple-500/30"
                  : msg.isError
                    ? "bg-red-500/5 border-red-500/10 text-red-400"
                    : "bg-card-secondary text-text-primary border-border-primary"
              }`}>
                {msg.isError && <AlertCircle size={12} className="inline mr-1.5 align-text-top" />}
                <p className="whitespace-pre-line text-[11px]">
                  {msg.content}
                </p>
              </div>
            </div>
          );
        })}

        {/* Typing Loading Indicator */}
        {loading && (
          <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center border bg-purple-500/10 border-purple-500/20 text-purple-500 flex-shrink-0 animate-pulse">
              <Bot size={14} />
            </div>
            <div className="bg-card-secondary text-text-secondary border border-border-primary rounded-xl py-2.5 px-3.5 flex items-center gap-2">
              <Loader2 size={12} className="animate-spin text-purple-500" />
              <span className="text-[10px] font-mono tracking-wider">THINKING...</span>
            </div>
          </div>
        )}
        
        <div ref={chatEndRef} />
      </div>

      {/* Input Form Footer */}
      <form
        onSubmit={handleSend}
        className="p-3 border-t border-border-primary bg-card-secondary/10 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask me a question about this lesson..."
          disabled={loading}
          className="flex-1 bg-card-secondary border border-border-primary rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 text-text-primary placeholder:text-text-secondary/65 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="p-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl flex items-center justify-center transition-all disabled:opacity-50 disabled:hover:bg-purple-600 cursor-pointer border-none flex-shrink-0"
        >
          <Send size={14} />
        </button>
      </form>
    </motion.aside>
  );
}
