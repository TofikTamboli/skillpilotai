import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import express from 'express';
import cors from 'cors';
import { Mistral } from '@mistralai/mistralai';

// Load .env then .env.local
dotenv.config();
const localEnv = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(localEnv)) {
  const parsed = dotenv.parse(fs.readFileSync(localEnv));
  for (const k in parsed) process.env[k] = parsed[k];
  console.log('[SERVER] Loaded .env.local');
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ─── Keys ─────────────────────────────────────────────────────────────────────

const DEFAULT_TAVILY_KEY  = process.env.TAVILY_API_KEY   || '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';
const DEFAULT_SERPER_KEY  = process.env.SERPER_API_KEY   || '60738fce452a865368332321d9507edde21c5b1a';
// Three Gemini keys for rotation (primary AQ. format + AIza backups)
const DEFAULT_GEMINI_KEY  = process.env.GEMINI_API_KEY   || '';
const DEFAULT_GEMINI_KEY2 = process.env.GEMINI_API_KEY_2 || 'AIzaSyAh53oA7rpoFQwi6ntP7JgXlNkgnlIC-V8';
const DEFAULT_GEMINI_KEY3 = process.env.GEMINI_API_KEY_3 || 'AIzaSyCPljK7wwdDug1nLVB_BrAa_qGsZfeQtuk';

function isValidKey(key) {
  if (!key) return false;
  const k = key.trim();
  if (k.length < 10) return false;
  if (k === 'undefined' || k === 'null') return false;
  if (k.includes('MY_') || k.includes('TODO')) return false;
  // Accept both classic AIza... format AND new AQ. format (June 2026+)
  return k.startsWith('AIza') || k.startsWith('AQ.') || k.length > 20;
}

// ─── Gemini ───────────────────────────────────────────────────────────────────

async function callGemini(apiKey, prompt, jsonMode = false) {
  // ── Models confirmed working with AQ. key (tested June 2026) ──────────────────
  // DISCONTINUED (June 1 2026): gemini-2.0-flash-001, gemini-2.0-flash-lite-001
  // WORKS:  gemini-2.5-flash-lite (200 STOP)
  //         gemini-3.1-flash-lite (200 STOP) ← Google's recommended replacement
  //         gemini-2.5-flash      (works with AIza keys, 400 with AQ. keys)
  const models = [
    'gemini-3.1-flash-lite', // ✅ Google's recommended replacement for 2.0-flash
    'gemini-2.5-flash-lite', // ✅ Lightweight, fast, works with AQ. key
    'gemini-2.5-flash',      // ✅ Best quality — works with AIza keys
    'gemini-2.0-flash',      // ⚠ May be rate-limited on free tier
  ];

  // Rotate across all three keys — try each model per key before moving to next key
  const keysToTry = [apiKey, DEFAULT_GEMINI_KEY2, DEFAULT_GEMINI_KEY3].filter(
    (k, i, arr) => isValidKey(k) && arr.indexOf(k) === i // valid + deduplicated
  );

  for (const key of keysToTry) {
    for (const model of models) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;

        const generationConfig = { temperature: 0.3, maxOutputTokens: 8192 };
        if (jsonMode) generationConfig.responseMimeType = 'application/json';
        // Disable thinking budget — prevents token consumption causing MAX_TOKENS truncation
        generationConfig.thinkingConfig = { thinkingBudget: 0 };

        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig }),
        });

        if (response.status === 429) {
          console.warn(`[GEMINI] ⚠ Rate limit — key ...${key.slice(-6)} / ${model}, trying next...`);
          continue;
        }
        if (response.status === 404) {
          console.warn(`[GEMINI] ⚠ ${model} not found, skipping...`);
          continue;
        }
        if (response.status === 400) {
          // Some models reject thinkingConfig — retry without it
          const errText = await response.text();
          if (errText.includes('thinkingConfig') || errText.includes('thinking_config')) {
            console.warn(`[GEMINI] ⚠ ${model} does not support thinkingConfig, retrying without it...`);
            const genConfigNoThinking = { temperature: 0.3, maxOutputTokens: 8192 };
            if (jsonMode) genConfigNoThinking.responseMimeType = 'application/json';
            const r2 = await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: genConfigNoThinking }),
            });
            if (!r2.ok) { console.warn(`[GEMINI] ✖ ${model} retry also failed ${r2.status}`); continue; }
            const d2 = await r2.json();
            const t2 = d2?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const fr2 = d2?.candidates?.[0]?.finishReason;
            if (fr2 === 'MAX_TOKENS') { console.warn(`[GEMINI] ✖ ${model} MAX_TOKENS on retry`); continue; }
            if (t2) { console.log(`[GEMINI] ✅ key ...${key.slice(-6)} / ${model} (no-thinking, ${fr2})`); return t2; }
          } else {
            console.warn(`[GEMINI] ✖ ${model} HTTP 400:`, errText.slice(0, 200));
          }
          continue;
        }
        if (!response.ok) {
          const errText = await response.text();
          console.warn(`[GEMINI] ✖ ${model} HTTP ${response.status}:`, errText.slice(0, 200));
          continue;
        }

        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const finishReason = data?.candidates?.[0]?.finishReason;

        if (finishReason === 'MAX_TOKENS') {
          console.warn(`[GEMINI] ✖ ${model} hit MAX_TOKENS — truncated, trying next`);
          continue;
        }
        if (text) {
          console.log(`[GEMINI] ✅ key ...${key.slice(-6)} / ${model} (${finishReason})`);
          return text;
        }
        console.warn(`[GEMINI] ⚠ ${model} returned empty text`);
      } catch (e) {
        console.warn(`[GEMINI] ✖ ${model} threw: ${e.message}`);
      }
    }
  }

  throw new Error('All Gemini API keys and models failed or are rate-limited. Please wait 1-2 minutes and try again.');
}

