import React, { useState, useRef } from 'react';
import { Upload, Link as LinkIcon, Film, Sparkles, FileVideo, AlertCircle, Play } from 'lucide-react';
import { VideoSource } from '../types';

interface VideoUploaderProps {
  onSelectSource: (source: VideoSource, customContext: string) => void;
  isLoading: boolean;
  onLoadSample: () => void;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({
  onSelectSource,
  isLoading,
  onLoadSample,
}) => {
  const [activeTab, setActiveTab] = useState<'file' | 'url'>('file');
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [customContext, setCustomContext] = useState('');
  const [urlError, setUrlError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sample video URLs for fast testing
  const SAMPLE_VIDEOS = [
    {
      name: 'Vlog Ấm Thực Bắc Kinh (Ví dụ)',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      desc: 'Video 15 giây giọng nói nói thoại tiếng Trung',
    },
    {
      name: 'Thỏ Big Buck Bunny (Thử nghiệm)',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      desc: 'Video âm thanh minh họa',
    },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('video/') || file.type.startsWith('audio/')) {
        setSelectedFile(file);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError('');

    if (activeTab === 'file') {
      if (!selectedFile) return;
      const objectUrl = URL.createObjectURL(selectedFile);
      onSelectSource(
        {
          type: 'file',
          file: selectedFile,
          url: objectUrl,
          name: selectedFile.name,
        },
        customContext
      );
    } else {
      if (!videoUrlInput.trim()) {
        setUrlError('Vui lòng nhập đường dẫn URL video.');
        return;
      }
      onSelectSource(
        {
          type: 'url',
          url: videoUrlInput.trim(),
          name: 'Video từ URL Link',
        },
        customContext
      );
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-zinc-900/90 border border-zinc-800 rounded-2xl p-6 shadow-2xl backdrop-blur-sm">
      
      {/* Header Info */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-red-950/70 text-red-400 border border-red-800/50 mb-3">
          <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
          Dịch Tiếng Trung ➔ Phụ Đề Tiếng Việt Tự Động
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight">
          Tải Lên Video Tiếng Trung Cần Dịch
        </h2>
        <p className="text-sm text-zinc-400 mt-1 max-w-lg mx-auto">
          Gemini 3.6 Flash AI sẽ lắng nghe thoại tiếng Trung, tự động phân tách timestamp và biên dịch sang tiếng Việt tự nhiên.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-zinc-800 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab('file')}
          className={`flex-1 py-3 px-4 text-sm font-semibold border-b-2 flex items-center justify-center space-x-2 cursor-pointer transition-colors ${
            activeTab === 'file'
              ? 'border-pink-500 text-pink-400 bg-zinc-800/40'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>Tải File Video MP4/WebM</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('url')}
          className={`flex-1 py-3 px-4 text-sm font-semibold border-b-2 flex items-center justify-center space-x-2 cursor-pointer transition-colors ${
            activeTab === 'url'
              ? 'border-pink-500 text-pink-400 bg-zinc-800/40'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <LinkIcon className="w-4 h-4" />
          <span>Dán Đường Dẫn URL Video</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Tab 1: File Upload Dropzone */}
        {activeTab === 'file' && (
          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="video/*,audio/*"
              className="hidden"
            />

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center ${
                dragActive
                  ? 'border-pink-500 bg-pink-950/20 scale-[1.01]'
                  : selectedFile
                  ? 'border-emerald-500/70 bg-emerald-950/10'
                  : 'border-zinc-700/80 bg-zinc-950/50 hover:border-zinc-500 hover:bg-zinc-950'
              }`}
            >
              {selectedFile ? (
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-950/80 border border-emerald-700/80 flex items-center justify-center text-emerald-400">
                    <FileVideo className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white max-w-md truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-emerald-400 mt-0.5">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Sẵn sàng tạo phụ đề
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                    }}
                    className="text-xs text-zinc-400 hover:text-red-400 underline pt-1 cursor-pointer"
                  >
                    Đổi file khác
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-pink-400">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-200">
                      Kéo thả file video vào đây, hoặc <span className="text-pink-400 underline">chọn từ máy tính</span>
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">
                      Hỗ trợ MP4, WebM, MOV, M4V (Dung lượng khuyến nghị dưới 200MB)
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: URL Input */}
        {activeTab === 'url' && (
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-zinc-300">
              Nhập link URL trực tiếp tới file video (.mp4, .webm):
            </label>
            <div className="relative">
              <input
                type="url"
                value={videoUrlInput}
                onChange={(e) => setVideoUrlInput(e.target.value)}
                placeholder="https://domain.com/video-tieng-trung.mp4"
                className="w-full px-4 py-3 bg-zinc-950 border border-zinc-700 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-pink-500/80 focus:border-transparent"
              />
            </div>
            {urlError && (
              <p className="text-xs text-red-400 flex items-center">
                <AlertCircle className="w-3.5 h-3.5 mr-1" />
                {urlError}
              </p>
            )}

            {/* Quick Presets */}
            <div className="pt-2">
              <p className="text-xs font-semibold text-zinc-400 mb-2">
                Hoặc chọn mẫu video có sẵn để chạy thử nhanh:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SAMPLE_VIDEOS.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setVideoUrlInput(sample.url);
                      setUrlError('');
                    }}
                    className="flex items-center p-2.5 rounded-lg bg-zinc-950/70 border border-zinc-800 hover:border-pink-500/50 hover:bg-zinc-800/50 text-left transition-colors cursor-pointer"
                  >
                    <Film className="w-4 h-4 text-pink-400 mr-2 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-zinc-200">{sample.name}</p>
                      <p className="text-[10px] text-zinc-500">{sample.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Optional Custom Context Input */}
        <div className="pt-2">
          <label className="block text-xs font-semibold text-zinc-400 mb-1">
            Gợi ý ngữ cảnh thêm cho Gemini AI (Tùy chọn):
          </label>
          <input
            type="text"
            value={customContext}
            onChange={(e) => setCustomContext(e.target.value)}
            placeholder="Ví dụ: Phim cổ trang Trung Quốc, Vlog dạy học tiếng Trung, Tiếng lóng giới trẻ..."
            className="w-full px-3.5 py-2 bg-zinc-950/80 border border-zinc-800 rounded-lg text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-pink-500"
          />
        </div>

        {/* Submit Action Button */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-zinc-800/80">
          <button
            type="button"
            onClick={onLoadSample}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold text-amber-300 bg-amber-950/30 border border-amber-800/60 hover:bg-amber-900/50 transition-colors flex items-center justify-center cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
            Xem Thử Phụ Đề Mẫu Có Sẵn
          </button>

          <button
            type="submit"
            disabled={isLoading || (activeTab === 'file' && !selectedFile)}
            className={`w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center space-x-2 transition-all cursor-pointer ${
              isLoading || (activeTab === 'file' && !selectedFile)
                ? 'bg-zinc-800 text-zinc-500 border border-zinc-700 cursor-not-allowed opacity-60'
                : 'bg-gradient-to-r from-red-600 via-pink-600 to-amber-500 hover:from-red-500 hover:to-amber-400 shadow-lg shadow-pink-600/30 active:scale-98'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Tạo Phụ Đề Tiếng Việt</span>
          </button>
        </div>

      </form>
    </div>
  );
};
