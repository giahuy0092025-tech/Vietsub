// Utility for Browser Speech Synthesis (Text to Speech)

export interface TtsOptions {
  lang?: 'vi-VN' | 'zh-CN' | string;
  pitch?: number;      // 0.5 to 1.5
  rate?: number;       // 0.5 to 2.0
  voiceURI?: string;   // selected voice URI
  onStart?: () => void;
  onEnd?: () => void;
}

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (!('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices();
}

export function speakText(text: string, options: TtsOptions = {}): boolean {
  if (!('speechSynthesis' in window)) {
    console.warn('Trình duyệt của bạn không hỗ trợ tính năng Text-To-Speech (SpeechSynthesis).');
    return false;
  }

  // Cancel any active speech
  window.speechSynthesis.cancel();

  if (!text || text.trim() === '') return false;

  const {
    lang = 'vi-VN',
    pitch = 1.0,
    rate = 1.0,
    voiceURI = '',
    onStart,
    onEnd,
  } = options;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.pitch = pitch;
  utterance.rate = rate;

  const voices = getAvailableVoices();

  // Find exact voice by URI or fallback to matching language
  if (voiceURI) {
    const selectedVoice = voices.find((v) => v.voiceURI === voiceURI);
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
  }

  if (!utterance.voice) {
    const matchedVoice = voices.find((v) => v.lang.startsWith(lang.split('-')[0]));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }
  }

  // Event handlers for Audio Ducking and state management
  utterance.onstart = () => {
    if (onStart) onStart();
  };

  utterance.onend = () => {
    if (onEnd) onEnd();
  };

  utterance.onerror = (err) => {
    console.warn('Lỗi TTS:', err);
    if (onEnd) onEnd();
  };

  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeech() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function isSpeaking(): boolean {
  if ('speechSynthesis' in window) {
    return window.speechSynthesis.speaking;
  }
  return false;
}
