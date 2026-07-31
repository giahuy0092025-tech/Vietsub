import React from 'react';
import { Sparkles, Video, PlayCircle, Settings2, HelpCircle, Bot } from 'lucide-react';

interface HeaderProps {
  onLoadSample: () => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onOpenAiSupport: () => void;
  hasSubtitles: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onLoadSample,
  onOpenSettings,
  onOpenHelp,
  onOpenAiSupport,
  hasSubtitles,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-zinc-950/90 border-b border-zinc-800/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo & Title */}
        <div className="flex items-center space-x-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 via-pink-600 to-amber-500 shadow-lg shadow-pink-500/20">
            <Video className="w-5 h-5 text-white" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-extrabold tracking-tight text-white font-mono">
                VietSub <span className="bg-gradient-to-r from-red-400 via-pink-400 to-amber-300 bg-clip-text text-transparent">AI</span>
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-red-950/80 text-red-300 border border-red-800/60">
                <Sparkles className="w-3 h-3 mr-1 text-amber-400" />
                Gemini 3.6 Flash
              </span>
            </div>
            <p className="text-xs text-zinc-400 hidden sm:block">
              Tạo & Dịch Phụ Đề Tiếng Trung ➔ Tiếng Việt Tự Động Với AI
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <button
            onClick={onOpenAiSupport}
            className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-600 to-amber-500 hover:from-pink-500 hover:to-amber-400 transition-all cursor-pointer shadow-md shadow-pink-600/20"
            title="Mở Tab Hỗ Trợ AI Trả Lời (Gemini 3.6 Flash)"
          >
            <Bot className="w-4 h-4 mr-1.5" />
            <span>Hỗ Trợ AI</span>
          </button>

          <button
            onClick={onLoadSample}
            className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium text-amber-300 bg-amber-950/40 border border-amber-800/50 hover:bg-amber-900/60 transition-all cursor-pointer shadow-sm"
            title="Tải video mẫu kèm phụ đề tiếng Trung để trải nghiệm ngay"
          >
            <PlayCircle className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
            <span className="hidden xs:inline">Dùng</span> Video Mẫu
          </button>

          {hasSubtitles && (
            <button
              onClick={onOpenSettings}
              className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-200 bg-zinc-800/80 border border-zinc-700/80 hover:bg-zinc-700 transition-all cursor-pointer"
            >
              <Settings2 className="w-3.5 h-3.5 mr-1.5 text-pink-400" />
              Kiểu Phụ Đề
            </button>
          )}

          <button
            onClick={onOpenHelp}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Hướng dẫn sử dụng"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>

      </div>
    </header>
  );
};
