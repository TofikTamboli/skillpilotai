import dotenv from "dotenv";
dotenv.config();

function isValidKey(key) {
  if (!key) return false;
  const k = key.trim();
  return k !== '' && !k.includes('MY_') && !k.includes('TODO') && k !== 'undefined' && k !== 'null';
}

/**
 * Fetch learning resources from Serper Google Search API.
 * Maps result objects to match Tavily format: { title, url }
 * @param {string} query 
 * @param {string} customApiKey
 * @returns {Promise<Array<{title: string, url: string}>>}
 */
export async function fetchSerperResources(query, customApiKey) {
  const apiKey = customApiKey || process.env.SERPER_API_KEY;

  if (!isValidKey(apiKey)) {
    console.warn("[BACKEND WARNING] No valid Serper API key found. Skipping external search.");
    return [];
  }

  try {
    console.log(`[BACKEND] Fetching Serper search resources with key: ${apiKey.slice(0, 12)}...`);
    const response = await fetch("https://google.serper.dev/search", {
      method: "POST",
      headers: {
        "X-API-KEY": apiKey,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(6000), // 6 seconds request timeout
      body: JSON.stringify({
        q: query,
        num: 4, // Max results
      }),
    });

    if (!response.ok) {
      console.warn(`[BACKEND WARNING] Serper search failed: ${response.status}`);
      return [];
    }

    const data = await response.json();
    console.log(`[BACKEND SUCCESS] Serper search completed successfully.`);
    
    // Map organic search results to match Tavily format
    return (data.organic || []).map((item) => ({
      title: item.title,
      url: item.link || item.url, // Serper uses link for URL
    }));

  } catch (error) {
    console.error("[BACKEND ERROR] Serper search failed:", error.message);
    return [];
  }
}
