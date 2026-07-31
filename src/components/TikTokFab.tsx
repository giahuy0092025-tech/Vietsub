import React from 'react';

export const TikTokFab: React.FC = () => {
  const handleClick = () => {
    window.open('https://www.tiktok.com/@toidepzai10_123', '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 group">
      {/* Tooltip on Hover */}
      <div className="absolute bottom-full right-0 mb-3 hidden group-hover:flex flex-col items-end pointer-events-none transition-all duration-200">
        <div className="bg-zinc-900 text-zinc-100 text-xs font-semibold py-1.5 px-3 rounded-lg border border-zinc-700/80 shadow-xl whitespace-nowrap flex items-center space-x-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-pink-500 animate-pulse"></span>
          <span>Ghé thăm TikTok <strong className="text-pink-400">@toidepzai10_123</strong></span>
        </div>
        <div className="w-2 h-2 bg-zinc-900 border-r border-b border-zinc-700/80 transform rotate-45 mr-5 -mt-1"></div>
      </div>

      {/* Floating Action Button */}
      <button
        onClick={handleClick}
        aria-label="TikTok @toidepzai10_123"
        className="relative w-14 h-14 rounded-full bg-zinc-950 border border-zinc-800 shadow-2xl shadow-black/80 flex items-center justify-center cursor-pointer transition-all duration-300 transform hover:scale-110 hover:border-pink-500/80 hover:shadow-pink-500/30 active:scale-95 focus:outline-none ring-2 ring-transparent hover:ring-pink-500/30 overflow-hidden"
      >
        {/* Subtle glowing ring background */}
        <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 via-transparent to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

        {/* Official TikTok Logo SVG */}
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-7 h-7 text-white transform group-hover:scale-105 transition-transform duration-300 drop-shadow-[0_0_10px_rgba(236,72,153,0.8)]"
        >
          {/* TikTok Cyan Shadow Glyph */}
          <path
            d="M19.589 6.686a4.793 4.793 0 0 1-3.77-4.245V2h-3.445v13.672a2.896 2.896 0 0 1-2.9 2.84 2.895 2.895 0 0 1-2.894-2.893 2.895 2.895 0 0 1 2.894-2.894c.243 0 .476.03.7.085v-3.522a6.38 6.38 0 0 0-.7-.039C6.012 9.349 3 12.361 3 16.079c0 3.718 3.012 6.73 6.73 6.73 3.718 0 6.73-3.012 6.73-6.73V9.117a8.21 8.21 0 0 0 4.129 1.121V6.8a4.84 4.84 0 0 1-1.002-.114z"
            className="text-cyan-400 opacity-80 translate-x-[-1px] translate-y-[1px]"
          />
          {/* TikTok Main White/Pink Glyph */}
          <path
            d="M19.589 6.686a4.793 4.793 0 0 1-3.77-4.245V2h-3.445v13.672a2.896 2.896 0 0 1-2.9 2.84 2.895 2.895 0 0 1-2.894-2.893 2.895 2.895 0 0 1 2.894-2.894c.243 0 .476.03.7.085v-3.522a6.38 6.38 0 0 0-.7-.039C6.012 9.349 3 12.361 3 16.079c0 3.718 3.012 6.73 6.73 6.73 3.718 0 6.73-3.012 6.73-6.73V9.117a8.21 8.21 0 0 0 4.129 1.121V6.8a4.84 4.84 0 0 1-1.002-.114z"
            className="text-white"
          />
        </svg>

        {/* Outer pulse indicator */}
        <span className="absolute top-1 right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-pink-500"></span>
        </span>
      </button>
    </div>
  );
};
