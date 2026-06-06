import dotenv from "dotenv";
dotenv.config();

/**
 * Validates an API key string. Returns false for empty, null, undefined, or placeholder values.
 */
function isValidKey(key) {
  if (!key || typeof key !== "string") return false;
  const k = key.trim();
  return k.length > 10 && k !== "undefined" && k !== "null" && !k.includes("MY_") && !k.includes("YOUR_");
}

/**
 * Robustly extracts and parses a JSON object from text that may contain markdown fences,
 * extra prose before/after, or other wrapping characters.
 */
function extractJSON(text) {
  if (!text) throw new Error("Empty response text from Gemini.");

  let cleaned = text.trim();

  // Strategy 1 — strip markdown code fences
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) cleaned = fenceMatch[1].trim();

  // Strategy 2 — find outermost { ... } JSON object
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  return JSON.parse(cleaned);
}

/**
 * Model configurations to try in order.
 * Each entry specifies the API version endpoint and model ID.
 * We try the newest models first and fall back gracefully.
 */
const GEMINI_MODELS = [
  { version: "v1", model: "gemini-2.0-flash" },
  { version: "v1", model: "gemini-2.0-flash-lite" },
  { version: "v1", model: "gemini-1.5-flash" },
  { version: "v1beta", model: "gemini-2.0-flash" },
  { version: "v1beta", model: "gemini-1.5-flash-latest" },
];

/**
 * Make a Gemini API request to a specific model/version combination.
 * Returns the raw response object.
 */
async function callGemini(apiKey, versionedModel, body, timeoutMs = 45000) {
  const url = `https://generativelanguage.googleapis.com/${versionedModel.version}/models/${versionedModel.model}:generateContent?key=${apiKey}`;
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(timeoutMs),
    body: JSON.stringify(body),
  });
}

/**
 * Generates a comprehensive, W3Schools-style curriculum using the Gemini API.
 * Tries all model configurations in order. Falls back to local template only if ALL fail.
 * @param {string} prompt
 * @param {object} onboardingData
 * @param {string|undefined} customApiKey
 * @returns {Promise<object>}
 */
export async function generateCurriculumWithGemini(prompt, onboardingData, customApiKey) {
  const apiKey = isValidKey(customApiKey) ? customApiKey.trim() : process.env.GEMINI_API_KEY?.trim();

  console.log(`[BACKEND] Gemini key source: ${isValidKey(customApiKey) ? "user-provided" : "environment (.env)"}`);
  console.log(`[BACKEND] Key preview: ${apiKey ? apiKey.slice(0, 12) + "..." : "NONE"}`);

  if (!isValidKey(apiKey)) {
    console.warn("[BACKEND] ⚠️  No valid Gemini API key — using local fallback curriculum.");
    return generateFallbackCurriculum(onboardingData);
  }

  const requestBody = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.8,
      maxOutputTokens: 8192,
    },
  };

  for (const versionedModel of GEMINI_MODELS) {
    const label = `${versionedModel.version}/${versionedModel.model}`;
    try {
      console.log(`[BACKEND] Trying ${label}...`);
      const response = await callGemini(apiKey, versionedModel, requestBody);

      if (response.status === 404) {
        console.warn(`[BACKEND] ⚠️  ${label} → 404 Not Found. Skipping.`);
        continue;
      }
      if (response.status === 429) {
        console.warn(`[BACKEND] ⚠️  ${label} → 429 Rate Limited. Skipping.`);
        continue;
      }
      if (response.status === 400) {
        const errText = await response.text();
        console.warn(`[BACKEND] ⚠️  ${label} → 400: ${errText.slice(0, 200)}`);
        continue;
      }
      if (response.status === 403) {
        console.error(`[BACKEND] ❌ ${label} → 403 Forbidden. API key is invalid or lacks permissions.`);
        // Invalid key — no point trying other models
        return generateFallbackCurriculum(onboardingData);
      }
      if (!response.ok) {
        const errText = await response.text();
        console.warn(`[BACKEND] ⚠️  ${label} → HTTP ${response.status}: ${errText.slice(0, 200)}`);
        continue;
      }

      const result = await response.json();
      const rawText = result.candidates?.[0]?.content?.parts?.[0]?.text;
      const finishReason = result.candidates?.[0]?.finishReason;

      if (!rawText) {
        console.warn(`[BACKEND] ⚠️  ${label} → Empty text. finishReason: ${finishReason}`);
        continue;
      }

      const parsed = extractJSON(rawText);

      if (!parsed || !Array.isArray(parsed.modules) || parsed.modules.length === 0) {
        console.warn(`[BACKEND] ⚠️  ${label} → Parsed JSON has no modules array.`);
        continue;
      }

      console.log(`[BACKEND] ✅ Curriculum from ${label} — ${parsed.modules.length} modules generated.`);
      return parsed;

    } catch (err) {
      if (err.name === "TimeoutError") {
        console.error(`[BACKEND] ⏱️  ${label} → Timed out after 45s.`);
      } else {
        console.error(`[BACKEND] ❌ ${label} → Error: ${err.message}`);
      }
    }
  }

  console.warn("[BACKEND] ⚠️  All Gemini models exhausted. Using local fallback curriculum.");
  return generateFallbackCurriculum(onboardingData);
}

