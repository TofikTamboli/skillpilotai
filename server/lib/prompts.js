/**
 * Trusted resource seed library — real, verified URLs grouped by topic.
 * Injected into the Gemini prompt so AI uses real links instead of hallucinating.
 */
const TRUSTED_RESOURCES = {
  html: [
    { title: "HTML Reference", url: "https://developer.mozilla.org/en-US/docs/Web/HTML", type: "docs", provider: "MDN" },
    { title: "Learn HTML – Full Course", url: "https://www.youtube.com/watch?v=kUMe1FH4CHE", type: "video", provider: "freeCodeCamp" },
    { title: "HTML Tutorial", url: "https://www.w3schools.com/html/", type: "docs", provider: "W3Schools" },
    { title: "HTML Validator", url: "https://validator.w3.org/", type: "practice", provider: "W3C" },
  ],
  css: [
    { title: "CSS Reference", url: "https://developer.mozilla.org/en-US/docs/Web/CSS", type: "docs", provider: "MDN" },
    { title: "CSS Full Course for Beginners", url: "https://www.youtube.com/watch?v=1Rs2ND1ryYc", type: "video", provider: "freeCodeCamp" },
    { title: "Flexbox Froggy — Practice Flexbox", url: "https://flexboxfroggy.com/", type: "practice", provider: "Codepip" },
    { title: "Grid Garden — Practice CSS Grid", url: "https://cssgridgarden.com/", type: "practice", provider: "Codepip" },
    { title: "CSS Tricks — A Complete Guide to Flexbox", url: "https://css-tricks.com/snippets/css/a-guide-to-flexbox/", type: "article", provider: "CSS-Tricks" },
  ],
  javascript: [
    { title: "JavaScript Guide", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide", type: "docs", provider: "MDN" },
    { title: "The Modern JavaScript Tutorial", url: "https://javascript.info/", type: "docs", provider: "javascript.info" },
    { title: "JavaScript Full Course for Beginners", url: "https://www.youtube.com/watch?v=jS4aFq5-91M", type: "video", provider: "freeCodeCamp" },
    { title: "JavaScript30 — 30 Day Vanilla JS Course", url: "https://javascript30.com/", type: "practice", provider: "Wes Bos" },
    { title: "Eloquent JavaScript (Free Book)", url: "https://eloquentjavascript.net/", type: "docs", provider: "Marijn Haverbeke" },
  ],
  react: [
    { title: "React Official Documentation", url: "https://react.dev/", type: "docs", provider: "React" },
    { title: "React Tutorial for Beginners", url: "https://www.youtube.com/watch?v=SqcY0GlETPk", type: "video", provider: "Programming with Mosh" },
    { title: "Full React Course 2024", url: "https://www.youtube.com/watch?v=bMknfKXIFA8", type: "video", provider: "freeCodeCamp" },
    { title: "React Hooks Reference", url: "https://react.dev/reference/react", type: "docs", provider: "React" },
  ],
  nodejs: [
    { title: "Node.js Official Documentation", url: "https://nodejs.org/en/docs", type: "docs", provider: "Node.js" },
    { title: "Node.js Full Course", url: "https://www.youtube.com/watch?v=Oe421EPjeBE", type: "video", provider: "freeCodeCamp" },
    { title: "Express.js Routing Guide", url: "https://expressjs.com/en/guide/routing.html", type: "docs", provider: "Express.js" },
  ],
  python: [
    { title: "Python Official Documentation", url: "https://docs.python.org/3/", type: "docs", provider: "Python.org" },
    { title: "Python for Beginners – Full Course", url: "https://www.youtube.com/watch?v=rfscVS0vtbw", type: "video", provider: "freeCodeCamp" },
    { title: "Real Python Tutorials", url: "https://realpython.com/", type: "article", provider: "Real Python" },
    { title: "Python Exercises", url: "https://www.hackerrank.com/domains/python", type: "practice", provider: "HackerRank" },
  ],
  typescript: [
    { title: "TypeScript Official Documentation", url: "https://www.typescriptlang.org/docs/", type: "docs", provider: "TypeScript" },
    { title: "TypeScript Course for Beginners", url: "https://www.youtube.com/watch?v=30LWjhZzg50", type: "video", provider: "freeCodeCamp" },
    { title: "TypeScript Deep Dive (Free Book)", url: "https://basarat.gitbook.io/typescript/", type: "docs", provider: "Basarat Ali Syed" },
  ],
  git: [
    { title: "Git Official Documentation", url: "https://git-scm.com/doc", type: "docs", provider: "Git" },
    { title: "GitHub Skills — Interactive Courses", url: "https://skills.github.com/", type: "practice", provider: "GitHub" },
    { title: "Learn Git Branching — Interactive", url: "https://learngitbranching.js.org/", type: "practice", provider: "Interactive" },
    { title: "Git & GitHub Crash Course", url: "https://www.youtube.com/watch?v=RGOj5yH7evk", type: "video", provider: "freeCodeCamp" },
  ],
  general: [
    { title: "The Odin Project — Free Full-Stack Curriculum", url: "https://www.theodinproject.com/", type: "practice", provider: "The Odin Project" },
    { title: "freeCodeCamp — Free Certifications", url: "https://www.freecodecamp.org/", type: "practice", provider: "freeCodeCamp" },
    { title: "Frontend Mentor — Real Projects", url: "https://www.frontendmentor.io/", type: "practice", provider: "Frontend Mentor" },
    { title: "MDN Web Docs", url: "https://developer.mozilla.org/", type: "docs", provider: "MDN" },
    { title: "roadmap.sh — Developer Roadmaps", url: "https://roadmap.sh/", type: "article", provider: "roadmap.sh" },
    { title: "LeetCode — Algorithm Practice", url: "https://leetcode.com/", type: "practice", provider: "LeetCode" },
  ]
};

function getSeedResources(skill) {
  const s = skill.toLowerCase();
  const resources = [...TRUSTED_RESOURCES.general];
  if (s.includes("html")) resources.push(...TRUSTED_RESOURCES.html);
  if (s.includes("css")) resources.push(...TRUSTED_RESOURCES.css);
  if (s.includes("javascript") || s.includes(" js")) resources.push(...TRUSTED_RESOURCES.javascript);
  if (s.includes("react")) resources.push(...TRUSTED_RESOURCES.react);
  if (s.includes("node") || s.includes("express") || s.includes("backend")) resources.push(...TRUSTED_RESOURCES.nodejs);
  if (s.includes("python")) resources.push(...TRUSTED_RESOURCES.python);
  if (s.includes("typescript") || s.includes(" ts")) resources.push(...TRUSTED_RESOURCES.typescript);
  if (s.includes("git") || s.includes("github")) resources.push(...TRUSTED_RESOURCES.git);
  if (s.includes("full stack") || s.includes("fullstack") || s.includes("web dev")) {
    resources.push(...TRUSTED_RESOURCES.html, ...TRUSTED_RESOURCES.css, ...TRUSTED_RESOURCES.javascript);
  }
  const seen = new Set();
  return resources.filter(r => { if (seen.has(r.url)) return false; seen.add(r.url); return true; }).slice(0, 10);
}

export function getCurriculumPrompt(onboardingData, tavilyResources = []) {
  const {
    skill,
    currentLevel = "Beginner",
    goal = "Master the skill and build real projects",
    completionTime = "8 weeks",
    dailyStudyTime = "1-2 hours",
    learningStyle = "hands-on and visual",
    contentPreference = []
  } = onboardingData;

  const formats = contentPreference.length > 0 ? contentPreference.join(", ") : "video, reading, and hands-on projects";
  const seedResources = getSeedResources(skill);
  const seedJSON = JSON.stringify(seedResources.slice(0, 8), null, 2);
  const tavilySection = tavilyResources.length > 0
    ? `\nADDITIONAL REAL RESOURCES FROM LIVE WEB SEARCH:\n${tavilyResources.map(r => `- ${r.title}: ${r.url}`).join("\n")}`
    : "";

  return `You are an elite curriculum architect for a premium developer education platform. Write curriculum content in the exact style of The Odin Project — friendly, mentor-like, extremely detailed, educational, encouraging, and highly practical.

STUDENT PROFILE:
- Topic/Domain: ${skill}
- Level: ${currentLevel}
- Goal: ${goal}

REAL RESOURCE URLS TO USE (you MUST use these exact URLs in your output):
${seedJSON}
${tavilySection}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
WRITING STYLE RULES — FOLLOW EXACTLY:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. WRITE LIKE A HUMAN MENTOR: Use storytelling, real-world analogies, and an encouraging tone. Break down complex topics into digestible analogies.
2. EXTREME DEPTH (2000+ WORDS PER TOPIC): The content MUST be long-form and comprehensive. Each section body must be incredibly detailed, explaining the "Why", the "How", and the "Under the Hood". Do not write short summaries.
3. HIGHLIGHT KEYWORDS: Every time you introduce a technical term or important concept, wrap it in markdown bolding (e.g., **state management**, **DOM**, **Data Science**).
4. VISUAL CALLOUTS: You must use these exact formats in your section bodies to create visual boxes:
   - "Important: [message]" (for critical concepts)
   - "Tip: [message]" (for best practices)
   - "Warning: [message]" (for common beginner mistakes)
5. PROGRESSION FLOW: Intro → Core Concepts → Examples → Hands-on Practice → Assignments → Knowledge Check → Mini Project.

━━━━━━━━━━━━━━━━━━━━━
EXACT JSON SCHEMA:
━━━━━━━━━━━━━━━━━━━━━
{
  "title": "${skill} Complete Learning Path",
  "description": "A comprehensive ${currentLevel}-to-advanced path to ${goal}.",
  "difficulty": "${currentLevel}",
  "estimatedTime": "${completionTime}",
  "modules": [
    {
      "id": "unique-kebab-id",
      "module": "Module Name",
      "icon": "single emoji",
      "description": "One sentence describing this module.",
      "lessons": [
        {
          "title": "Lesson Title",
          "duration": "45 min",
          "difficulty": "Beginner/Intermediate/Advanced",
          "prerequisites": "None or previous lesson name",
          "objectives": [
            "Understand what X is and why every developer needs to know it",
            "Build a working example that uses X"
          ],
          "docContent": {
            "intro": "Write a 3-4 paragraph friendly, storytelling introduction. Explain WHAT this is and WHERE it is used in the real world (e.g., 'When you open Netflix and see movie recommendations, you are interacting with Data Science...'). Make it engaging.",
            "whyMatters": "Write detailed paragraphs explaining why this topic is practically important for a ${currentLevel} learner. Mention industry usage, career benefits, and developer workflows.",
            "overview": [
              "Key concept or technology 1",
              "Key concept or technology 2"
            ],
            "sections": [
              {
                "heading": "Section Heading",
                "body": "Write extremely deep, long-form content here (aim for massive detail, connecting concepts together). Include bold **keywords**. Provide rich code examples wrapped in triple backticks. Explain the code line-by-line. Explicitly include 'Warning: [mistake]' or 'Tip: [advice]' directly in this text to generate callout boxes."
              }
            ],
            "assignment": {
              "intro": "Now that you have learned the theory, it is time to solidify your understanding with hands-on practice.",
              "tasks": [
                "Research 3 real-world applications of **[Topic]**.",
                "Install X on your system following the official docs.",
                "Create your first project and print a simple message."
              ]
            },
            "knowledgeCheck": [
              "What is [topic] and how would you explain it to a complete beginner?",
              "Why should beginners focus on fundamentals first?"
            ],
            "miniProject": {
              "title": "Build a [Small Thing]",
              "description": "Build a simple X that does Y.",
              "steps": [
                "1. Load data",
                "2. Calculate X",
                "3. Display Y"
              ]
            },
            "resources": [
              {
                "title": "Resource Title",
                "url": "https://actual-working-url.com",
                "type": "docs",
                "provider": "MDN"
              }
            ]
          },
          "videoUrl": "",
          "toc": ["Introduction", "Why This Matters", "Lesson Overview", "Section 1", "Assignment", "Knowledge Check", "Mini Project", "Resources"]
        }
      ],
      "projects": [
        {
          "id": "module-project-id",
          "title": "Module Capstone Project",
          "description": "What to build and why it reinforces this module.",
          "difficulty": "Intermediate",
          "outcome": "Portfolio piece demonstrating X.",
          "guide": "1. Do this\\n2. Do that"
        }
      ]
    }
  ]
}

CRITICAL: Return ONLY raw JSON. No markdown wrappers. Make the content as long and detailed as possible while remaining valid JSON.
`;
}
