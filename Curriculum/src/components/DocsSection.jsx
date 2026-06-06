import React from "react";
import { Link2, ArrowRight } from "lucide-react";

export function DocsSection({ docContent }) {
  if (!docContent) return null;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Introduction Banner */}
      <div className="text-base leading-relaxed text-gray-300 border-l-3 border-purple-500 pl-5 italic font-sans py-1 bg-gray-900/10 rounded-r-md">
        {docContent.intro}
      </div>

      {/* Structured Sections */}
      <div className="space-y-8">
        {docContent.sections.map((section, idx) => (
          <div key={idx} className="space-y-3">
            <h3 className="text-lg font-bold text-gray-100 flex items-center gap-2.5 font-sans">
              <span className="text-xs font-mono text-purple-400 bg-purple-900/10 w-5 h-5 rounded flex items-center justify-center">
                0{idx + 1}
              </span>
              {section.heading}
            </h3>
            <p className="text-sm leading-relaxed text-gray-400 font-sans font-normal">
              {section.body}
            </p>
          </div>
        ))}
      </div>

      {/* Additional Resources Box */}
      {docContent.resources && docContent.resources.length > 0 && (
        <div className="mt-10 p-5 bg-gray-800/40 rounded-xl border border-gray-700/30">
          <h4 className="text-[10px] font-bold text-purple-400 font-mono tracking-[0.15em] uppercase mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
            Additional Resources
          </h4>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {docContent.resources.map((res, i) => (
              <li key={i}>
                <a
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className="flex items-center gap-2 text-xs text-blue-400 hover:text-blue-300 font-medium group transition-colors"
                >
                  <Link2 className="w-3.5 h-3.5 text-gray-500 group-hover:text-blue-400 transition-colors" />
                  <span>{res}</span>
                  <ArrowRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all ml-auto pr-1" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
