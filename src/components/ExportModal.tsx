import React, { useState } from 'react';
import { SubtitleItem, SubtitleSettings } from '../types';
import {
  Download,
  FileText,
  Copy,
  Check,
  Video,
  X,
  Sparkles,
  Loader2,
  Film,
} from 'lucide-react';
import {
  generateSrtContent,
  generateVttContent,
  generateTextContent,
  downloadFile,
} from '../utils/subtitles';
import { burnSubtitlesToVideo } from '../utils/videoBurner';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  subtitles: SubtitleItem[];
  settings: SubtitleSettings;
  videoElement: HTMLVideoElement | null;
  videoName?: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  subtitles,
  settings,
  videoElement,
  videoName = 'viesub_video',
}) => {
  const [copied, setCopied] = useState(false);
  const [isBurning, setIsBurning] = useState(false);
  const [burnProgress, setBurnProgress] = useState(0);

  if (!isOpen) return null;

  const baseFileName = videoName.replace(/\.[^/.]+$/, '');

  const handleExportSrt = () => {
    const srt = generateSrtContent(subtitles);
    downloadFile(srt, `${baseFileName}_VietSub.srt`, 'text/plain;charset=utf-8');
  };

  const handleExportVtt = () => {
    const vtt = generateVttContent(subtitles);
    downloadFile(vtt, `${baseFileName}_VietSub.vtt`, 'text/vtt;charset=utf-8');
  };

  const handleExportJson = () => {
    const jsonStr = JSON.stringify(subtitles, null, 2);
    downloadFile(jsonStr, `${baseFileName}_subtitles.json`, 'application/json');
  };

  const handleCopyText = () => {
    const text = generateTextContent(subtitles, true);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBurnVideo = async () => {
    if (!videoElement) {
      alert('Không tìm thấy video player để xuất phụ đề cứng.');
      return;
    }

    try {
      setIsBurning(true);
      setBurnProgress(0);

      const blob = await burnSubtitlesToVideo(
        videoElement,
        subtitles,
        settings,
        (percent) => setBurnProgress(percent)
      );

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${baseFileName}_HardSub.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setIsBurning(false);
    } catch (err: any) {
      console.error('Lỗi khi ghép phụ đề cứng vào video:', err);
      alert('Lỗi ghép phụ đề cứng: ' + (err.message || 'Không thể quay canvas video.'));
      setIsBurning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-pink-950/80 border border-pink-700/80 flex items-center justify-center text-pink-400">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Xuất File Phụ Đề VietSub</h3>
              <p className="text-xs text-zinc-400">Tải về máy định dạng chuẩn hoặc copy bản dịch</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Options Grid */}
        <div className="py-6 space-y-4">
          
          {/* SRT Export */}
          <button
            onClick={handleExportSrt}
            className="w-full p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-pink-500/80 hover:bg-zinc-800/60 transition-all flex items-center justify-between text-left cursor-pointer group"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-red-950/60 border border-red-800/60 flex items-center justify-center text-red-400 font-mono font-bold text-xs group-hover:scale-105 transition-transform">
                .SRT
              </div>
              <div>
                <p className="text-sm font-bold text-zinc-200">Xuất File Phụ Đề .SRT</p>
                <p className="text-xs text-zinc-500">Định dạng chuẩn CapCut, Premiere, YouTube, VLC</p>
              </div>
            </div>
            <Download className="w-4 h-4 text-zinc-400 group-hover:text-pink-400" />
          </button>

          {/* VTT Export */}
          <button
            onClick={handleExportVtt}
            className="w-full p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-pink-500/80 hover:bg-zinc-800/60 transition-all flex items-center justify-between text-left cursor-pointer group"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-950/60 border border-indigo-800/60 flex items-center justify-center text-indigo-400 font-mono font-bold text-xs group-hover:scale-105 transition-transform">
                .VTT
              </div>
              <div>
                <p className="text-sm font-bold text-zinc-200">Xuất File Phụ Đề WebVTT (.vtt)</p>
                <p className="text-xs text-zinc-500">Tương thích các trình phát video HTML5 web</p>
              </div>
            </div>
            <Download className="w-4 h-4 text-zinc-400 group-hover:text-pink-400" />
          </button>

          {/* Copy Text & JSON */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleCopyText}
              className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-left transition-all flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center space-x-2">
                <Copy className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-semibold text-zinc-200">
                  {copied ? 'Đã Sao Chép!' : 'Copy Toàn Bộ Văn Bản'}
                </span>
              </div>
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : null}
            </button>

            <button
              onClick={handleExportJson}
              className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-left transition-all flex items-center space-x-2 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-semibold text-zinc-200">Lưu Dự Án (.JSON)</span>
            </button>
          </div>

          {/* Hardcode Subtitle to Video Section */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 border border-pink-500/30">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Film className="w-4 h-4 text-pink-400" />
                <span className="text-xs font-bold text-white">Ghép Phụ Đề Cứng Vào Video (Hardsub)</span>
              </div>
              <span className="text-[10px] bg-pink-950 text-pink-300 border border-pink-800/60 px-2 py-0.5 rounded-full font-semibold">
                MediaRecorder
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 mb-3">
              Render trực tiếp video kèm phụ đề đã thiết kế thành file video mới tải về máy.
            </p>

            {isBurning ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-pink-300 font-semibold">
                  <span className="flex items-center">
                    <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin text-pink-400" />
                    Đang render video phụ đề cứng...
                  </span>
                  <span>{burnProgress}%</span>
                </div>
                <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden border border-zinc-800">
                  <div
                    className="bg-gradient-to-r from-pink-500 to-amber-400 h-full transition-all duration-200"
                    style={{ width: `${burnProgress}%` }}
                  ></div>
                </div>
              </div>
            ) : (
              <button
                onClick={handleBurnVideo}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-pink-600 to-red-600 hover:from-pink-500 hover:to-red-500 text-white text-xs font-bold flex items-center justify-center space-x-1.5 shadow-lg shadow-pink-600/20 cursor-pointer"
              >
                <Video className="w-4 h-4" />
                <span>Xuất Video Phụ Đề Cứng (.MP4/WebM)</span>
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
