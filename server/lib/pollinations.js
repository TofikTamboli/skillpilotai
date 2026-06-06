/**
 * Pollinations.ai Free AI Chat Fallback
 * 
 * Zero-auth, completely free AI service. No API key required.
 * Used automatically when Gemini/Mistral are rate-limited.
 * 
 * Docs: https://text.pollinations.ai
 */

const POLLINATIONS_URL = "https://text.pollinations.ai/";

/**
 * Available free models on Pollinations.ai
 * Tried in order until one succeeds.
 */
const FREE_MODELS = [
  "openai-large",    // GPT-4o (best for JSON)
  "openai",          // GPT-4o-mini (fastest)
  "mistral",         // Mistral (no key needed)
  "claude-hybridspace", // Claude variant
];

/**
 * Generate a chat response using Pollinations.ai — no API key required.
 * Automatically tried as a fallback when all keyed AI providers fail.
 *
 * @param {Array<{role: string, content: string}>} messages
 * @returns {Promise<string>}
 */
export async function generateChatWithPollinations(messages) {
  // Normalize roles: Pollinations accepts "system", "user", "assistant"
  const normalizedMessages = messages.map(msg => ({
    role: msg.role === "model" ? "assistant" : msg.role,
    content: msg.content || ""
  })).filter(m => m.content.trim());

  if (normalizedMessages.length === 0) {
    throw new Error("No messages to send.");
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  for (let i = 0; i < FREE_MODELS.length; i++) {
    const model = FREE_MODELS[i];
    try {
      console.log(`[BACKEND] 🆓 Trying Pollinations.ai (${model}) — no key required...`);

      const response = await fetch(POLLINATIONS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Origin": "https://skillpilot.ai",
          "Referer": "https://skillpilot.ai",
        },
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({
          messages: normalizedMessages,
          model,
          seed: Math.floor(Math.random() * 1000),
          jsonMode: false,
          stream: false,
        }),
      });

      if (response.status === 429) {
        console.warn(`[BACKEND] ⚠️  Pollinations model "${model}" rate-limited. Trying next...`);
        if (i < FREE_MODELS.length - 1) await sleep(500);
        continue;
      }

      if (!response.ok) {
        console.warn(`[BACKEND] ⚠️  Pollinations model "${model}" returned ${response.status}. Trying next...`);
        if (i < FREE_MODELS.length - 1) continue;
        throw new Error(`Pollinations returned ${response.status}`);
      }

      // Pollinations returns plain text, not JSON
      const text = await response.text();

      if (!text || text.trim().length < 3) {
        console.warn(`[BACKEND] ⚠️  Pollinations model "${model}" returned empty response.`);
        continue;
      }

      console.log(`[BACKEND] ✅ Free AI response via Pollinations (${model}) — ${text.length} chars.`);
      return text.trim();

    } catch (err) {
      if (err.name === "TimeoutError") {
        console.warn(`[BACKEND] ⏱️  Pollinations model "${model}" timed out. Trying next...`);
        continue;
      }
      console.warn(`[BACKEND] ⚠️  Pollinations model "${model}" error: ${err.message}`);
      if (i < FREE_MODELS.length - 1) continue;
      throw err;
    }
  }

  throw new Error("All free AI models are temporarily unavailable. Please try again in a moment.");
}