/**
 * Handles an AI chat message exchange using Gemini.
 * Converts system-role messages to user-prefixed content since Gemini
 * only supports "user" and "model" roles.
 * @param {Array<{role: string, content: string}>} messages
 * @param {string|undefined} customApiKey
 * @returns {Promise<string>}
 */
export async function generateChatWithGemini(messages, customApiKey) {
  const apiKey = isValidKey(customApiKey) ? customApiKey.trim() : process.env.GEMINI_API_KEY?.trim();

  if (!isValidKey(apiKey)) {
    throw new Error("Gemini API key is missing or invalid. Please add your key in Settings.");
  }

  // Separate system context from the conversation
  const systemParts = messages.filter(m => m.role === "system").map(m => m.content);
  const conversationMessages = messages.filter(m => m.role !== "system");

  const systemPrefix = systemParts.length > 0
    ? systemParts.join("\n\n") + "\n\n---\n\n"
    : "";

  // Build Gemini-compatible contents array (only "user" / "model" roles)
  const contents = [];
  for (let i = 0; i < conversationMessages.length; i++) {
    const msg = conversationMessages[i];
    const role = msg.role === "assistant" ? "model" : "user";
    const text = (i === 0 && role === "user" && systemPrefix)
      ? systemPrefix + msg.content
      : msg.content;
    contents.push({ role, parts: [{ text }] });
  }

  if (contents.length === 0 || contents[contents.length - 1].role !== "user") {
    throw new Error("Chat must end with a user message.");
  }

  // Chat models in order of preference.
  // gemini-2.0-flash-lite has the highest free-tier RPM quota.
  const chatModels = [
    { version: "v1", model: "gemini-2.0-flash" },
    { version: "v1", model: "gemini-2.0-flash-lite" },
    { version: "v1", model: "gemini-1.5-flash" },
    { version: "v1beta", model: "gemini-1.5-flash-latest" },
  ];

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  for (let i = 0; i < chatModels.length; i++) {
    const vm = chatModels[i];
    const label = `${vm.version}/${vm.model}`;
    try {
      const response = await callGemini(apiKey, vm, {
        contents,
        generationConfig: { temperature: 0.8, maxOutputTokens: 2048 },
      }, 20000);

      if (response.status === 403) {
        // Invalid key — no point trying other models
        throw new Error("Invalid Gemini API key (403). Please check your key in API Settings.");
      }

      if (response.status === 429) {
        console.warn(`[BACKEND] ⚠️  Chat model ${label} rate-limited (429). Trying next model...`);
        // Brief pause before trying next model
        if (i < chatModels.length - 1) await sleep(500);
        continue; // ← KEY FIX: was incorrectly throwing instead of continuing
      }

      if (response.status === 404) {
        console.warn(`[BACKEND] ⚠️  Chat model ${label} not found (404). Trying next model...`);
        continue;
      }

      if (!response.ok) {
        const errText = await response.text();
        console.warn(`[BACKEND] ⚠️  Chat model ${label} returned ${response.status}. Trying next...`);
        if (i < chatModels.length - 1) continue;
        throw new Error(`Gemini API error ${response.status}: ${errText.slice(0, 200)}`);
      }

      const result = await response.json();
      const text = result.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        const reason = result.candidates?.[0]?.finishReason;
        console.warn(`[BACKEND] ⚠️  Chat model ${label} returned empty text. Reason: ${reason}`);
        continue;
      }

      console.log(`[BACKEND] ✅ Chat response from ${label}`);
      return text;

    } catch (err) {
      if (err.name === "TimeoutError") {
        console.warn(`[BACKEND] ⏱️  Chat model ${label} timed out. Trying next...`);
        continue;
      }
      // Re-throw only truly fatal errors (403 invalid key, etc.)
      if (err.message.includes("403") || err.message.includes("Invalid Gemini API key")) {
        throw err;
      }
      // For other errors, try next model
      console.warn(`[BACKEND] ⚠️  Chat model ${label} error: ${err.message}. Trying next...`);
      if (i < chatModels.length - 1) continue;
      throw err;
    }
  }

  throw new Error("All Gemini models are currently rate-limited. Please wait 1-2 minutes and try again, or switch to Mistral in API Settings.");
}


