import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { SubtitleItem, SubtitleSettings } from '../types';
import { Play, Pause, Volume2, VolumeX, Maximize2, RotateCcw, FastForward, Volume1, EyeOff, Shield } from 'lucide-react';
import { formatDisplayTime } from '../utils/subtitles';
import { speakText, stopSpeech } from '../utils/tts';

interface VideoPlayerProps {
  videoUrl: string;
  subtitles: SubtitleItem[];
  settings: SubtitleSettings;
  onTimeUpdate?: (currentTime: number) => void;
  onDurationChange?: (duration: number) => void;
}

export interface VideoPlayerRef {
  seekTo: (seconds: number) => void;
  play: () => void;
  pause: () => void;
  speakSubtitleWithDucking: (text: string, lang?: string) => void;
  getVideoElement: () => HTMLVideoElement | null;
}

export const VideoPlayer = forwardRef<VideoPlayerRef, VideoPlayerProps>(({
  videoUrl,
  subtitles,
  settings,
  onTimeUpdate,
  onDurationChange,
}, ref) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [activeSub, setActiveSub] = useState<SubtitleItem | null>(null);
  const [isDucking, setIsDucking] = useState(false);

  const lastSpokenIdRef = useRef<string | null>(null);
  const originalVolumeRef = useRef<number>(1.0);
  const duckingAnimRef = useRef<number | null>(null);

  // Smooth Volume Transition (Audio Ducking Ramp)
  const smoothSetVolume = (targetVolume: number, durationMs: number = 150) => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (duckingAnimRef.current) {
      cancelAnimationFrame(duckingAnimRef.current);
    }

    const startVolume = videoEl.volume;
    const startTime = performance.now();

    const ramp = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      videoEl.volume = startVolume + (targetVolume - startVolume) * progress;

      if (progress < 1) {
        duckingAnimRef.current = requestAnimationFrame(ramp);
      }
    };

    duckingAnimRef.current = requestAnimationFrame(ramp);
  };

  const speakSubtitleWithDucking = (text: string, lang: string = 'vi-VN') => {
    if (!text || text.trim() === '') return;

    const videoEl = videoRef.current;
    const duckingPercent = settings.tts?.duckingVolume ?? 20; // default 20%
    const duckRatio = duckingPercent / 100;

    speakText(text, {
      lang,
      pitch: settings.tts?.pitch ?? 1.0,
      rate: settings.tts?.rate ?? 1.0,
      voiceURI: settings.tts?.voiceURI ?? '',
      onStart: () => {
        setIsDucking(true);
        if (videoEl) {
          originalVolumeRef.current = videoEl.volume > 0.05 ? videoEl.volume : 1.0;
          const targetVol = Math.max(0, Math.min(1, originalVolumeRef.current * duckRatio));
          smoothSetVolume(targetVol, 150); // Smooth ramp down
        }
      },
      onEnd: () => {
        setIsDucking(false);
        if (videoEl) {
          smoothSetVolume(originalVolumeRef.current, 200); // Smooth ramp back up
        }
      },
    });
  };

  useImperativeHandle(ref, () => ({
    seekTo: (seconds: number) => {
      if (videoRef.current) {
        videoRef.current.currentTime = seconds;
        videoRef.current.play();
        setIsPlaying(true);
      }
    },
    play: () => videoRef.current?.play(),
    pause: () => videoRef.current?.pause(),
    speakSubtitleWithDucking,
    getVideoElement: () => videoRef.current,
  }));

  // Sync current time & active subtitle with speech offset
  useEffect(() => {
    const speechOffset = settings.tts?.delayOffset || 0; // seconds shift
    const adjustedTime = currentTime - speechOffset;

    const matched = subtitles.find(
      (s) => adjustedTime >= s.start && adjustedTime <= s.end
    );
    setActiveSub(matched || null);

    // Auto-Speak with Audio Ducking if enabled
    if (
      settings.tts?.autoSpeak &&
      isPlaying &&
      matched &&
      matched.id !== lastSpokenIdRef.current &&
      matched.vi_text
    ) {
      lastSpokenIdRef.current = matched.id;
      speakSubtitleWithDucking(matched.vi_text, 'vi-VN');
    }
  }, [currentTime, subtitles, settings.tts, isPlaying]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const time = videoRef.current.currentTime;
      setCurrentTime(time);
      onTimeUpdate?.(time);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const dur = videoRef.current.duration;
      setDuration(dur);
      onDurationChange?.(dur);
      originalVolumeRef.current = videoRef.current.volume;
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
      stopSpeech();
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const handleSpeedChange = (rate: number) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
      setPlaybackRate(rate);
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      containerRef.current.requestFullscreen();
    }
  };

  // Compute CSS classes for overlay subtitles based on SubtitleSettings
  const getSubtitlePositionClass = () => {
    if (settings.position === 'top') return 'top-3 sm:top-4 items-start';
    if (settings.position === 'center') return 'top-1/2 -translate-y-1/2 items-center';
    return 'bottom-10 sm:bottom-12 items-end'; // bottom
  };

  const getSubtitleFontSizeClass = () => {
    if (settings.fontSize === 'sm') return 'text-xs sm:text-sm';
    if (settings.fontSize === 'lg') return 'text-base sm:text-xl';
    if (settings.fontSize === 'xl') return 'text-lg sm:text-2xl';
    return 'text-xs sm:text-base'; // md (Compact default)
  };

  // Brand Watermark position class
  const getBrandPositionClass = () => {
    const pos = settings.brandWatermark?.position || 'top-right';
    if (pos === 'top-left') return 'top-3 left-3';
    if (pos === 'top-right') return 'top-3 right-3';
    if (pos === 'bottom-left') return 'bottom-12 left-3';
    return 'bottom-12 right-3';
  };

  const getBrandFontSizeClass = () => {
    const size = settings.brandWatermark?.fontSize || 'sm';
    if (size === 'sm') return 'text-xs';
    if (size === 'lg') return 'text-base';
    return 'text-sm';
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full bg-black rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl group select-none"
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        src={videoUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onClick={togglePlay}
        className="w-full aspect-video object-contain bg-black cursor-pointer"
        playsInline
      />

      {/* Blur Watermark Overlay Box (Nền làm mờ logo/sub gốc) */}
      {settings.blurWatermark?.enabled && (
        <div
          className="absolute z-15 pointer-events-none rounded-lg overflow-hidden border border-white/20 shadow-xl transition-all"
          style={{
            left: `${settings.blurWatermark.x}%`,
            top: `${settings.blurWatermark.y}%`,
            width: `${settings.blurWatermark.width}%`,
            height: `${settings.blurWatermark.height}%`,
            backdropFilter: `blur(${settings.blurWatermark.blurAmount || 14}px) brightness(0.9) contrast(1.1)`,
            WebkitBackdropFilter: `blur(${settings.blurWatermark.blurAmount || 14}px) brightness(0.9) contrast(1.1)`,
            backgroundColor: 'rgba(0, 0, 0, 0.25)',
          }}
        >
          <div className="w-full h-full flex items-center justify-center opacity-30 text-[10px] text-white font-mono uppercase tracking-widest">
            <EyeOff className="w-3 h-3 mr-1" />
            Làm Mờ
          </div>
        </div>
      )}

      {/* Custom Brand Watermark Overlay */}
      {settings.brandWatermark?.enabled && settings.brandWatermark.text && (
        <div
          className={`absolute z-20 pointer-events-none font-bold tracking-wider px-2.5 py-1 rounded-lg backdrop-blur-xs bg-black/40 border border-white/10 shadow-md ${getBrandPositionClass()} ${getBrandFontSizeClass()} transition-all`}
          style={{
            opacity: settings.brandWatermark.opacity ?? 0.85,
            color: settings.brandWatermark.color || '#ec4899',
          }}
        >
          <div className="flex items-center space-x-1">
            <Shield className="w-3 h-3" />
            <span>{settings.brandWatermark.text}</span>
          </div>
        </div>
      )}

      {/* Audio Ducking Indicator */}
      {isDucking && (
        <div className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full bg-amber-500/90 text-black font-extrabold text-[10px] flex items-center space-x-1 shadow-lg animate-pulse">
          <Volume1 className="w-3.5 h-3.5" />
          <span>Âm Video Đang Giảm ({settings.tts?.duckingVolume ?? 20}%)</span>
        </div>
      )}

      {/* Subtitle Real-time Overlay - Only render active subtitle without obscuring video */}
      {activeSub && (activeSub.vi_text || activeSub.zh_text) && (
        <div
          className={`absolute left-0 right-0 px-4 sm:px-8 pointer-events-none flex justify-center ${getSubtitlePositionClass()} transition-all duration-150 z-25`}
        >
          <div
            className={`max-w-2xl text-center font-bold tracking-wide transition-all duration-150 ${
              settings.compactVertical ? 'px-2.5 py-1 leading-tight rounded-lg' : 'px-3 py-1.5 leading-snug rounded-xl'
            } ${
              settings.stylePreset === 'dark_box'
                ? 'bg-black/85 backdrop-blur-xs border border-white/10 shadow-lg'
                : settings.stylePreset === 'text_shadow'
                ? 'drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] stroke-black'
                : settings.stylePreset === 'yellow_accent'
                ? 'bg-zinc-950/90 border border-amber-500/40 text-amber-300 shadow-lg'
                : 'bg-zinc-900/90 border border-pink-500/40 shadow-[0_0_12px_rgba(236,72,153,0.3)]'
            }`}
          >
            {/* Vietnamese Subtitle Line */}
            {(settings.displayMode === 'both' || settings.displayMode === 'vi_only') && activeSub.vi_text && (
              <p
                className={`${getSubtitleFontSizeClass()} ${
                  settings.stylePreset === 'yellow_accent'
                    ? 'text-amber-300 font-extrabold'
                    : 'text-white font-bold'
                }`}
              >
                {activeSub.vi_text}
              </p>
            )}

            {/* Chinese Subtitle Line */}
            {(settings.displayMode === 'both' || settings.displayMode === 'zh_only') && activeSub.zh_text && (
              <p
                className={`${getSubtitleFontSizeClass()} mt-0.5 opacity-85 leading-none ${
                  settings.displayMode === 'both' ? 'text-zinc-300 font-normal text-[0.8em]' : 'text-white'
                }`}
              >
                {activeSub.zh_text}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Video Control Bar Overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-3 sm:p-4 opacity-100 group-hover:opacity-100 transition-opacity duration-200 z-30">
        
        {/* Scrubber Progress Bar */}
        <div className="mb-2 flex items-center space-x-2">
          <input
            type="range"
            min="0"
            max={duration || 100}
            step="0.05"
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1.5 bg-zinc-700/80 rounded-lg appearance-none cursor-pointer accent-pink-500 focus:outline-none"
          />
        </div>

        {/* Buttons & Time */}
        <div className="flex items-center justify-between text-zinc-300 text-xs">
          
          <div className="flex items-center space-x-3">
            <button
              onClick={togglePlay}
              className="p-1.5 rounded-lg bg-zinc-800/80 hover:bg-pink-600 hover:text-white transition-colors cursor-pointer text-white"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>

            <button
              onClick={toggleMute}
              className="p-1.5 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer text-zinc-300"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <span className="font-mono text-zinc-300 font-semibold">
              {formatDisplayTime(currentTime)} / {formatDisplayTime(duration)}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            {/* Playback speed selector */}
            <div className="flex items-center space-x-1 bg-zinc-900/80 border border-zinc-800 rounded-lg p-0.5">
              {[0.75, 1, 1.25, 1.5].map((rate) => (
                <button
                  key={rate}
                  onClick={() => handleSpeedChange(rate)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono cursor-pointer transition-colors ${
                    playbackRate === rate
                      ? 'bg-pink-600 text-white font-bold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>

            <button
              onClick={toggleFullscreen}
              className="p-1.5 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer text-zinc-300"
              title="Toàn màn hình"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
});

VideoPlayer.displayName = 'VideoPlayer';
