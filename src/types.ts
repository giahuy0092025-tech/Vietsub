export interface SubtitleItem {
  id: string;
  start: number; // in seconds, e.g. 1.25
  end: number;   // in seconds, e.g. 4.50
  zh_text: string;
  vi_text: string;
}

export type SubtitlePosition = 'bottom' | 'center' | 'top';
export type SubtitleFontSize = 'sm' | 'md' | 'lg' | 'xl';
export type DisplayMode = 'both' | 'vi_only' | 'zh_only';
export type StylePreset = 'dark_box' | 'text_shadow' | 'yellow_accent' | 'neon';

export interface TtsSettings {
  pitch: number;          // 0.5 to 1.5
  rate: number;           // 0.5 to 2.0
  voiceURI: string;       // Voice URI string
  duckingVolume: number;  // 0 to 100 (% of original video volume during TTS)
  autoSpeak: boolean;     // Tự động đọc phụ đề VietSub khi phát video
  delayOffset: number;    // Delta seconds (-1.0 to +1.0s) to fix speech timing sync
}

export interface BrandWatermarkSettings {
  enabled: boolean;
  text: string;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  opacity: number;    // 0.2 to 1.0
  color: string;      // hex or Tailwind color
  fontSize: 'sm' | 'md' | 'lg';
  style: 'normal' | 'neon' | 'gold' | 'cyber';
  animated: boolean;
}

export interface SubtitleSettings {
  position: SubtitlePosition;
  fontSize: SubtitleFontSize;
  displayMode: DisplayMode;
  stylePreset: StylePreset;
  bgOpacity: number;
  compactVertical: boolean; // Gọn chiều dọc không che video
  tts: TtsSettings;
  brandWatermark: BrandWatermarkSettings;
}

export type ProcessingStep = 
  | 'idle'
  | 'reading_file'
  | 'extracting_audio'
  | 'sending_api'
  | 'parsing'
  | 'done'
  | 'error';

export interface ProcessingStatus {
  step: ProcessingStep;
  progress: number;
  message: string;
  errorMessage?: string;
}

export interface VideoSource {
  type: 'file' | 'url';
  file?: File;
  url: string;
  name: string;
  duration?: number;
}
