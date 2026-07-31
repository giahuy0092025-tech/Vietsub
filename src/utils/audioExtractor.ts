/**
 * Helper to extract audio track from a video file in the browser,
 * convert it to a lightweight 16kHz mono WAV file base64 string,
 * suitable for fast Gemini API multimodal processing.
 */

export async function extractAudioFromVideoFile(
  file: File,
  onProgress?: (percent: number, message: string) => void
): Promise<{ base64Data: string; mimeType: string }> {
  onProgress?.(10, 'Đang đọc dữ liệu video...');

  // Fallback if file is already a small audio file
  if (file.type.startsWith('audio/') && file.size < 15 * 1024 * 1024) {
    onProgress?.(50, 'Đang chuẩn bị file âm thanh...');
    const arrayBuffer = await file.arrayBuffer();
    const base64 = bufferToBase64(arrayBuffer);
    onProgress?.(100, 'Trích xuất âm thanh thành công!');
    return { base64Data: base64, mimeType: file.type || 'audio/wav' };
  }

  try {
    onProgress?.(25, 'Đang đọc khung âm thanh từ file video...');
    const arrayBuffer = await file.arrayBuffer();

    onProgress?.(45, 'Đang giải mã tín hiệu âm thanh (AudioContext)...');
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Decode audio data from video/audio file
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
    
    onProgress?.(70, 'Đang nén âm thanh về định dạng WAV 16kHz đơn kênh (Mono)...');
    
    // Convert audio buffer to 16kHz Mono WAV buffer to optimize payload size
    const wavBuffer = audioBufferToWav(audioBuffer, 16000);
    
    onProgress?.(90, 'Đang mã hóa Base64...');
    const base64Data = bufferToBase64(wavBuffer);

    audioContext.close();

    onProgress?.(100, 'Trích xuất âm thanh hoàn tất!');
    return {
      base64Data,
      mimeType: 'audio/wav',
    };
  } catch (err) {
    console.warn('Không thể giải mã âm thanh qua AudioContext, chuyển sang mã hóa trực tiếp file:', err);
    onProgress?.(60, 'Chuyển sang chế độ đọc file trực tiếp...');
    
    // Direct file base64 read fallback
    const arrayBuffer = await file.arrayBuffer();
    const base64Data = bufferToBase64(arrayBuffer);
    return {
      base64Data,
      mimeType: file.type || 'video/mp4',
    };
  }
}

/**
 * Convert ArrayBuffer to Base64 string in chunks to avoid call stack size exceeded
 */
function bufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  const chunkSize = 0x8000; // 32KB chunks

  for (let i = 0; i < len; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, len));
    binary += String.fromCharCode.apply(null, chunk as unknown as number[]);
  }

  return btoa(binary);
}

/**
 * Convert AudioBuffer to 16kHz Mono WAV ArrayBuffer
 */
function audioBufferToWav(buffer: AudioBuffer, targetSampleRate = 16000): ArrayBuffer {
  const numberOfChannels = 1; // Convert to Mono for speech recognition
  const originalSampleRate = buffer.sampleRate;
  const originalLength = buffer.length;
  
  // Calculate resampled length
  const targetLength = Math.floor(originalLength * (targetSampleRate / originalSampleRate));
  
  // Mix all channels down to single mono float array
  const monoData = new Float32Array(originalLength);
  const numSrcChannels = buffer.numberOfChannels;
  
  for (let c = 0; c < numSrcChannels; c++) {
    const channelData = buffer.getChannelData(c);
    for (let i = 0; i < originalLength; i++) {
      monoData[i] += channelData[i] / numSrcChannels;
    }
  }

  // Simple linear interpolation resampling
  const resampledData = new Float32Array(targetLength);
  const ratio = originalSampleRate / targetSampleRate;
  
  for (let i = 0; i < targetLength; i++) {
    const originIndex = i * ratio;
    const index1 = Math.floor(originIndex);
    const index2 = Math.min(index1 + 1, originalLength - 1);
    const interpolation = originIndex - index1;
    resampledData[i] = monoData[index1] * (1 - interpolation) + monoData[index2] * interpolation;
  }

  // Create WAV header & PCM data
  const dataLength = targetLength * 2; // 16-bit PCM = 2 bytes per sample
  const bufferLength = 44 + dataLength; // 44 bytes header + PCM
  const wavArrayBuffer = new ArrayBuffer(bufferLength);
  const view = new DataView(wavArrayBuffer);

  // Helper to write string to DataView
  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  /* RIFF identifier */
  writeString(0, 'RIFF');
  /* RIFF chunk length */
  view.setUint32(4, 36 + dataLength, true);
  /* RIFF type */
  writeString(8, 'WAVE');
  /* format chunk identifier */
  writeString(12, 'fmt ');
  /* format chunk length */
  view.setUint32(16, 16, true);
  /* sample format (raw PCM) */
  view.setUint16(20, 1, true);
  /* channel count */
  view.setUint16(22, numberOfChannels, true);
  /* sample rate */
  view.setUint32(24, targetSampleRate, true);
  /* byte rate (sample rate * block align) */
  view.setUint32(28, targetSampleRate * numberOfChannels * 2, true);
  /* block align (channel count * bytes per sample) */
  view.setUint16(32, numberOfChannels * 2, true);
  /* bits per sample */
  view.setUint16(34, 16, true);
  /* data chunk identifier */
  writeString(36, 'data');
  /* data chunk length */
  view.setUint32(40, dataLength, true);

  // Write 16-bit PCM resampled samples
  let offset = 44;
  for (let i = 0; i < resampledData.length; i++) {
    let s = Math.max(-1, Math.min(1, resampledData[i]));
    s = s < 0 ? s * 0x8000 : s * 0x7fff;
    view.setInt16(offset, s, true);
    offset += 2;
  }

  return wavArrayBuffer;
}
