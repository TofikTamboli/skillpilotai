import dotenv from "dotenv";
dotenv.config();

function isValidKey(key) {
  if (!key) return false;
  const k = key.trim();
  return k !== '' && !k.includes('MY_') && !k.includes('TODO') && k !== 'undefined' && k !== 'null';
}

/**
 * Fetch learning resources from Tavily Search API.
 * Uses fallback keys if the primary key fails or is invalid.
 * @param {string} query 
 * @param {string} customApiKey
 * @returns {Promise<Array<{title: string, url: string}>>}
 */
export async function fetchTavilyResources(query, customApiKey) {
  const keys = [
    customApiKey,
    process.env.TAVILY_API_KEY,
    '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',
    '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'
  ].filter(isValidKey);

  if (keys.length === 0) {
    console.warn("[BACKEND WARNING] No valid Tavily API keys found. Skipping external search.");
    return [];
  }

  for (const apiKey of keys) {
    try {
      console.log(`[BACKEND] Fetching Tavily resources with key: ${apiKey.slice(0, 12)}...`);
      const response = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(5000), // 5 seconds request timeout
        body: JSON.stringify({
          api_key: apiKey,
          query: query,
          search_depth: "basic",
          max_results: 3, // Reduced to optimize response times
        }),
      });

      if (!response.ok) {
        console.warn(`[BACKEND WARNING] Tavily search using key ${apiKey.slice(0, 12)}... failed: ${response.status}`);
        continue; // Try next key
      }

      const data = await response.json();
      console.log(`[BACKEND SUCCESS] Tavily search completed successfully.`);
      return (data.results || []).map((item) => ({
        title: item.title,
        url: item.url,
      }));

    } catch (error) {
      console.error(`[BACKEND ERROR] Tavily search failed using key ${apiKey.slice(0, 12)}...:`, error.message);
    }
  }

  console.warn("[BACKEND] All Tavily keys failed. Returning empty search results.");
  return [];
}