function extractJSON(raw) {
  if (!raw) return null;
  const s = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();

  // Find balanced JSON block, correctly handling strings (skip { } inside quotes)
  const findBlock = (str, open, close) => {
    const start = str.indexOf(open);
    if (start === -1) return null;
    let depth = 0, inStr = false, escape = false;
    for (let i = start; i < str.length; i++) {
      const c = str[i];
      if (escape) { escape = false; continue; }
      if (c === '\\' && inStr) { escape = true; continue; }
      if (c === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (c === open) depth++;
      else if (c === close) { depth--; if (depth === 0) { try { return JSON.parse(str.slice(start, i + 1)); } catch (_) { return null; } } }
    }
    return null;
  };

  return findBlock(s, '{', '}') || findBlock(s, '[', ']') || null;
}

// ─── Search ───────────────────────────────────────────────────────────────────

async function webSearch(query, tavilyKey, serperKey) {
  const tKey = isValidKey(tavilyKey) ? tavilyKey : DEFAULT_TAVILY_KEY;
  const sKey = isValidKey(serperKey) ? serperKey : DEFAULT_SERPER_KEY;
  if (isValidKey(tKey)) {
    try {
      const r = await fetch('https://api.tavily.com/search', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ api_key: tKey, query, search_depth: 'advanced', max_results: 5 }),
      });
      if (r.ok) { const d = await r.json(); return d.results || []; }
    } catch (_) {}
  }
  if (isValidKey(sKey)) {
    try {
      const r = await fetch('https://google.serper.dev/search', {
        method: 'POST', headers: { 'X-API-KEY': sKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: query }),
      });
      if (r.ok) { const d = await r.json(); return (d.organic || []).map(x => ({ title: x.title, url: x.link, content: x.snippet })); }
    } catch (_) {}
  }
  return [];
}

function extractProvider(url) {
  try { const p = new URL(url).hostname.replace('www.', '').split('.'); return p[0].replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()); } catch { return 'Reference'; }
}

