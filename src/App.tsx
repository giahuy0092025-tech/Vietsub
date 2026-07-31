import React, { useState, useRef } from 'react';
import { Header } from './components/Header';
import { VideoUploader } from './components/VideoUploader';
import { VideoPlayer, VideoPlayerRef } from './components/VideoPlayer';
import { SubtitleEditor } from './components/SubtitleEditor';
import { ExportModal } from './components/ExportModal';
import { SettingsModal } from './components/SettingsModal';
import { HelpModal } from './components/HelpModal';
import { AiSupportTab } from './components/AiSupportTab';
import { ProcessingOverlay } from './components/ProcessingOverlay';
import { TikTokFab } from './components/TikTokFab';
import {
  VideoSource,
  SubtitleItem,
  SubtitleSettings,
  ProcessingStatus,
} from './types';
import { extractAudioFromVideoFile } from './utils/audioExtractor';
import { SAMPLE_SUBTITLES } from './utils/subtitles';
import { Download, Sparkles, RefreshCw, Layers, Film, FileText, Settings2 } from 'lucide-react';

export default function App() {
  const [videoSource, setVideoSource] = useState<VideoSource | null>(null);
  const [subtitles, setSubtitles] = useState<SubtitleItem[]>([]);
  const [currentTime, setCurrentTime] = useState(0);

  const [processingStatus, setProcessingStatus] = useState<ProcessingStatus>({
    step: 'idle',
    progress: 0,
    message: '',
  });

  const [settings, setSettings] = useState<SubtitleSettings>({
    position: 'bottom',
    fontSize: 'md',
    displayMode: 'both',
    stylePreset: 'dark_box',
    bgOpacity: 0.8,
    compactVertical: true,
    tts: {
      pitch: 1.0,
      rate: 1.0,
      voiceURI: '',
      duckingVolume: 20,
      autoSpeak: false,
      delayOffset: 0.0,
    },
    blurWatermark: {
      enabled: false,
      x: 10,
      y: 10,
      width: 30,
      height: 12,
      blurAmount: 14,
    },
    brandWatermark: {
      enabled: true,
      text: '@toidepzai10_123',
      position: 'top-right',
      opacity: 0.85,
      color: '#ec4899',
      fontSize: 'sm',
    },
  });

  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isAiSupportOpen, setIsAiSupportOpen] = useState(false);

  const videoPlayerRef = useRef<VideoPlayerRef>(null);
  const lastSourceRef = useRef<{ source: VideoSource; customContext: string } | null>(null);

  // Load sample demo
  const handleLoadSample = () => {
    const sampleSource: VideoSource = {
      type: 'url',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      name: 'Vlog_TrungQuoc_Sample.mp4',
    };
    setVideoSource(sampleSource);
    setSubtitles(SAMPLE_SUBTITLES);
    setProcessingStatus({ step: 'done', progress: 100, message: '' });
  };

  // Main Subtitle Generation Process via Gemini 3.6 Flash
  const handleProcessSubtitles = async (
    source: VideoSource,
    customContext: string = ''
  ) => {
    lastSourceRef.current = { source, customContext };
    setVideoSource(source);

    setProcessingStatus({
      step: 'reading_file',
      progress: 10,
      message: 'Đang chuẩn bị và đọc dữ liệu video...',
    });

    try {
      let fileData = '';
      let mimeType = 'audio/wav';

      if (source.type === 'file' && source.file) {
        // Extract audio from video file in browser to optimize payload
        const extracted = await extractAudioFromVideoFile(
          source.file,
          (percent, msg) => {
            setProcessingStatus({
              step: 'extracting_audio',
              progress: Math.min(50, 10 + Math.round(percent * 0.4)),
              message: msg,
            });
          }
        );
        fileData = extracted.base64Data;
        mimeType = extracted.mimeType;
      } else if (source.type === 'url') {
        // Fetch remote video file as blob and extract audio
        setProcessingStatus({
          step: 'extracting_audio',
          progress: 30,
          message: 'Đang tải dữ liệu từ đường dẫn URL video...',
        });

        try {
          const res = await fetch(source.url);
          const blob = await res.blob();
          const file = new File([blob], 'video_url.mp4', { type: blob.type || 'video/mp4' });

          const extracted = await extractAudioFromVideoFile(file, (percent, msg) => {
            setProcessingStatus({
              step: 'extracting_audio',
              progress: Math.min(50, 20 + Math.round(percent * 0.3)),
              message: msg,
            });
          });
          fileData = extracted.base64Data;
          mimeType = extracted.mimeType;
        } catch (fetchErr) {
          console.warn('Không thể fetch blob trực tiếp từ URL, thử gửi URL tới API:', fetchErr);
          throw new Error(
            'Không thể tải trực tiếp video từ URL này do giới hạn bảo mật CORS. Bạn vui lòng tải file video .mp4 về máy và tải lên trực tiếp.'
          );
        }
      }

      // Step 2: Send base64 audio to Express backend calling Gemini 3.6 Flash
      setProcessingStatus({
        step: 'sending_api',
        progress: 65,
        message: 'Đang gửi âm thanh tới Gemini 3.6 Flash AI để nhận diện giọng nói tiếng Trung...',
      });

      const response = await fetch('/api/subtitles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileData,
          mimeType,
          customContext,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Đã xảy ra lỗi từ phía Gemini API.');
      }

      setProcessingStatus({
        step: 'parsing',
        progress: 90,
        message: 'Đang định dạng mốc thời gian và danh sách phụ đề tiếng Việt...',
      });

      // Map raw response to SubtitleItem[]
      const parsedSubs: SubtitleItem[] = (data.subtitles || []).map(
        (item: any, idx: number) => ({
          id: `sub-${Date.now()}-${idx}`,
          start: typeof item.start === 'number' ? item.start : parseFloat(item.start) || 0,
          end: typeof item.end === 'number' ? item.end : parseFloat(item.end) || (item.start + 2),
          zh_text: item.zh_text || '',
          vi_text: item.vi_text || '',
        })
      );

      // Sort by start time
      parsedSubs.sort((a, b) => a.start - b.start);

      setSubtitles(parsedSubs);
      setProcessingStatus({
        step: 'done',
        progress: 100,
        message: 'Tạo phụ đề hoàn tất!',
      });
    } catch (err: any) {
      console.error('Lỗi quy trình tạo phụ đề:', err);
      setProcessingStatus({
        step: 'error',
        progress: 0,
        message: 'Đã xảy ra lỗi!',
        errorMessage: err.message || 'Không thể kết nối tới dịch vụ Gemini AI.',
      });
    }
  };

  const handleRetry = () => {
    if (lastSourceRef.current) {
      handleProcessSubtitles(
        lastSourceRef.current.source,
        lastSourceRef.current.customContext
      );
    }
  };

  const handleSeekTo = (seconds: number) => {
    videoPlayerRef.current?.seekTo(seconds);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-pink-500 selection:text-white">
      
      {/* App Header */}
      <Header
        onLoadSample={handleLoadSample}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenAiSupport={() => setIsAiSupportOpen(true)}
        hasSubtitles={subtitles.length > 0}
      />

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        
        {!videoSource || (processingStatus.step !== 'done' && subtitles.length === 0) ? (
          /* State 1: Upload Screen */
          <div className="py-6 sm:py-12">
            <VideoUploader
              onSelectSource={handleProcessSubtitles}
              isLoading={processingStatus.step !== 'idle' && processingStatus.step !== 'done'}
              onLoadSample={handleLoadSample}
            />
          </div>
        ) : (
          /* State 2: Active Editor & Preview Workspace */
          <div className="space-y-6">
            
            {/* Action Bar Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl shadow-xl">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-pink-950/80 border border-pink-800/80 flex items-center justify-center text-pink-400 shrink-0">
                  <Film className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white max-w-md truncate">
                    {videoSource.name}
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Đã tạo <span className="text-pink-400 font-bold">{subtitles.length}</span> câu phụ đề Tiếng Trung ➔ Tiếng Việt
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <button
                  onClick={() => setVideoSource(null)}
                  className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold border border-zinc-700 cursor-pointer transition-colors"
                >
                  Tải Video Khác
                </button>

                <button
                  onClick={() => setIsSettingsOpen(true)}
                  className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700 flex items-center cursor-pointer transition-colors"
                >
                  <Settings2 className="w-3.5 h-3.5 mr-1.5 text-pink-400" />
                  Kiểu Sub
                </button>

                <button
                  onClick={() => setIsExportOpen(true)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 via-pink-600 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white text-xs font-bold flex items-center shadow-lg shadow-pink-600/20 cursor-pointer transition-all"
                >
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  Xuất File Sub / Video
                </button>
              </div>
            </div>

            {/* Split Screen Layout: Video Player + Subtitle Table Editor */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column: Video Preview Player (5 Cols) */}
              <div className="lg:col-span-5 sticky top-20 space-y-4">
                <VideoPlayer
                  ref={videoPlayerRef}
                  videoUrl={videoSource.url}
                  subtitles={subtitles}
                  settings={settings}
                  onTimeUpdate={(time) => setCurrentTime(time)}
                />

                <div className="p-3 bg-zinc-900/60 border border-zinc-800/80 rounded-xl text-xs text-zinc-400 flex items-center justify-between">
                  <span>Mẹo: Nhấp vào dòng phụ đề bên phải để phát đúng đoạn video</span>
                  <span className="font-mono text-pink-400 font-bold">{subtitles.length} dòng</span>
                </div>
              </div>

              {/* Right Column: Subtitle Table Editor (7 Cols) */}
              <div className="lg:col-span-7">
                <SubtitleEditor
                  subtitles={subtitles}
                  currentTime={currentTime}
                  onUpdateSubtitle={(updated) => setSubtitles(updated)}
                  onSeekTo={handleSeekTo}
                  onSpeakSubtitle={(text, lang) =>
                    videoPlayerRef.current?.speakSubtitleWithDucking(text, lang)
                  }
                />
              </div>

            </div>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950 py-6 text-center text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 VietSub AI — Công cụ tạo phụ đề tiếng Việt cho video tiếng Trung dùng Gemini 3.6 Flash</p>
          <div className="flex items-center space-x-4">
            <a
              href="https://www.tiktok.com/@toidepzai10_123"
              target="_blank"
              rel="noopener noreferrer"
              className="text-pink-400 hover:underline font-semibold"
            >
              TikTok @toidepzai10_123
            </a>
          </div>
        </div>
      </footer>

      {/* Modals & Overlays */}
      <ProcessingOverlay
        status={processingStatus}
        onRetry={handleRetry}
        onCancel={() => setProcessingStatus({ step: 'idle', progress: 0, message: '' })}
      />

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        subtitles={subtitles}
        settings={settings}
        videoElement={videoPlayerRef.current?.getVideoElement() || null}
        videoName={videoSource?.name}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={(newSettings) => setSettings(newSettings)}
      />

      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />

      <AiSupportTab
        isOpen={isAiSupportOpen}
        onClose={() => setIsAiSupportOpen(false)}
        subtitles={subtitles}
      />

      {/* Floating Action Button for TikTok */}
      <TikTokFab />

    </div>
  );
}
