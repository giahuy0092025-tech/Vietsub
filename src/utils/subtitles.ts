import { SubtitleItem } from '../types';

/**
 * Format seconds into HH:MM:SS,mmm (SRT)
 */
export function formatSrtTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) seconds = 0;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const millis = Math.round((seconds % 1) * 1000);

  const pad = (num: number, size = 2) => num.toString().padStart(size, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(secs)},${pad(millis, 3)}`;
}

/**
 * Format seconds into HH:MM:SS.mmm (VTT)
 */
export function formatVttTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) seconds = 0;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const millis = Math.round((seconds % 1) * 1000);

  const pad = (num: number, size = 2) => num.toString().padStart(size, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(secs)}.${pad(millis, 3)}`;
}

/**
 * Format seconds into user friendly string MM:SS.s
 */
export function formatDisplayTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) seconds = 0;
  const minutes = Math.floor(seconds / 60);
  const secs = (seconds % 60).toFixed(1);
  const padSecs = parseFloat(secs) < 10 ? `0${secs}` : secs;
  return `${minutes.toString().padStart(2, '0')}:${padSecs}`;
}

/**
 * Parse time string (e.g. "00:01:23.450" or "01:23.4" or "83.4") to seconds number
 */
export function parseTimeToSeconds(timeStr: string): number {
  if (!timeStr) return 0;
  const str = timeStr.trim().replace(',', '.');
  
  // If it's already a number
  if (!isNaN(Number(str))) {
    return Math.max(0, Number(str));
  }

  const parts = str.split(':');
  if (parts.length === 3) {
    const h = parseFloat(parts[0]) || 0;
    const m = parseFloat(parts[1]) || 0;
    const s = parseFloat(parts[2]) || 0;
    return h * 3600 + m * 60 + s;
  } else if (parts.length === 2) {
    const m = parseFloat(parts[0]) || 0;
    const s = parseFloat(parts[1]) || 0;
    return m * 60 + s;
  }
  
  return 0;
}

/**
 * Export SubtitleItem[] to SRT format
 */
export function generateSrtContent(subtitles: SubtitleItem[]): string {
  return subtitles
    .map((sub, index) => {
      const startTime = formatSrtTime(sub.start);
      const endTime = formatSrtTime(sub.end);
      const text = sub.zh_text 
        ? `${sub.vi_text}\n${sub.zh_text}` 
        : sub.vi_text;

      return `${index + 1}\n${startTime} --> ${endTime}\n${text}\n`;
    })
    .join('\n');
}

/**
 * Export SubtitleItem[] to WebVTT format
 */
export function generateVttContent(subtitles: SubtitleItem[]): string {
  let content = 'WEBVTT - VietSub AI Generated\n\n';
  content += subtitles
    .map((sub, index) => {
      const startTime = formatVttTime(sub.start);
      const endTime = formatVttTime(sub.end);
      const text = sub.zh_text 
        ? `${sub.vi_text}\n${sub.zh_text}` 
        : sub.vi_text;

      return `${index + 1}\n${startTime} --> ${endTime}\n${text}\n`;
    })
    .join('\n');
  return content;
}

/**
 * Export plain text transcript
 */
export function generateTextContent(subtitles: SubtitleItem[], includeChinese = true): string {
  return subtitles
    .map((sub) => {
      const time = `[${formatDisplayTime(sub.start)} -> ${formatDisplayTime(sub.end)}]`;
      if (includeChinese && sub.zh_text) {
        return `${time}\nTrung: ${sub.zh_text}\nViệt: ${sub.vi_text}\n`;
      }
      return `${time} ${sub.vi_text}`;
    })
    .join('\n\n');
}

/**
 * Browser file download trigger
 */
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Sample Subtitles for Demo/Testing
 */
export const SAMPLE_SUBTITLES: SubtitleItem[] = [
  {
    id: 'sub-1',
    start: 0.8,
    end: 3.5,
    zh_text: '大家好，欢迎来到今天的中文Vlog！',
    vi_text: 'Xin chào mọi người, chào mừng các bạn đến với Vlog tiếng Trung hôm nay!',
  },
  {
    id: 'sub-2',
    start: 3.8,
    end: 6.2,
    zh_text: '今天我要带大家去探索北京最地道的美食。',
    vi_text: 'Hôm nay mình sẽ dẫn mọi người đi khám phá những món ăn chuẩn vị nhất Bắc Kinh.',
  },
  {
    id: 'sub-3',
    start: 6.5,
    end: 9.8,
    zh_text: '这里的北京烤鸭皮酥肉嫩，真的太香了！',
    vi_text: 'Vịt quay Bắc Kinh ở đây da giòn thịt mềm, thật sự quá là thơm luôn!',
  },
  {
    id: 'sub-4',
    start: 10.2,
    end: 13.5,
    zh_text: '如果你也喜欢看短视频，记得点赞关注我哦。',
    vi_text: 'Nếu bạn cũng thích xem video ngắn, nhớ thả tim và theo dõi mình nhé.',
  },
  {
    id: 'sub-5',
    start: 14.0,
    end: 17.2,
    zh_text: '我们下期视频再见，拜拜！',
    vi_text: 'Hẹn gặp lại các bạn ở các video tiếp theo, tạm biệt!',
  },
];
