import dotenv from "dotenv";
dotenv.config();

function isValidKey(key) {
  if (!key) return false;
  const k = key.trim();
  return k !== '' && !k.includes('MY_') && !k.includes('TODO') && k !== 'undefined' && k !== 'null';
}

/**
 * Generates dynamic curriculum using Mistral API.
 * Loops through multiple model names for fallback support, and uses local templates if all fail.
 * @param {string} prompt 
 * @param {object} onboardingData
 * @param {string} customApiKey
 * @returns {Promise<object>}
 */
export async function generateCurriculumWithMistral(prompt, onboardingData, customApiKey) {
  const apiKey = customApiKey || process.env.MISTRAL_API_KEY;

  if (!isValidKey(apiKey)) {
    console.warn("[BACKEND] Mistral API Key is missing or invalid. Invoking local fallback engine.");
    return generateFallbackCurriculum(onboardingData);
  }

  // Common Mistral models
  const models = ['mistral-small-latest', 'codestral-latest', 'mistral-large-latest'];

  for (const model of models) {
    try {
      console.log(`[BACKEND] Requesting Mistral model "${model}" with timeout protection...`);
      const response = await fetch(
        `https://api.mistral.ai/v1/chat/completions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
          },
          signal: AbortSignal.timeout(15000), // 15 seconds request timeout
          body: JSON.stringify({
            model: model,
            messages: [
              {
                role: "user",
                content: prompt
              }
            ],
            response_format: { type: "json_object" },
            temperature: 0.7
          }),
        }
      );

      if (response.status === 429) {
        console.warn(`[BACKEND WARNING] Mistral model "${model}" rate-limited (429). Trying next model...`);
        continue;
      }

      if (!response.ok) {
        const err = await response.text();
        console.warn(`[BACKEND WARNING] Mistral model "${model}" returned error ${response.status}: ${err}`);
        continue;
      }

      const result = await response.json();
      let jsonText = result.choices?.[0]?.message?.content;
      
      if (!jsonText) {
        console.warn(`[BACKEND WARNING] Empty response returned by Mistral model "${model}".`);
        continue;
      }

      // Strip markdown code fences if Mistral ignores responseMimeType
      let cleanJson = jsonText.trim();
      if (cleanJson.startsWith("```")) {
        cleanJson = cleanJson.replace(/^```(json)?/i, "");
        cleanJson = cleanJson.replace(/```$/, "");
        cleanJson = cleanJson.trim();
      }

      console.log(`[BACKEND SUCCESS] Dynamic curriculum parsed from Mistral model "${model}".`);
      return JSON.parse(cleanJson);

    } catch (modelError) {
      console.error(`[BACKEND ERROR] Mistral request failed for model "${model}":`, modelError.message);
    }
  }

  console.warn("[BACKEND] All Mistral model requests failed. Invoking local fallback engine.");
  return generateFallbackCurriculum(onboardingData);
}

/**
 * Handles AI chat query using Mistral.
 * @param {Array} messages 
 * @param {string} customApiKey 
 * @returns {Promise<string>}
 */
export async function generateChatWithMistral(messages, customApiKey) {
  const apiKey = customApiKey || process.env.MISTRAL_API_KEY;

  if (!isValidKey(apiKey)) {
    throw new Error("Mistral API key is missing or invalid.");
  }

  try {
    const response = await fetch(
      `https://api.mistral.ai/v1/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "mistral-small-latest",
          messages: messages,
          temperature: 0.7
        }),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Mistral API returned error ${response.status}: ${err}`);
    }

    const result = await response.json();
    return result.choices?.[0]?.message?.content || "No response generated.";
  } catch (error) {
    console.error("[BACKEND ERROR] Mistral chat failed:", error.message);
    throw error;
  }
}

/**
 * Fallback curriculum builder if Mistral fails completely
 */
function generateFallbackCurriculum(data) {
  const skill = data.skill || "Full Stack Web Development";
  const level = data.currentLevel || "Beginner";
  const goal = data.goal || "Get a Job";
  const timeline = data.completionTime || "4 weeks";

  console.log(`[BACKEND] Local fallback template generation for Mistral: "${skill}" [Level: ${level}]`);

  // Simple default fallback structure (identical pattern as gemini fallbacks)
  return {
    title: `${skill} Learning Roadmap (Local Fallback)`,
    description: `A custom progressive learning path targeting ${goal} in ${timeline}.`,
    modules: [
      {
        id: "m1-basics",
        module: `${skill} Fundamentals`,
        icon: "🧠",
        lessons: [
          {
            title: `Introduction to ${skill}`,
            duration: "15 min",
            docContent: {
              intro: `Start your learning path for ${skill}. This lesson introduces core concepts and setting up your workspace.`,
              sections: [
                {
                  heading: "Getting Started",
                  body: `To master ${skill}, you need a clear learning plan. Understand the key concepts, the landscape, and set up your local development environment.`
                },
                {
                  heading: "Key Architecture",
                  body: "Familiarize yourself with the tools, execution lifecycles, and common design patterns in this domain."
                }
              ],
              resources: []
            },
            videoUrl: "https://www.youtube.com/embed/UB1O30fR-EE",
            toc: ["Introduction", "Getting Started", "Key Architecture", "Resources"]
          }
        ],
        projects: [
          {
            id: "p1-basics",
            title: "First Steps Practice Project",
            description: "Set up a repository and build a basic demonstration application using standard conventions.",
            difficulty: "Easy",
            outcome: "Understand repository structure, basic commands, and tooling setup.",
            guide: "1. Create a workspace.\n2. Write a minimal configuration.\n3. Verify compilation or execution."
          }
        ]
      }
    ]
  };
}
