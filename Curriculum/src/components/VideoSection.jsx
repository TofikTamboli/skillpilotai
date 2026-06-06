import React from "react";
import { Youtube, Info } from "lucide-react";

export function VideoSection({ videoUrl, title, description }) {
  return (
    <div className="space-y-6 animate-fade-in w-full">
      {/* Video Frame */}
      <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-950 border border-gray-800 shadow-2xl shadow-black/40">
        {videoUrl ? (
          <iframe
            width="100%"
            height="100%"
            src={videoUrl}
            title={title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 w-full h-full"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 gap-3">
            <Youtube className="w-12 h-12 text-gray-700 animate-pulse" />
            <h4 className="text-sm font-bold text-gray-400 font-sans">
              Video Tutorial Unavailable
            </h4>
            <p className="text-xs text-gray-600 max-w-[280px]">
              The video for this lesson is being generated. Switch to Document mode to read the content.
            </p>
          </div>
        )}
      </div>

      {/* Info Callout */}
      {description && (
        <div className="flex gap-3 p-4 bg-purple-950/10 border border-purple-900/10 rounded-xl">
          <Info className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h5 className="text-xs font-bold text-purple-300 font-mono tracking-wider uppercase">
              Video Description
            </h5>
            <p className="text-xs leading-relaxed text-gray-400 font-sans">
              {description}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
