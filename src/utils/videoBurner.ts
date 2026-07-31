import { SubtitleItem, SubtitleSettings } from '../types';

/**
 * Utility to render subtitles onto video using HTML5 Canvas and record to downloadable video file.
 */
export async function burnSubtitlesToVideo(
  videoElement: HTMLVideoElement,
  subtitles: SubtitleItem[],
  settings: SubtitleSettings,
  onProgress?: (percent: number) => void
): Promise<Blob> {
  return new Promise(async (resolve, reject) => {
    try {
      const width = videoElement.videoWidth || 1280;
      const height = videoElement.videoHeight || 720;

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        throw new Error('Không thể khởi tạo Canvas 2D context.');
      }

      // Prepare audio track if available
      const stream = canvas.captureStream(30); // 30 FPS
      try {
        const audioContext = new AudioContext();
        const source = audioContext.createMediaElementSource(videoElement);
        const dest = audioContext.createMediaStreamDestination();
        source.connect(dest);
        source.connect(audioContext.destination); // Keep playing sound
        dest.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
      } catch (e) {
        console.warn('Không thể thu âm thanh trực tiếp từ video element (có thể do CORS):', e);
      }

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : MediaRecorder.isTypeSupported('video/mp4')
        ? 'video/mp4'
        : 'video/webm';

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      const chunks: Blob[] = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType });
        resolve(blob);
      };

      const originalTime = videoElement.currentTime;
      const originalMuted = videoElement.muted;

      videoElement.currentTime = 0;
      videoElement.muted = true;

      await new Promise((r) => setTimeout(r, 200));

      mediaRecorder.start();
      await videoElement.play();

      const duration = videoElement.duration || 1;

      const drawFrame = () => {
        if (videoElement.paused || videoElement.ended) {
          mediaRecorder.stop();
          videoElement.currentTime = originalTime;
          videoElement.muted = originalMuted;
          return;
        }

        const currentTime = videoElement.currentTime;
        onProgress?.(Math.min(99, Math.round((currentTime / duration) * 100)));

        // 1. Draw video frame
        ctx.drawImage(videoElement, 0, 0, width, height);

        // 1b. Draw Watermark Blur / Cover Box
        if (settings.blurWatermark?.enabled) {
          const bw = settings.blurWatermark;
          const bx = (bw.x / 100) * width;
          const by = (bw.y / 100) * height;
          const bWidth = (bw.width / 100) * width;
          const bHeight = (bw.height / 100) * height;

          ctx.save();
          // Draw semi-opaque dark frosted mask for hardsub burn
          ctx.fillStyle = 'rgba(15, 15, 20, 0.88)';
          ctx.beginPath();
          ctx.roundRect(bx, by, bWidth, bHeight, 8);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }

        // 1c. Draw Brand Watermark Overlay
        if (settings.brandWatermark?.enabled && settings.brandWatermark.text) {
          ctx.save();
          const bm = settings.brandWatermark;
          const fontPx = Math.max(14, Math.round((height / 720) * 20));
          ctx.font = `bold ${fontPx}px sans-serif`;
          ctx.fillStyle = bm.color || '#ec4899';
          ctx.globalAlpha = bm.opacity ?? 0.85;

          const padding = fontPx;
          let wx = width - padding;
          let wy = padding + fontPx;
          ctx.textAlign = 'right';

          if (bm.position === 'top-left') {
            wx = padding;
            wy = padding + fontPx;
            ctx.textAlign = 'left';
          } else if (bm.position === 'bottom-left') {
            wx = padding;
            wy = height - padding;
            ctx.textAlign = 'left';
          } else if (bm.position === 'bottom-right') {
            wx = width - padding;
            wy = height - padding;
            ctx.textAlign = 'right';
          }

          // Background pill
          const textMetrics = ctx.measureText(bm.text);
          const bgW = textMetrics.width + fontPx;
          const bgH = fontPx * 1.5;
          const bgX = ctx.textAlign === 'right' ? wx - bgW + fontPx / 2 : wx - fontPx / 2;
          const bgY = wy - fontPx * 1.1;

          ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
          ctx.beginPath();
          ctx.roundRect(bgX, bgY, bgW, bgH, fontPx * 0.4);
          ctx.fill();

          ctx.fillStyle = bm.color || '#ec4899';
          ctx.fillText(bm.text, wx, wy);
          ctx.restore();
        }

        // 2. Find active subtitle
        const speechOffset = settings.tts?.delayOffset || 0;
        const adjustedTime = currentTime - speechOffset;
        const activeSub = subtitles.find(
          (s) => adjustedTime >= s.start && adjustedTime <= s.end
        );

        if (activeSub) {
          drawSubtitleOverlay(ctx, activeSub, width, height, settings);
        }

        requestAnimationFrame(drawFrame);
      };

      requestAnimationFrame(drawFrame);
    } catch (err) {
      reject(err);
    }
  });
}