// ─── Curated verified YouTube embeds ─────────────────────────────────────────
// These IDs are from freeCodeCamp/Fireship and are known to be embeddable.

const VIDEO_LIBRARY = {
  // ─── Java / JVM
  java:         'grEKMHGYyns', // freeCodeCamp - Java Full Course
  spring:       'vtPkZShrvXQ', // freeCodeCamp - Spring Boot
  kotlin:       'F9UC9DY-vIU', // freeCodeCamp - Kotlin

  // ─── Web Fundamentals
  html:         'mU6anWqZJcc',
  css:          'OEV8gMkCHXQ',
  javascript:   'jS5bxHA_RDQ',
  js:           'PkZNo7MFNFg',
  typescript:   'SpwzRDn72C0',

  // ─── Frontend Frameworks
  react:        'bMknfKXIFA8',
  nextjs:       'KjY94sAKLlw',
  vue:          'FXpIoQ_rT_c',
  angular:      '3dHNOWTI7H8',

  // ─── Backend
  nodejs:       'Oe421EPjeBE',
  express:      'G8uL0lFFoN0',
  python:       'rfscVS0vtbw',
  django:       'F5mRW0jo-U4',
  flask:        'Z1RJmh_OqeA',
  csharp:       'GhQdlIFylQ8', // freeCodeCamp - C#
  'c#':         'GhQdlIFylQ8',
  cpp:          'vLnPwxZdW4Y', // freeCodeCamp - C++
  'c++':        'vLnPwxZdW4Y',
  rust:         'ygL_xcRfZos', // freeCodeCamp - Rust
  go:           'un6ZyFkL7oc', // freeCodeCamp - Golang
  golang:       'un6ZyFkL7oc',
  php:          'OK_JCtoDkds', // freeCodeCamp - PHP

  // ─── Databases
  sql:          'HXV3zeQKqGY',
  mongodb:      'c2M-rlkkT5o',
  database:     'HXV3zeQKqGY',
  postgresql:   'qw--VYLpxAo', // freeCodeCamp - PostgreSQL

  // ─── DevOps / Tools
  git:          'RGOj5yH7evk',
  docker:       'fqMOX6JJhGo',
  linux:        'sWbUDq4S6Y8',
  kubernetes:   'X48VuDVv0do', // TechWorld - Kubernetes
  aws:          'SOTamWCMDvg', // freeCodeCamp - AWS
  devops:       'j5Zsa_eOXeY', // freeCodeCamp - DevOps

  // ─── Data Science / AI / ML
  python_data:  'LHBE6utzLpA',
  machine_learning: 'NWONeJKn6kc',
  'data science': 'ua-CiDNNj30', // freeCodeCamp - Data Science
  datascience:  'ua-CiDNNj30',
  ai:           'mP6l4EAo949',
  tensorflow:   'tPYj3fFJGjk',
  pytorch:      'Z_ikDlimuhk', // freeCodeCamp - PyTorch
  pandas:       'vmEHCKcTz9Y', // freeCodeCamp - Pandas
  numpy:        'QUT1VHiLmmI', // freeCodeCamp - NumPy

  // ─── Mobile
  react_native: 'obH0Po_A83I',
  flutter:      'VPvVD8t02U8',
  swift:        'comQ1-x2a1Q',
  android:      'fis26HvvDII', // freeCodeCamp - Android

  // ─── Cybersecurity
  cybersecurity:'inWWhr5tnEA',
  networking:   'qiQR5rTSshw',
  ethical_hacking:'3Kq1MIfTWCE',
  security:     'inWWhr5tnEA',

  // ─── Blockchain / Web3
  blockchain:   'gyMwXuJrbLo',
  solidity:     'ipwxYa-F1uY',
  web3:         'gyMwXuJrbLo',

  // ─── UI/UX / Design
  figma:        'jwCmIBJ8Jtc',
  'ui/ux':      'jwCmIBJ8Jtc',
  uiux:         'jwCmIBJ8Jtc',
  design:       'jwCmIBJ8Jtc',

  // ─── Misc
  fullstack:    'nu_pCVPKzTk',
  graphql:      'ed8SHL3nKMg',

  // Fallback
  default:      'grEKMHGYyns', // Java - safe general-purpose fallback
};

