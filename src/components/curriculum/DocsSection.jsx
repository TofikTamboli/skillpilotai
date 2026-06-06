import React, { useState, useEffect, useRef } from "react";
import {
  ExternalLink, Copy, Check, ChevronDown, ChevronRight,
  Terminal, Lightbulb, AlertTriangle, BookOpen,
  Video, FileText, Code2, Target, Zap, Star, Play,
  ArrowUpRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// ─── Resource type config ────────────────────────────────────────────────────

const TYPE_CONFIG = {
  docs:     { icon: <BookOpen size={13} />, label: "Docs",    color: "text-blue-400",   bg: "bg-blue-500/10 border-blue-500/20",   hover: "hover:border-blue-400/50 hover:bg-blue-500/15" },
  video:    { icon: <Video size={13} />,    label: "Video",   color: "text-red-400",    bg: "bg-red-500/10 border-red-500/20",     hover: "hover:border-red-400/50 hover:bg-red-500/15" },
  article:  { icon: <FileText size={13} />, label: "Article", color: "text-amber-400",  bg: "bg-amber-500/10 border-amber-500/20", hover: "hover:border-amber-400/50 hover:bg-amber-500/15" },
  practice: { icon: <Target size={13} />,   label: "Practice",color: "text-green-400",  bg: "bg-green-500/10 border-green-500/20", hover: "hover:border-green-400/50 hover:bg-green-500/15" },
  course:   { icon: <Star size={13} />,     label: "Course",  color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20",hover: "hover:border-purple-400/50 hover:bg-purple-500/15" },
};

// ─── Inline markup parser ─────────────────────────────────────────────────────

function parseInline(text) {
  if (!text) return null;
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`"))
      return <code key={i} className="font-mono text-purple-300 bg-purple-500/15 px-1.5 py-0.5 rounded-md text-[0.85em] border border-purple-500/20">{part.slice(1,-1)}</code>;
    if (part.startsWith("**") && part.endsWith("**"))
      return <strong key={i} className="font-bold text-white">{part.slice(2,-2)}</strong>;
    return part;
  });
}

// ─── Copy button ──────────────────────────────────────────────────────────────

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
      className="flex items-center gap-1.5 text-[10px] font-mono text-text-secondary hover:text-green-400 transition-colors cursor-pointer bg-transparent border-none px-2 py-1 rounded-md hover:bg-green-500/10"
    >
      {copied ? <Check size={11} className="text-green-400" /> : <Copy size={11} />}
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

// ─── Code block ───────────────────────────────────────────────────────────────

function CodeBlock({ code, lang = "js" }) {
  return (
    <div className="my-5 rounded-xl overflow-hidden border border-purple-500/20 bg-[#0a0a12] shadow-lg shadow-purple-500/5">
      <div className="flex items-center justify-between px-4 py-2.5 bg-purple-500/10 border-b border-purple-500/20">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
          </div>
          <span className="text-[10px] font-mono text-purple-400/80 uppercase tracking-widest ml-2">{lang}</span>
        </div>
        <CopyBtn text={code} />
      </div>
      <pre className="text-[12.5px] leading-relaxed text-emerald-300/90 font-mono p-5 overflow-x-auto whitespace-pre-wrap">
        <code>{code}</code>
      </pre>
    </div>
  );
}

// ─── Callout boxes ────────────────────────────────────────────────────────────

const CALLOUT = {
  note:     { border: "border-blue-500/25",   bg: "from-blue-500/8 to-blue-500/3",   icon: <Lightbulb size={15} className="text-blue-400 flex-shrink-0 mt-0.5" />,    label: "Note",           labelColor: "text-blue-400" },
  tip:      { border: "border-purple-500/25", bg: "from-purple-500/8 to-purple-500/3",icon: <Zap size={15} className="text-purple-400 flex-shrink-0 mt-0.5" />,         label: "Pro Tip",        labelColor: "text-purple-400" },
  warning:  { border: "border-amber-500/30",  bg: "from-amber-500/10 to-amber-500/5", icon: <AlertTriangle size={15} className="text-amber-400 flex-shrink-0 mt-0.5" />, label: "⚠ Warning",      labelColor: "text-amber-400" },
  try:      { border: "border-green-500/25",  bg: "from-green-500/8 to-green-500/3",  icon: <Play size={15} className="text-green-400 flex-shrink-0 mt-0.5" />,          label: "Try It",         labelColor: "text-green-400" },
  important:{ border: "border-red-500/25",    bg: "from-red-500/8 to-red-500/3",      icon: <AlertTriangle size={15} className="text-red-400 flex-shrink-0 mt-0.5" />,   label: "Important",      labelColor: "text-red-400" },
};

function Callout({ type = "note", children }) {
  const s = CALLOUT[type] || CALLOUT.note;
  return (
    <div className={`my-5 flex gap-3 p-4 rounded-xl border ${s.border} bg-gradient-to-br ${s.bg}`}>
      {s.icon}
      <div>
        <p className={`text-[10px] font-bold font-mono uppercase tracking-widest mb-1.5 ${s.labelColor}`}>{s.label}</p>
        <div className="text-sm text-text-primary leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

// ─── Body renderer ────────────────────────────────────────────────────────────

function BodyRenderer({ body }) {
  if (!body) return null;
  const lines = body.split("\n");
  const els = [];
  let prose = [];
  let i = 0;

  const flush = () => {
    const t = prose.join(" ").trim();
    if (t) els.push(<p key={`p${els.length}`} className="text-[15px] leading-8 text-text-secondary font-sans">{parseInline(t)}</p>);
    prose = [];
  };

  while (i < lines.length) {
    const raw = lines[i]; const t = raw.trim();
    if (t.startsWith("```")) {
      flush();
      const lang = t.replace("```","") || "js"; const code = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) { code.push(lines[i]); i++; }
      els.push(<CodeBlock key={`c${els.length}`} code={code.join("\n")} lang={lang} />);
      i++; continue;
    }
    if (/^(try|try it|try:)/i.test(t)) { flush(); els.push(<Callout key={`cb${els.length}`} type="try">{parseInline(t.replace(/^try(\s*(it|:|\s*))?/i,"").trim()||t)}</Callout>); i++; continue; }
    if (/^(warning|caution|watch out):/i.test(t)) { flush(); els.push(<Callout key={`cb${els.length}`} type="warning">{parseInline(t.replace(/^(warning|caution|watch out):\s*/i,""))}</Callout>); i++; continue; }
    if (/^(note|tip|pro tip|good to know):/i.test(t)) { flush(); els.push(<Callout key={`cb${els.length}`} type="tip">{parseInline(t.replace(/^(note|tip|pro tip|good to know):\s*/i,""))}</Callout>); i++; continue; }
    if (/^(important|crucial):/i.test(t)) { flush(); els.push(<Callout key={`cb${els.length}`} type="important">{parseInline(t.replace(/^(important|crucial):\s*/i,""))}</Callout>); i++; continue; }
    if (t.startsWith("- ") || t.startsWith("• ")) {
      flush();
      const items = [];
      while (i < lines.length && (lines[i].trim().startsWith("- ") || lines[i].trim().startsWith("• "))) {
        items.push(lines[i].trim().replace(/^[-•]\s*/,""));
        i++;
      }
      els.push(
        <ul key={`ul${els.length}`} className="space-y-2 my-3">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-[15px] text-text-secondary leading-7">
              <span className="text-purple-400 font-bold mt-1 flex-shrink-0">▸</span>
              <span>{parseInline(item)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }
    prose.push(raw); i++;
  }
  flush();
  return <div className="space-y-4">{els}</div>;
}

// ─── Section card ─────────────────────────────────────────────────────────────

const SECTION_GRADIENTS = [
  "from-purple-500/10 to-blue-500/5 border-purple-500/20",
  "from-blue-500/10 to-cyan-500/5 border-blue-500/20",
  "from-emerald-500/10 to-teal-500/5 border-emerald-500/20",
  "from-amber-500/10 to-orange-500/5 border-amber-500/20",
];

const SECTION_ACCENT = ["text-purple-400","text-blue-400","text-emerald-400","text-amber-400"];
const SECTION_NUM_BG  = ["bg-purple-500/15 border-purple-500/30","bg-blue-500/15 border-blue-500/30","bg-emerald-500/15 border-emerald-500/30","bg-amber-500/15 border-amber-500/30"];

function SectionCard({ section, idx, total }) {
  const [open, setOpen] = useState(true);
  const grad  = SECTION_GRADIENTS[idx % SECTION_GRADIENTS.length];
  const accent = SECTION_ACCENT[idx % SECTION_ACCENT.length];
  const numBg  = SECTION_NUM_BG[idx % SECTION_NUM_BG.length];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: idx * 0.08 }}
      className={`rounded-2xl border bg-gradient-to-br ${grad} overflow-hidden`}
    >
      {/* Header */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-4 px-6 py-5 text-left cursor-pointer bg-transparent border-none hover:brightness-110 transition-all"
      >
        <span className={`flex-shrink-0 w-9 h-9 rounded-xl border flex items-center justify-center text-xs font-bold font-mono ${numBg} ${accent}`}>
          {String(idx + 1).padStart(2, "0")}
        </span>
        <h3 className={`flex-1 text-lg font-bold font-sans ${accent}`}>
          {parseInline(section.heading)}
        </h3>
        <motion.div animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronRight size={16} className="text-text-secondary/60" />
        </motion.div>
      </button>

      {/* Body */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-6 border-t border-white/5 pt-4">
              <BodyRenderer body={section.body} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Resource card ────────────────────────────────────────────────────────────

function ResourceCard({ resource, idx }) {
  if (typeof resource === "string") {
    return (
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: idx * 0.06 }}
        className="flex items-center gap-3 p-4 rounded-xl border border-border-primary bg-card-secondary/20 hover:bg-card-secondary/40 transition-all"
      >
        <BookOpen size={14} className="text-text-secondary flex-shrink-0" />
        <span className="text-sm text-text-secondary">{resource}</span>
      </motion.div>
    );
  }

  const { title, url, type = "docs", provider } = resource;
  const cfg = TYPE_CONFIG[type] || TYPE_CONFIG.docs;
  const isExternal = url && url !== "#" && url.startsWith("http");

  return (
    <motion.a
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: idx * 0.06 }}
      href={isExternal ? url : "#"}
      target={isExternal ? "_blank" : "_self"}
      rel="noopener noreferrer"
      onClick={e => { if (!isExternal) e.preventDefault(); }}
      className={`group flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 cursor-pointer ${cfg.bg} ${cfg.hover}`}
    >
      <div className={`p-2 rounded-lg bg-black/20 ${cfg.color} flex-shrink-0`}>
        {cfg.icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold truncate transition-colors ${cfg.color}`}>{title}</p>
        {provider && <p className="text-[11px] text-text-secondary/70 font-mono truncate mt-0.5">{provider}</p>}
      </div>
      <div className={`flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-1 rounded-md border ${cfg.bg} ${cfg.color} flex-shrink-0`}>
        {cfg.label}
        <ArrowUpRight size={10} className="opacity-60 group-hover:opacity-100 transition-opacity" />
      </div>
    </motion.a>
  );
}

// ─── Reading progress ─────────────────────────────────────────────────────────

function ReadingProgress({ sections }) {
  const [read, setRead] = useState(new Set([0]));
  const toggle = (i) => {
    setRead(prev => {
      const n = new Set(prev);
      n.has(i) ? n.delete(i) : n.add(i);
      return n;
    });
  };
  const pct = Math.round((read.size / Math.max(sections.length, 1)) * 100);

  return (
    <div className="p-4 rounded-2xl border border-border-primary bg-card-secondary/10 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono text-text-secondary uppercase tracking-wider">Lesson Progress</span>
        <span className="text-[11px] font-mono text-purple-400 font-bold">{pct}%</span>
      </div>
      <div className="h-1.5 bg-card-secondary rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {sections.map((s, i) => (
          <button
            key={i}
            onClick={() => toggle(i)}
            className={`text-[10px] font-mono px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
              read.has(i)
                ? "bg-purple-500/20 border-purple-500/40 text-purple-300"
                : "bg-card-secondary border-border-primary text-text-secondary hover:border-text-secondary/30"
            }`}
          >
            {read.has(i) ? "✓ " : ""}{s.heading?.slice(0, 20) || `Section ${i+1}`}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Main DocsSection ─────────────────────────────────────────────────────────

export function DocsSection({ docContent }) {
  if (!docContent) return (
    <div className="flex items-center justify-center h-40 text-text-secondary text-sm">No content available.</div>
  );

  const { intro, sections = [], resources = [], objectives = [] } = docContent;
  const cleanResources = resources.filter(r => r && (typeof r === "string" || r.title));
  const readMin = Math.max(2, Math.ceil((sections.length * 2) + 1));

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16 text-text-primary">

      {/* ── Hero Intro ─────────────────────────────────────────────────────── */}
      {intro && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-2xl border border-purple-500/25 bg-gradient-to-br from-purple-500/10 via-blue-500/5 to-transparent p-6"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
          <div className="flex items-start gap-4">
            <div className="p-2.5 bg-purple-500/20 rounded-xl flex-shrink-0 mt-0.5">
              <BookOpen size={18} className="text-purple-400" />
            </div>
            <div>
              <p className="text-[10px] font-mono text-purple-400/80 uppercase tracking-widest mb-2">Overview</p>
              <p className="text-[15px] leading-8 text-text-secondary font-sans">{parseInline(intro)}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-purple-500/15">
            <span className="text-[11px] font-mono text-text-secondary/60">📖 ~{readMin} min read</span>
            <span className="text-[11px] font-mono text-text-secondary/60">📚 {sections.length} sections</span>
            {cleanResources.length > 0 && <span className="text-[11px] font-mono text-text-secondary/60">🔗 {cleanResources.length} resources</span>}
          </div>
        </motion.div>
      )}

      {/* ── Learning Objectives ───────────────────────────────────────────── */}
      {objectives.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl border border-green-500/20 bg-green-500/5 p-5"
        >
          <h4 className="text-[11px] font-bold font-mono text-green-400 uppercase tracking-widest flex items-center gap-2 mb-3">
            <Target size={12} /> Learning Objectives
          </h4>
          <ul className="space-y-2">
            {objectives.map((obj, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-text-secondary">
                <span className="text-green-400 font-bold mt-0.5 flex-shrink-0">✓</span>
                {parseInline(obj)}
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {/* ── Progress tracker ──────────────────────────────────────────────── */}
      {sections.length > 1 && <ReadingProgress sections={sections} />}

      {/* ── Content Sections ─────────────────────────────────────────────── */}
      {sections.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <p className="text-[11px] font-mono text-text-secondary uppercase tracking-widest">Content</p>
            <div className="flex-1 h-px bg-border-primary" />
            <span className="text-[10px] font-mono text-text-secondary/50">{sections.length} sections</span>
          </div>
          {sections.map((sec, idx) => (
            <SectionCard key={idx} section={sec} idx={idx} total={sections.length} />
          ))}
        </div>
      )}

      {/* ── Empty sections fallback ───────────────────────────────────────── */}
      {sections.length === 0 && (
        <div className="text-center py-12 text-text-secondary/40 space-y-2">
          <Code2 size={36} className="mx-auto opacity-30" />
          <p className="text-sm font-mono">Content loading...</p>
          <p className="text-xs">AI-generated content will appear here</p>
        </div>
      )}

      {/* ── Resources ────────────────────────────────────────────────────── */}
      {cleanResources.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-3"
        >
          <div className="flex items-center gap-3">
            <p className="text-[11px] font-mono text-text-secondary uppercase tracking-widest">Resources & References</p>
            <div className="flex-1 h-px bg-border-primary" />
            <span className="text-[10px] font-mono text-text-secondary/50">{cleanResources.length} links</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {cleanResources.map((res, i) => (
              <ResourceCard key={i} resource={res} idx={i} />
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