function drawSubtitleOverlay(
  ctx: CanvasRenderingContext2D,
  sub: SubtitleItem,
  width: number,
  height: number,
  settings: SubtitleSettings
) {
  ctx.save();

  // Font sizing based on height
  const baseScale = height / 720;
  let fontSizePx = 28 * baseScale;
  if (settings.fontSize === 'sm') fontSizePx = 20 * baseScale;
  if (settings.fontSize === 'lg') fontSizePx = 36 * baseScale;
  if (settings.fontSize === 'xl') fontSizePx = 44 * baseScale;

  const fontStyle = `bold ${fontSizePx}px "Plus Jakarta Sans", sans-serif`;
  ctx.font = fontStyle;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Position
  let posY = height - 80 * baseScale;
  if (settings.position === 'center') posY = height / 2;
  if (settings.position === 'top') posY = 80 * baseScale;

  const lines: string[] = [];
  if (settings.displayMode === 'both') {
    if (sub.vi_text) lines.push(sub.vi_text);
    if (sub.zh_text) lines.push(sub.zh_text);
  } else if (settings.displayMode === 'vi_only') {
    if (sub.vi_text) lines.push(sub.vi_text);
  } else {
    if (sub.zh_text) lines.push(sub.zh_text);
  }

  if (lines.length === 0) {
    ctx.restore();
    return;
  }

  const lineHeight = fontSizePx * 1.35;
  const totalBoxHeight = lines.length * lineHeight + 20 * baseScale;

  // Background Box
  if (settings.stylePreset === 'dark_box') {
    ctx.fillStyle = `rgba(0, 0, 0, ${settings.bgOpacity || 0.75})`;
    let maxLineWidth = 0;
    lines.forEach((line) => {
      const w = ctx.measureText(line).width;
      if (w > maxLineWidth) maxLineWidth = w;
    });

    const boxWidth = Math.min(width - 40, maxLineWidth + 40 * baseScale);
    const boxX = (width - boxWidth) / 2;
    const boxY = posY - totalBoxHeight / 2;

    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxWidth, totalBoxHeight, 8 * baseScale);
    ctx.fill();
  }

  // Render text lines
  lines.forEach((line, idx) => {
    const lineY = posY - (totalBoxHeight / 2) + (idx + 0.5) * lineHeight + 10 * baseScale;

    if (settings.stylePreset === 'text_shadow') {
      ctx.shadowColor = 'black';
      ctx.shadowBlur = 8;
      ctx.lineWidth = 4 * baseScale;
      ctx.strokeStyle = 'black';
      ctx.strokeText(line, width / 2, lineY);
      ctx.fillStyle = idx === 0 && lines.length > 1 ? '#FFEA00' : '#FFFFFF';
    } else if (settings.stylePreset === 'yellow_accent') {
      ctx.fillStyle = idx === 0 ? '#FFE600' : '#FFFFFF';
    } else {
      ctx.fillStyle = '#FFFFFF';
    }

    ctx.fillText(line, width / 2, lineY);
  });

  ctx.restore();
}
