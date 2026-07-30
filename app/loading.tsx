import React from 'react';

export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0a1d38]/90 backdrop-blur-md transition-all duration-300">
      <div className="relative flex items-center justify-center">
        {/* Outer glowing pulsing ring */}
        <div className="h-20 w-20 animate-ping rounded-full border-2 border-[#e4b94f]/40 opacity-75"></div>
        
        {/* Inner rotating gradient spinner */}
        <div className="absolute h-16 w-16 animate-spin rounded-full border-4 border-transparent border-t-[#e4b94f] border-r-[#e4b94f]/50"></div>
        
        {/* Central Brand Crest Emblem */}
        <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#102b50] shadow-lg shadow-[#0a1d38]/50 ring-2 ring-[#e4b94f]">
          <span className="font-serif text-lg font-bold text-[#e4b94f]">T</span>
        </div>
      </div>

      {/* Modern animated loading text */}
      <div className="mt-6 flex flex-col items-center gap-1.5 text-center">
        <h2 className="font-display text-sm font-semibold tracking-wider text-white uppercase">
          Famille Tamendjong
        </h2>
        <div className="flex items-center gap-1 text-xs font-medium text-[#e4b94f]/80">
          <span>Chargement en cours</span>
          <span className="flex gap-0.5">
            <span className="animate-bounce">.</span>
            <span className="animate-bounce [animation-delay:0.2s]">.</span>
            <span className="animate-bounce [animation-delay:0.4s]">.</span>
          </span>
        </div>
      </div>
    </div>
  );
}