function getVerifiedVideo(skill = '', moduleTitle = '') {
  const search = `${skill} ${moduleTitle}`.toLowerCase().replace(/[^a-z0-9\s\/]/g, '');
  for (const [key, id] of Object.entries(VIDEO_LIBRARY)) {
    if (key === 'default') continue;
    if (search.includes(key)) return `https://www.youtube.com/embed/${id}`;
  }
  // Fuzzy fallback by first word of skill
  const firstWord = skill.toLowerCase().split(/\s+/)[0];
  const match = Object.entries(VIDEO_LIBRARY).find(([k]) => k !== 'default' && firstWord.includes(k));
  return `https://www.youtube.com/embed/${match ? match[1] : VIDEO_LIBRARY.default}`;
}

function toEmbed(url) {
  if (!url) return null;
  try { const m = url.match(/(?:youtu\.be\/|v=|embed\/)([^#&?]{11})/); return m ? `https://www.youtube.com/embed/${m[1]}` : null; } catch { return null; }
}


// ─── POST /api/generate-curriculum ───────────────────────────────────────────

app.post('/api/generate-curriculum', async (req, res) => {
  const data = req.body;
  const geminiKey = (req.headers['x-gemini-key'] || data?.apiSettings?.geminiApiKey || DEFAULT_GEMINI_KEY).trim();
  const mistralKey = (req.headers['x-mistral-key'] || data?.apiSettings?.mistralApiKey || '').trim();
  const tavilyKey = (req.headers['x-tavily-key'] || data?.apiSettings?.tavilyApiKey || DEFAULT_TAVILY_KEY).trim();
  const serperKey = (req.headers['x-serper-key'] || data?.apiSettings?.serperApiKey || DEFAULT_SERPER_KEY).trim();

  if (!data?.skill) return res.status(400).json({ error: "Missing 'skill'." });
  console.log('\n[SERVER] /api/generate-curriculum ->', data.skill);

  const skill = data.skill;
  const level = data.currentLevel || 'beginner';
  const goal  = data.goal || 'job-ready';

  const prompt = `You are a curriculum architect. Generate a complete, detailed ${skill} learning curriculum.
DO NOT generate HTML, CSS, or Web Development content unless the skill is explicitly HTML, CSS, or Web Development.
The skill is: "${skill}". Every module, lesson, and resource MUST be specifically about ${skill}.

Return a single valid JSON object with this exact structure (no markdown, no extra text):
{
  "title": "${skill} Complete Course",
  "description": "Take a ${level} to ${goal} learning journey in ${skill}.",
  "modules": [
    {
      "id": "module-1",
      "module": "${skill} module name here",
      "icon": "🚀",
      "lessons": [
        {
          "id": "m1-l1",
          "title": "Lesson about ${skill}",
          "duration": "45 min",
          "docContent": {
            "intro": "2-3 sentence intro specific to ${skill}.",
            "sections": [
              {
                "heading": "${skill}-specific section heading",
                "body": "4-6 sentences of educational content about ${skill}. Include code examples with backticks. Use **bold** for key terms. Note: add a tip. Warning: add a common mistake."
              }
            ],
            "resources": [
              { "title": "Official ${skill} Documentation", "url": "https://real-official-docs-url.com", "type": "docs", "provider": "Official" },
              { "title": "${skill} Tutorial Video", "url": "https://www.youtube.com/watch?v=REAL_VIDEO_ID", "type": "video", "provider": "YouTube" }
            ]
          },
          "videoUrl": "https://www.youtube.com/embed/REAL_VIDEO_ID",
          "toc": ["Introduction", "Section 1", "Resources"]
        }
      ],
      "projects": [
        {
          "id": "m1-p1",
          "title": "${skill} Project",
          "description": "Build something real with ${skill}.",
          "difficulty": "Beginner",
          "outcome": "You will know how to apply ${skill} in a real project.",
          "guide": "Step 1: Setup. Step 2: Build. Step 3: Test. Step 4: Deploy."
        }
      ]
    }
  ]
}

STRICT RULES — follow exactly:
1. Generate exactly 4 modules, each with exactly 2 lessons and 1 project.
2. Each lesson has exactly 3 sections in docContent.sections.
3. ALL content must be 100% about "${skill}" — no HTML/CSS/frontend unless skill IS that.
4. Use REAL working URLs for resources:
   - For Java: https://docs.oracle.com/en/java/javase/index.html
   - For Python: https://docs.python.org/3/
   - For JavaScript: https://developer.mozilla.org/en-US/docs/Web/JavaScript
   - For React: https://react.dev
   - For Cybersecurity: https://owasp.org, https://www.sans.org
   - For Data Science: https://scikit-learn.org, https://pandas.pydata.org
   - For other skills: use their official documentation URLs
5. For videoUrl use a real YouTube embed ID relevant to ${skill} (not a placeholder).
6. Resources must have valid https:// URLs, not placeholders like # or example.com.
7. Return ONLY compact JSON, no markdown fences.
8. The "module" field value must describe a ${skill} learning topic, NOT generic web development.`;

  let curriculum = null;

  // Try Gemini with JSON mode
  if (isValidKey(geminiKey)) {
    console.log('[SERVER] Gemini key present, calling API...');
    try {
      const text = await callGemini(geminiKey, prompt, true);
      console.log('[GEMINI] Raw response preview:', text.slice(0, 400));
      curriculum = extractJSON(text);
      if (curriculum) console.log('[SERVER] ✅ Gemini curriculum generated, modules:', curriculum.modules?.length);
      else console.warn('[SERVER] Gemini JSON parse failed — raw was:', text.slice(0, 300));
    } catch (e) { console.warn('[SERVER] Gemini failed:', e.message); }
  }

  // Try Mistral
  if (!curriculum && isValidKey(mistralKey)) {
    try {
      const mistral = new Mistral({ apiKey: mistralKey });
      const r = await mistral.chat.complete({ model: 'mistral-medium-latest', messages: [{ role: 'user', content: prompt + '\n\nJSON only.' }] });
      const text = r.choices?.[0]?.message?.content;
      if (typeof text === 'string') { curriculum = extractJSON(text); if (curriculum) console.log('[SERVER] ✅ Mistral curriculum generated'); }
    } catch (e) { console.warn('[SERVER] Mistral failed:', e.message); }
  }

  if (!curriculum || !Array.isArray(curriculum.modules) || curriculum.modules.length === 0) {
    return res.status(500).json({ error: 'AI could not generate curriculum. Please check your Gemini API key.' });
  }

  // Enrich — always use verified video URLs, never trust AI-generated ones
  const enriched = await Promise.all(curriculum.modules.map(async (mod, i) => {
    const results = await webSearch(`${mod.module} ${skill} tutorial`, tavilyKey, serperKey).catch(() => []);
    const docLinks = results.filter(r => !r.url?.includes('youtu'));

    return {
      ...mod,
      lessons: (mod.lessons || []).map((l, li) => {
        // Always use our curated video library — never AI-generated IDs
        const verifiedVideo = getVerifiedVideo(skill, `${mod.module} ${l.title}`);
        return {
          ...l,
          id: l.id || `m${i+1}-l${li+1}`,
          videoUrl: verifiedVideo,
          docContent: {
            intro: l.docContent?.intro || '',
            sections: l.docContent?.sections || [],
            resources: [
              ...(l.docContent?.resources || []).map(r =>
                typeof r === 'string'
                  ? { title: r, url: '#', type: 'docs', provider: 'Reference' }
                  : r
              ),
              ...docLinks.slice(li*2, li*2+2).map(r => ({
                title: r.title, url: r.url, type: 'article', provider: extractProvider(r.url)
              }))
            ].slice(0, 5)
          }
        };
      }),
      projects: (mod.projects || []).map((p, pi) => ({ ...p, id: p.id || `m${i+1}-p${pi+1}` }))
    };
  }));

  res.json({ ...curriculum, modules: enriched, generatedAt: new Date().toISOString() });
});


// ─── POST /api/search ─────────────────────────────────────────────────────────

app.post('/api/search', async (req, res) => {
  const { query, settings } = req.body;
  const geminiKey = isValidKey(settings?.geminiApiKey) ? settings.geminiApiKey : DEFAULT_GEMINI_KEY;
  const mistralKey = isValidKey(settings?.mistralApiKey) ? settings.mistralApiKey : process.env.MISTRAL_API_KEY;
  if (!query) return res.status(400).json({ success: false, error: 'Query required.' });

  const prompt = `Find the best 5 FREE online courses for "${query}". Use Coursera, edX, YouTube, freeCodeCamp, Khan Academy.
Return ONLY a JSON array (no markdown): [{"title":"...","provider":"...","url":"https://...","description":"...","isFree":true,"rating":"4.5/5"}]`;

  if (isValidKey(geminiKey)) {
    try {
      const text = await callGemini(geminiKey, prompt);
      const m = text.match(/\[[\s\S]*\]/);
      if (m) return res.json({ success: true, courses: JSON.parse(m[0]) });
    } catch (e) { console.warn('Gemini search failed:', e.message); }
  }

  const results = await webSearch(`free courses ${query}`, settings?.tavilyApiKey, settings?.serperApiKey);
  if (isValidKey(mistralKey) && results.length) {
    try {
      const mistral = new Mistral({ apiKey: mistralKey });
      const ctx = results.map(r => `${r.title}: ${r.url}`).join('\n');
      const r = await mistral.chat.complete({ model: 'mistral-medium-latest', messages: [{ role: 'user', content: `${prompt}\n\nContext:\n${ctx}\n\nJSON array only.` }] });
      const text = r.choices?.[0]?.message?.content;
      if (typeof text === 'string') { const m = text.match(/\[[\s\S]*\]/); if (m) return res.json({ success: true, courses: JSON.parse(m[0]) }); }
    } catch (e) { console.warn('Mistral search failed:', e.message); }
  }

  return res.json({ success: false, error: 'Search failed. Please add a Gemini API key.' });
});

// ─── POST /api/roadmap ────────────────────────────────────────────────────────

app.post('/api/roadmap', async (req, res) => {
  const { topic, settings } = req.body;
  const geminiKey = isValidKey(settings?.geminiApiKey) ? settings.geminiApiKey : DEFAULT_GEMINI_KEY;
  const mistralKey = isValidKey(settings?.mistralApiKey) ? settings.mistralApiKey : process.env.MISTRAL_API_KEY;
  if (!topic) return res.status(400).json({ success: false, error: 'Topic required.' });

  const prompt = `Generate a learning roadmap for "${topic}". Return ONLY JSON (no markdown):
{"topic":"${topic}","title":"...","description":"...","totalDuration":"...","steps":[{"step":1,"title":"...","description":"...","resources":[{"title":"...","url":"https://...","type":"course"}]}]}
Include 4-6 steps with 2-3 resources each. Types: course, article, video, project.`;

  if (isValidKey(geminiKey)) {
    try {
      const text = await callGemini(geminiKey, prompt);
      const parsed = extractJSON(text);
      if (parsed) return res.json({ success: true, roadmap: parsed });
    } catch (e) { console.warn('Gemini roadmap failed:', e.message); }
  }

  if (isValidKey(mistralKey)) {
    try {
      const mistral = new Mistral({ apiKey: mistralKey });
      const r = await mistral.chat.complete({ model: 'mistral-medium-latest', messages: [{ role: 'user', content: prompt + '\n\nJSON only.' }] });
      const text = r.choices?.[0]?.message?.content;
      if (typeof text === 'string') { const parsed = extractJSON(text); if (parsed) return res.json({ success: true, roadmap: parsed }); }
    } catch (e) { console.warn('Mistral roadmap failed:', e.message); }
  }

  return res.json({ success: false, error: 'Roadmap generation failed. Please add API keys.' });
});

// ─── POST /api/chat ───────────────────────────────────────────────────────────

app.post('/api/chat', async (req, res) => {
  const { messages } = req.body;
  if (!messages?.length) return res.status(400).json({ error: 'Messages required.' });
  const geminiKey = (req.headers['x-gemini-key'] || req.body?.apiSettings?.geminiApiKey || DEFAULT_GEMINI_KEY).trim();
  const mistralKey = (req.headers['x-mistral-key'] || req.body?.apiSettings?.mistralApiKey || '').trim();

  if (isValidKey(geminiKey)) {
    try {
      const history = messages.map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n');
      const text = await callGemini(geminiKey, `You are a helpful learning assistant. Use markdown.\n\n${history}\nAssistant:`);
      return res.json({ response: text });
    } catch (e) { console.warn('Gemini chat failed:', e.message); }
  }

  if (isValidKey(mistralKey)) {
    try {
      const mistral = new Mistral({ apiKey: mistralKey });
      const r = await mistral.chat.complete({ model: 'mistral-medium-latest', messages: [{ role: 'system', content: 'You are a helpful learning assistant. Use markdown.' }, ...messages.map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content }))] });
      return res.json({ response: r.choices?.[0]?.message?.content || '' });
    } catch (e) { console.warn('Mistral chat failed:', e.message); }
  }

  return res.status(500).json({ error: 'No valid AI provider. Please add API keys.' });
});

// ─── POST /api/suggestions ────────────────────────────────────────────────────

app.post('/api/suggestions', async (req, res) => {
  const { favorites } = req.body;
  if (!favorites?.length) return res.json({ success: false, error: 'No favorites provided.' });
  const topics = favorites.map(f => f.title).slice(0, 3).join(', ');
  const results = await webSearch(`free online courses related to ${topics}`, DEFAULT_TAVILY_KEY).catch(() => []);
  const courses = results.map(r => ({ title: r.title, provider: extractProvider(r.url), url: r.url, description: (r.content || '').slice(0, 300), isFree: true })).filter(c => c.title && c.url).filter(c => !favorites.map(f => f.url).includes(c.url)).slice(0, 6);
  return res.json({ success: true, courses });
});

// ─── Misc ─────────────────────────────────────────────────────────────────────

app.post('/api/save-curriculum', (req, res) => res.json({ success: true }));
app.post('/api/progress', (req, res) => res.json({ success: true }));
app.post('/api/tavily-resources', async (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: 'Query required.' });
  const results = await webSearch(query, DEFAULT_TAVILY_KEY);
  res.json({ resources: results });
});

// ─── Start ────────────────────────────────────────────────────────────────────

const server = app.listen(PORT, () => {
  console.log(`\n[SERVER] ✅ SkillPilot API → http://localhost:${PORT}`);
  console.log(`[SERVER]    Gemini: ${isValidKey(DEFAULT_GEMINI_KEY) ? '✅' : '❌ add GEMINI_API_KEY to .env.local'}`);
  console.log(`[SERVER]    Tavily: ${isValidKey(DEFAULT_TAVILY_KEY) ? '✅' : '❌'}\n`);
});

server.on('error', err => {
  if (err.code === 'EADDRINUSE') console.error(`[SERVER] ❌ Port ${PORT} in use. Run: npx kill-port ${PORT}`);
  else console.error('[SERVER] ❌ Error:', err.message);
  process.exit(1);
});