// ─── Comprehensive Local Fallback Curriculum ────────────────────────────────
// Generated when Gemini is completely unavailable (no key, quota, network failure).
// Follows the W3Schools learning style: step-by-step, example-heavy, progressive.

function generateFallbackCurriculum(data) {
  const skill = data?.skill || "Web Development";
  const level = data?.currentLevel || "Beginner";
  const goal = data?.goal || "Build real-world projects";
  const timeline = data?.completionTime || "8 weeks";

  console.log(`[BACKEND] 🔧 Fallback engine: "${skill}" [${level}] → "${goal}" in ${timeline}`);

  return {
    title: `${skill} Complete Learning Path`,
    description: `A comprehensive, structured learning path to master ${skill} and ${goal} within ${timeline}. Designed for ${level} learners with a hands-on, example-driven approach.`,
    isFallback: true,
    modules: [
      {
        id: "module-1-foundations",
        module: `${skill} Fundamentals`,
        icon: "🧠",
        lessons: [
          {
            title: `Introduction to ${skill}`,
            duration: "20 min",
            docContent: {
              intro: `${skill} is a cornerstone of modern software development. In this lesson, you will understand what it is, why it matters, and how it fits into the broader developer ecosystem.`,
              sections: [
                { heading: "What is it and why learn it?", body: `${skill} powers modern applications at every scale. Understanding it deeply enables you to ${goal}. This lesson gives you a mental model of the entire skill landscape before diving into specifics.` },
                { heading: "Core Mental Model", body: "Every complex skill is built from simple, composable building blocks. Identify the 3-5 core concepts that 80% of real-world usage depends on. Everything else is variation or optimization of these fundamentals." },
                { heading: "Try It Yourself", body: `Open your terminal or browser console. Write a simple 'hello world' equivalent. Confirm your environment works. The fastest way to learn is by doing — even before fully understanding.` },
                { heading: "Common Mistakes Beginners Make", body: "Beginners often skip fundamentals in a rush to build 'real' things. This leads to fragile code and gaps in understanding. Follow the curriculum in order — each module unlocks the next level of capability." }
              ],
              resources: ["Official Documentation", "MDN Web Docs (if web-related)", "FreeCodeCamp Guide", "YouTube: Traversy Media"]
            },
            videoUrl: "https://www.youtube.com/embed/UB1O30fR-EE",
            toc: ["Introduction", "What is it and why learn it?", "Core Mental Model", "Try It Yourself", "Common Mistakes", "Resources"]
          },
          {
            title: "Setting Up Your Development Environment",
            duration: "15 min",
            docContent: {
              intro: "A properly configured development environment is your workshop. Spending time on this now prevents hours of debugging later. This lesson sets you up for maximum productivity.",
              sections: [
                { heading: "Installing Core Tools", body: "Install the runtime, package manager, and VS Code. Add extensions: syntax highlighting, linting, auto-formatting (Prettier), and IntelliSense. Configure auto-save and format-on-save." },
                { heading: "Project Structure Conventions", body: "Follow the industry-standard directory layout. Separate source code from config files. Use meaningful folder names: /src, /components, /utils, /tests. A clean structure is readable code." },
                { heading: "Version Control From Day One", body: "Initialize a Git repository before writing your first line of code. Commit early and often. Use descriptive commit messages. This becomes a habit that separates professionals from beginners." }
              ],
              resources: ["VS Code Docs", "Git Documentation", "Node.js / Python / relevant runtime docs"]
            },
            videoUrl: "https://www.youtube.com/embed/UB1O30fR-EE",
            toc: ["Introduction", "Installing Core Tools", "Project Structure", "Version Control", "Resources"]
          }
        ],
        projects: [
          {
            id: "p-foundations-1",
            title: `${skill} Starter Project`,
            description: `Set up your first ${skill} project from scratch, write a minimal working implementation, and push it to GitHub. This proves your environment works and creates your first portfolio entry.`,
            difficulty: "Easy",
            outcome: `Confirmed working dev environment, first GitHub commit, and familiarity with project structure.`,
            guide: "1. Create a new directory and initialize Git.\n2. Set up the project with standard tooling.\n3. Write a minimal 'Hello World' equivalent.\n4. Run and verify output.\n5. Create a GitHub repo and push your code.\n6. Write a proper README.md."
          }
        ]
      },
      {
        id: "module-2-core",
        module: "Core Concepts & Syntax",
        icon: "⚙️",
        lessons: [
          {
            title: "Variables, Data Types & Operators",
            duration: "25 min",
            docContent: {
              intro: "Data is the raw material of every program. Understanding how to declare, type, and manipulate data is the foundation everything else builds upon.",
              sections: [
                { heading: "Primitive Data Types", body: "Every language has primitive types: strings (text), numbers (integers and floats), booleans (true/false), and null/undefined values. Learn which type to use for each situation and the performance implications of each." },
                { heading: "Variables and Constants", body: "Use `const` by default — only use `let` when you know the value will change. Never use `var` in modern code. Meaningful variable names are the most important form of documentation." },
                { heading: "Operators and Expressions", body: "Arithmetic (+, -, *, /), comparison (===, !==, >, <), and logical (&&, ||, !) operators let you compute values and make decisions. Understand operator precedence and use parentheses to make intent clear." },
                { heading: "Type Coercion and Gotchas", body: "Dynamically-typed languages silently convert types. Know when this happens: `'5' + 3 = '53'` (string concatenation) vs `'5' - 3 = 2` (numeric subtraction). Use strict equality `===` to avoid surprises." }
              ],
              resources: ["Language Reference: Data Types", "javascript.info/variables", "Type System Documentation"]
            },
            videoUrl: "https://www.youtube.com/embed/UB1O30fR-EE",
            toc: ["Introduction", "Primitive Types", "Variables & Constants", "Operators", "Type Coercion", "Resources"]
          },
          {
            title: "Control Flow: Conditions & Loops",
            duration: "25 min",
            docContent: {
              intro: "Control flow is how a program makes decisions and repeats work. Without it, every program would be a list of instructions that runs top-to-bottom exactly once.",
              sections: [
                { heading: "Conditional Statements", body: "if/else lets your program branch based on a condition. `else if` chains multiple conditions. The ternary operator `condition ? valueIfTrue : valueIfFalse` is excellent for simple inline conditions. Switch statements handle multiple fixed values cleanly." },
                { heading: "Loops and Iteration", body: "for loops iterate a known number of times. while loops continue until a condition is false. for...of loops iterate over arrays. for...in loops iterate over object keys. Choose the right loop for the data you have." },
                { heading: "Array Iteration Methods", body: ".map() transforms every element. .filter() returns elements that pass a test. .reduce() aggregates an array into a single value. .forEach() iterates for side effects. These four methods replace 90% of for loops in modern code." },
                { heading: "Early Return and Guard Clauses", body: "Instead of deeply nested if/else, use early returns: `if (!condition) return;`. This flattens nesting, makes code readable, and separates the 'happy path' from error handling." }
              ],
              resources: ["MDN: Control Flow", "javascript.info/ifelse", "Functional Iteration Guide"]
            },
            videoUrl: "https://www.youtube.com/embed/UB1O30fR-EE",
            toc: ["Introduction", "Conditionals", "Loops", "Array Iteration Methods", "Guard Clauses", "Resources"]
          }
        ],
        projects: [
          {
            id: "p-core-1",
            title: "Interactive Quiz App",
            description: "Build a 10-question quiz that tracks score, shows correct/incorrect feedback, and displays a results screen. Uses variables, conditions, and loops.",
            difficulty: "Medium",
            outcome: "Master variables, conditionals, loops, and basic DOM/UI manipulation.",
            guide: "1. Define an array of question objects with question, options, and answer.\n2. Render the current question using the index.\n3. On answer click, check correctness and update score.\n4. Use a loop to advance through questions.\n5. Display final score on completion."
          }
        ]
      },
      {
        id: "module-3-functions",
        module: "Functions & Modules",
        icon: "🔧",
        lessons: [
          {
            title: "Writing Clean, Reusable Functions",
            duration: "22 min",
            docContent: {
              intro: "Functions are the building blocks of maintainable code. A well-designed function does one thing, does it well, and has a name that makes its purpose obvious without reading the body.",
              sections: [
                { heading: "Function Anatomy", body: "A function has a name, parameters (inputs), a body (logic), and a return value (output). Parameters should be named clearly: `getUserById(id)` beats `getUser(x)`. Return values should be predictable and consistent." },
                { heading: "Pure Functions", body: "A pure function always returns the same output for the same input and causes no side effects. Pure functions are easy to test, debug, and reason about. Strive to make most of your functions pure." },
                { heading: "Arrow Functions and Closures", body: "Arrow functions (`const fn = () => {}`) are concise and capture `this` from the surrounding scope. Closures let inner functions access outer variables — this is how module patterns and factory functions work." },
                { heading: "Module System: Import & Export", body: "Break code into focused files. Use named exports for utilities, default exports for main components. Import only what you need. Circular dependencies are a code smell — restructure to fix them." }
              ],
              resources: ["Clean Code by Robert Martin", "javascript.info/function-basics", "Module System Docs"]
            },
            videoUrl: "https://www.youtube.com/embed/UB1O30fR-EE",
            toc: ["Introduction", "Function Anatomy", "Pure Functions", "Arrow Functions & Closures", "Module System", "Resources"]
          }
        ],
        projects: [
          {
            id: "p-functions-1",
            title: "Utility Library with Unit Tests",
            description: "Build a reusable utility library with 6 pure functions (e.g., slugify, formatDate, truncate, groupBy, debounce, clamp). Write unit tests for each.",
            difficulty: "Medium",
            outcome: "Practice writing clean, single-responsibility, testable pure functions.",
            guide: "1. Define your 6 utility functions.\n2. Export them as named exports.\n3. Write a test file that imports each function.\n4. Test 3 cases per function: normal, edge case, error case.\n5. Document each function with JSDoc."
          }
        ]
      },
      {
        id: "module-4-async",
        module: "Async Programming & APIs",
        icon: "🌐",
        lessons: [
          {
            title: "Async/Await, Promises & Fetch",
            duration: "30 min",
            docContent: {
              intro: "Modern applications are asynchronous by nature. Network requests, file reads, and timers don't block the main thread. Mastering async patterns is essential for building responsive, production applications.",
              sections: [
                { heading: "The Event Loop Mental Model", body: "JavaScript is single-threaded but non-blocking. The event loop processes callbacks when the call stack is empty. Understanding this prevents 90% of async bugs. Visualize it: synchronous code runs first, then async callbacks queue up." },
                { heading: "Promises", body: "A Promise represents a value that will be available in the future. `.then()` handles success, `.catch()` handles errors, `.finally()` always runs. Chain promises for sequential async operations. `Promise.all()` runs multiple promises in parallel." },
                { heading: "Async/Await", body: "Async/await is syntactic sugar over Promises. Mark a function `async`, then `await` any Promise inside it. Always wrap in `try/catch` for error handling. Avoid `await` inside loops — use `Promise.all()` for parallel execution instead." },
                { heading: "Fetch API and REST", body: "The Fetch API makes HTTP requests. Always check `response.ok` before parsing. Send JSON with `Content-Type: application/json` and `JSON.stringify()`. Handle network failures, timeouts, and non-2xx responses explicitly." }
              ],
              resources: ["javascript.info/async", "MDN: Fetch API", "REST API Best Practices", "Promises Deep Dive"]
            },
            videoUrl: "https://www.youtube.com/embed/UB1O30fR-EE",
            toc: ["Introduction", "Event Loop", "Promises", "Async/Await", "Fetch & REST", "Resources"]
          }
        ],
        projects: [
          {
            id: "p-async-1",
            title: "Live Weather Dashboard",
            description: "Build a weather dashboard that fetches real-time data from a public API (Open-Meteo, free/no key), displays current conditions, a 7-day forecast, and handles loading and error states.",
            difficulty: "Medium",
            outcome: "Master async/await, Fetch API, error handling, and dynamic UI updates from live data.",
            guide: "1. Get the user's city name via input.\n2. Geocode city → lat/long using Open-Meteo geocoding API.\n3. Fetch weather data using the coordinates.\n4. Render current temperature, weather code, and 7-day forecast.\n5. Add loading spinner and error state handling."
          }
        ]
      },
      {
        id: "module-5-data",
        module: "Data Structures & Algorithms",
        icon: "📊",
        lessons: [
          {
            title: "Arrays, Objects & Data Manipulation",
            duration: "28 min",
            docContent: {
              intro: "Real-world data is messy: deeply nested, inconsistently formatted, and large. Mastering data manipulation patterns is what separates junior developers from seniors.",
              sections: [
                { heading: "Arrays In Depth", body: "Beyond .map()/.filter()/.reduce(): learn .flat(), .flatMap(), .sort() (with comparator), .splice() vs .slice(), and destructuring. Arrays are reference types — avoid mutating them directly; prefer spreading: `[...arr, newItem]`." },
                { heading: "Objects In Depth", body: "Object destructuring, rest/spread operators, Object.keys(), Object.values(), Object.entries(), and Object.fromEntries() are your daily tools. Learn how to safely access nested properties: `obj?.deeply?.nested?.value`." },
                { heading: "Transforming Data", body: "Most API responses need transformation before rendering. Learn to: filter nulls, normalize nested arrays, group by key, sort by multiple fields, and de-duplicate arrays. Practice these on real JSON datasets." },
                { heading: "Sets and Maps", body: "Set: a collection of unique values — perfect for deduplication and membership checks. Map: key-value pairs where keys can be any type — better than plain objects for dynamic collections. Both have O(1) lookup." }
              ],
              resources: ["javascript.info/array-methods", "MDN: Array", "Visualizing Data Structures"]
            },
            videoUrl: "https://www.youtube.com/embed/UB1O30fR-EE",
            toc: ["Introduction", "Arrays In Depth", "Objects In Depth", "Transforming Data", "Sets & Maps", "Resources"]
          }
        ],
        projects: [
          {
            id: "p-data-1",
            title: "GitHub User Explorer",
            description: "Build an app that searches GitHub users via the public API, displays their repos sorted by stars, and filters by language. Includes pagination.",
            difficulty: "Hard",
            outcome: "Master API pagination, data transformation, sorting, filtering, and state management.",
            guide: "1. Build a search input that queries the GitHub Search API.\n2. Display user avatar, bio, and follower count.\n3. Fetch and display user repos sorted by stars.\n4. Add language filter dropdown (populated from fetched data).\n5. Implement pagination for repos (30 per page)."
          }
        ]
      },
      {
        id: "module-6-advanced",
        module: "Advanced Patterns & Best Practices",
        icon: "🚀",
        lessons: [
          {
            title: "Error Handling, Testing & Code Quality",
            duration: "30 min",
            docContent: {
              intro: "The difference between prototype code and production code is robust error handling and test coverage. This lesson teaches the professional practices that employers evaluate in code reviews.",
              sections: [
                { heading: "Comprehensive Error Handling", body: "Every async call, JSON parse, and external API call can fail. Wrap them in try/catch. Create custom Error classes for different failure types. Log errors with context (what failed, with what input). Never swallow errors silently." },
                { heading: "Unit Testing Philosophy", body: "Test behaviour, not implementation. Each test: arrange (set up data), act (call the function), assert (check the result). Test the happy path, edge cases, and error cases. A test file that mirrors your source file structure is easier to navigate." },
                { heading: "Code Review Mindset", body: "Before pushing: Can you understand this code 6 months from now without comments? Are functions named clearly? Are error states handled? Is there duplicate code that should be extracted? Run linting and formatting before every commit." },
                { heading: "Performance Basics", body: "Avoid premature optimization. Profile before optimizing. Common wins: debounce expensive event handlers, memoize pure functions, lazy-load non-critical code, avoid unnecessary re-renders in UI frameworks." }
              ],
              resources: ["Testing Library Docs", "Jest Documentation", "Clean Code Book", "Lighthouse Performance Audit"]
            },
            videoUrl: "https://www.youtube.com/embed/UB1O30fR-EE",
            toc: ["Introduction", "Error Handling", "Unit Testing", "Code Review", "Performance", "Resources"]
          }
        ],
        projects: [
          {
            id: "p-advanced-1",
            title: `Full-Stack ${skill} Capstone`,
            description: `Build a complete, production-quality application that demonstrates mastery of all skills: ${skill} fundamentals, async data fetching, state management, error handling, and a polished UI.`,
            difficulty: "Hard",
            outcome: `A portfolio-ready project demonstrating ${goal}-level competency in ${skill}.`,
            guide: `1. Plan the application: define features, API endpoints, data model.\n2. Build the backend (if applicable) or configure the external APIs.\n3. Build the frontend with proper loading, error, and empty states.\n4. Write tests for all critical paths.\n5. Add a README with setup instructions, screenshots, and live demo link.\n6. Deploy to Vercel or Netlify.\n7. Share on LinkedIn and GitHub.`
          }
        ]
      }
    ],
    generatedAt: new Date().toISOString()
  };
}
