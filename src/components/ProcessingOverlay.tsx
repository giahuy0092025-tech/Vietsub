import React from 'react';
import { ProcessingStatus } from '../types';
import { Sparkles, Loader2, AlertCircle, RefreshCw, FileText } from 'lucide-react';

interface ProcessingOverlayProps {
  status: ProcessingStatus;
  onRetry: () => void;
  onCancel: () => void;
}

export const ProcessingOverlay: React.FC<ProcessingOverlayProps> = ({
  status,
  onRetry,
  onCancel,
}) => {
  if (status.step === 'idle' || status.step === 'done') return null;

  const isError = status.step === 'error';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl text-center">
        
        {isError ? (
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-950/80 border border-red-800 flex items-center justify-center text-red-400 mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-bold text-white">Xử Lý Phụ Đề Thất Bại</h3>
              <p className="text-xs text-red-400 mt-1.5 px-2 bg-red-950/40 py-2 rounded-lg border border-red-900/50 text-left">
                {status.errorMessage || 'Đã xảy ra lỗi khi kết nối tới Gemini API.'}
              </p>
            </div>

            <div className="pt-2 flex items-center space-x-3">
              <button
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs cursor-pointer"
              >
                Hủy Bỏ
              </button>
              <button
                onClick={onRetry}
                className="flex-1 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs flex items-center justify-center space-x-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 mr-1" />
                Thử Lại
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            
            {/* Animated Processing Icon */}
            <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-red-600 via-pink-600 to-amber-400 animate-spin opacity-80 blur-xs"></div>
              <div className="relative w-14 h-14 rounded-full bg-zinc-950 flex items-center justify-center text-pink-400 border border-zinc-800">
                <Sparkles className="w-6 h-6 text-amber-400 animate-bounce" />
              </div>
            </div>

            <div>
              <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-950/80 text-red-300 border border-red-800/60 mb-2">
                Gemini 3.6 Flash Processing
              </div>
              <h3 className="text-lg font-extrabold text-white">Đang Nhận Diện & Dịch Phụ Đề</h3>
              <p className="text-xs text-zinc-400 mt-1">{status.message}</p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono font-semibold text-zinc-400">
                <span>Tiến trình</span>
                <span className="text-pink-400">{status.progress}%</span>
              </div>
              <div className="w-full bg-zinc-950 h-2.5 rounded-full overflow-hidden border border-zinc-800">
                <div
                  className="bg-gradient-to-r from-red-500 via-pink-500 to-amber-400 h-full transition-all duration-300"
                  style={{ width: `${status.progress}%` }}
                ></div>
              </div>
            </div>

            {/* Step Indicators */}
            <div className="text-[11px] text-zinc-500 space-y-1 text-left bg-zinc-950 p-3 rounded-xl border border-zinc-800/80">
              <div className={`flex items-center space-x-2 ${status.progress >= 25 ? 'text-emerald-400' : 'text-zinc-500'}`}>
                <span>✓</span>
                <span>1. Đọc & trích xuất tín hiệu âm thanh video</span>
              </div>
              <div className={`flex items-center space-x-2 ${status.progress >= 60 ? 'text-emerald-400' : 'text-zinc-500'}`}>
                <span>✓</span>
                <span>2. Gửi dữ liệu tới Gemini 3.6 Flash</span>
              </div>
              <div className={`flex items-center space-x-2 ${status.progress >= 90 ? 'text-emerald-400' : 'text-zinc-500'}`}>
                <span>✓</span>
                <span>3. Tách mốc thời gian & dịch tiếng Việt tự nhiên</span>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
