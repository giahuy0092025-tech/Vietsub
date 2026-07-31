import React, { useEffect, useState } from 'react';
import { SubtitleSettings, SubtitlePosition, SubtitleFontSize, DisplayMode, StylePreset } from '../types';
import { Settings2, X, Sliders, Volume2, Mic, Minimize2, EyeOff, Shield, Clock } from 'lucide-react';
import { getAvailableVoices, speakText } from '../utils/tts';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SubtitleSettings;
  onUpdateSettings: (settings: SubtitleSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (isOpen) {
      const vList = getAvailableVoices();
      setVoices(vList);

      if (vList.length === 0 && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = () => {
          setVoices(getAvailableVoices());
        };
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePosition = (position: SubtitlePosition) => {
    onUpdateSettings({ ...settings, position });
  };

  const handleFontSize = (fontSize: SubtitleFontSize) => {
    onUpdateSettings({ ...settings, fontSize });
  };

  const handleDisplayMode = (displayMode: DisplayMode) => {
    onUpdateSettings({ ...settings, displayMode });
  };

  const handleStylePreset = (stylePreset: StylePreset) => {
    onUpdateSettings({ ...settings, stylePreset });
  };

  const handleCompactToggle = () => {
    onUpdateSettings({ ...settings, compactVertical: !settings.compactVertical });
  };

  const handleTtsChange = (key: keyof SubtitleSettings['tts'], value: any) => {
    onUpdateSettings({
      ...settings,
      tts: {
        ...settings.tts,
        [key]: value,
      },
    });
  };

  const handleBlurChange = (key: keyof SubtitleSettings['blurWatermark'], value: any) => {
    onUpdateSettings({
      ...settings,
      blurWatermark: {
        ...settings.blurWatermark,
        [key]: value,
      },
    });
  };

  const handleBrandChange = (key: keyof SubtitleSettings['brandWatermark'], value: any) => {
    onUpdateSettings({
      ...settings,
      brandWatermark: {
        ...settings.brandWatermark,
        [key]: value,
      },
    });
  };

  const handleTestVoice = () => {
    speakText('Chào bạn! Đây là giọng đọc thử nghiệm phụ đề VietSub AI.', {
      pitch: settings.tts?.pitch ?? 1.0,
      rate: settings.tts?.rate ?? 1.0,
      voiceURI: settings.tts?.voiceURI ?? '',
      lang: 'vi-VN',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800 shrink-0">
          <div className="flex items-center space-x-2">
            <Settings2 className="w-5 h-5 text-pink-400" />
            <h3 className="text-base font-bold text-white">Cấu Hình Giao Diện & Giọng Đọc</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="py-4 space-y-6 text-xs overflow-y-auto pr-1 flex-1 custom-scrollbar">
          
          {/* Vertical Compact Mode Toggle */}
          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-between">
            <div className="space-y-0.5">
              <label className="font-bold text-white flex items-center space-x-1.5">
                <Minimize2 className="w-4 h-4 text-emerald-400" />
                <span>Thu Gọn Chiều Dọc Khung Phụ Đề</span>
              </label>
              <p className="text-[11px] text-zinc-400">
                Hiển thị gọn gàng từng câu khi phát, không tràn viền che khuất video
              </p>
            </div>
            <button
              onClick={handleCompactToggle}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                settings.compactVertical
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              {settings.compactVertical ? 'Đang Bật' : 'Đã Tắt'}
            </button>
          </div>

          {/* Audio Ducking & Voice Sync Controls */}
          <div className="p-3.5 bg-gradient-to-br from-zinc-950 to-zinc-900 border border-pink-900/40 rounded-xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2">
              <div className="flex items-center space-x-2">
                <Mic className="w-4 h-4 text-pink-400" />
                <h4 className="font-bold text-white text-xs">Căn Chỉnh Giọng Đọc & Giảm Âm Video Gốc</h4>
              </div>
              <button
                onClick={handleTestVoice}
                className="px-2.5 py-1 rounded-lg bg-pink-600/20 hover:bg-pink-600 text-pink-300 hover:text-white border border-pink-500/40 text-[11px] font-semibold flex items-center space-x-1 cursor-pointer transition-colors"
              >
                <Volume2 className="w-3 h-3 mr-1" />
                Nghe Thử
              </button>
            </div>

            {/* TTS Timing Offset (Khắc phục nói trễ / sớm) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-semibold text-zinc-200 flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Căn Thời Gian Giọng Đọc (Chống trễ/sớm):</span>
                </label>
                <span className="font-mono text-amber-300 font-bold">
                  {settings.tts?.delayOffset > 0
                    ? `Sớm +${settings.tts.delayOffset}s`
                    : settings.tts?.delayOffset < 0
                    ? `Trễ ${settings.tts.delayOffset}s`
                    : 'Chuẩn 0s'}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { value: -0.6, label: 'Trễ -0.6s' },
                  { value: -0.3, label: 'Trễ -0.3s' },
                  { value: 0.0, label: 'Chuẩn 0s' },
                  { value: 0.3, label: 'Sớm +0.3s' },
                  { value: 0.6, label: 'Sớm +0.6s' },
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => handleTtsChange('delayOffset', item.value)}
                    className={`py-1.5 px-1 rounded-lg font-semibold border text-[11px] transition-all cursor-pointer ${
                      settings.tts?.delayOffset === item.value
                        ? 'bg-amber-500 text-black border-amber-400 font-extrabold shadow-md'
                        : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Audio Ducking Volume */}
            <div>
              <label className="block font-semibold text-zinc-300 mb-1.5">
                Âm Lượng Video Gốc Khi VietSub Nói (Audio Ducking Mượt):
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { value: 10, label: '10% (Rất nhỏ)' },
                  { value: 20, label: '20% (Khuyên dùng)' },
                  { value: 30, label: '30% (Vừa)' },
                  { value: 50, label: '50% (To)' },
                  { value: 100, label: '100% (Tắt)' },
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => handleTtsChange('duckingVolume', item.value)}
                    className={`py-1.5 px-1 rounded-lg font-semibold border text-[11px] transition-all cursor-pointer ${
                      settings.tts?.duckingVolume === item.value
                        ? 'bg-pink-600 text-white border-pink-500 font-extrabold shadow-md'
                        : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                    }`}
                  >
                    {item.value === 100 ? 'Tắt' : `${item.value}%`}
                  </button>
                ))}
              </div>
            </div>

            {/* Voice Speed Rate */}
            <div>
              <label className="block font-semibold text-zinc-300 mb-1.5">Tốc Đọc Giọng (Rate):</label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { value: 0.8, label: '0.8x (Chậm)' },
                  { value: 1.0, label: '1.0x (Chuẩn)' },
                  { value: 1.25, label: '1.25x (Nhanh)' },
                  { value: 1.5, label: '1.5x (Rất nhanh)' },
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => handleTtsChange('rate', item.value)}
                    className={`py-1.5 px-2 rounded-lg font-semibold border transition-all cursor-pointer ${
                      settings.tts?.rate === item.value
                        ? 'bg-pink-600 text-white border-pink-500 shadow-md'
                        : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Voice Pitch */}
            <div>
              <label className="block font-semibold text-zinc-300 mb-1.5">Cao Độ Giọng (Pitch):</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 0.8, label: 'Trầm (0.8)' },
                  { value: 1.0, label: 'Bình Thường (1.0)' },
                  { value: 1.2, label: 'Bổng (1.2)' },
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => handleTtsChange('pitch', item.value)}
                    className={`py-1.5 px-2 rounded-lg font-semibold border transition-all cursor-pointer ${
                      settings.tts?.pitch === item.value
                        ? 'bg-pink-600 text-white border-pink-500 shadow-md'
                        : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Voice Selection Dropdown if voices exist */}
            {voices.length > 0 && (
              <div>
                <label className="block font-semibold text-zinc-300 mb-1">
                  Chọn Thiết Bị Giọng Nói (System Voice):
                </label>
                <select
                  value={settings.tts?.voiceURI || ''}
                  onChange={(e) => handleTtsChange('voiceURI', e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-zinc-200 focus:outline-none focus:ring-1 focus:ring-pink-500"
                >
                  <option value="">Tự động chọn giọng chuẩn nhất (Mặc định)</option>
                  {voices.map((v, idx) => (
                    <option key={`${v.voiceURI || v.name}-${idx}`} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Auto-Speak Toggle */}
            <div className="flex items-center justify-between pt-1 border-t border-zinc-800/80">
              <span className="font-semibold text-zinc-300">Tự động đọc VietSub khi phát video:</span>
              <button
                onClick={() => handleTtsChange('autoSpeak', !settings.tts?.autoSpeak)}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  settings.tts?.autoSpeak
                    ? 'bg-pink-600 text-white'
                    : 'bg-zinc-800 text-zinc-400'
                }`}
              >
                {settings.tts?.autoSpeak ? 'Đang Bật' : 'Tắt'}
              </button>
            </div>

          </div>

          {/* Blur Watermark Section (Làm Mờ Watermark / Sub Cũ) */}
          <div className="p-3.5 bg-zinc-950 border border-zinc-800 rounded-xl space-y-3">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
              <div className="flex items-center space-x-2">
                <EyeOff className="w-4 h-4 text-amber-400" />
                <h4 className="font-bold text-white text-xs">Làm Mờ Watermark & Sub Gốc Trung Quốc</h4>
              </div>
              <button
                onClick={() => handleBlurChange('enabled', !settings.blurWatermark?.enabled)}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  settings.blurWatermark?.enabled
                    ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                    : 'bg-zinc-800 text-zinc-400'
                }`}
              >
                {settings.blurWatermark?.enabled ? 'Đang Bật' : 'Tắt'}
              </button>
            </div>

            {settings.blurWatermark?.enabled && (
              <div className="space-y-3 pt-1">
                {/* Blur Presets */}
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Vị Trí Nhanh:</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { label: 'Dưới Cùng (Sub Cũ)', x: 10, y: 78, w: 80, h: 14 },
                      { label: 'Góc Trên Phải (Logo)', x: 65, y: 5, w: 30, h: 12 },
                      { label: 'Góc Trên Trái', x: 5, y: 5, w: 30, h: 12 },
                    ].map((p, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          handleBlurChange('x', p.x);
                          handleBlurChange('y', p.y);
                          handleBlurChange('width', p.w);
                          handleBlurChange('height', p.h);
                        }}
                        className="py-1 px-1 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-amber-500 text-[10px] font-medium"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sliders for Position and Dimensions */}
                <div className="grid grid-cols-2 gap-3 text-[11px]">
                  <div>
                    <label className="text-zinc-400">Ngang X ({settings.blurWatermark.x}%):</label>
                    <input
                      type="range"
                      min="0"
                      max="80"
                      value={settings.blurWatermark.x}
                      onChange={(e) => handleBlurChange('x', Number(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400">Dọc Y ({settings.blurWatermark.y}%):</label>
                    <input
                      type="range"
                      min="0"
                      max="90"
                      value={settings.blurWatermark.y}
                      onChange={(e) => handleBlurChange('y', Number(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400">Rộng Width ({settings.blurWatermark.width}%):</label>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={settings.blurWatermark.width}
                      onChange={(e) => handleBlurChange('width', Number(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400">Cao Height ({settings.blurWatermark.height}%):</label>
                    <input
                      type="range"
                      min="5"
                      max="50"
                      value={settings.blurWatermark.height}
                      onChange={(e) => handleBlurChange('height', Number(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Brand Watermark Section (Chèn Logo/Chữ Thương Hiệu) */}
          <div className="p-3.5 bg-zinc-950 border border-zinc-800 rounded-xl space-y-3">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-pink-400" />
                <h4 className="font-bold text-white text-xs">Chèn Watermark Thương Hiệu Video</h4>
              </div>
              <button
                onClick={() => handleBrandChange('enabled', !settings.brandWatermark?.enabled)}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  settings.brandWatermark?.enabled
                    ? 'bg-pink-600 text-white shadow-md shadow-pink-600/30'
                    : 'bg-zinc-800 text-zinc-400'
                }`}
              >
                {settings.brandWatermark?.enabled ? 'Đang Bật' : 'Tắt'}
              </button>
            </div>

            {settings.brandWatermark?.enabled && (
              <div className="space-y-3 pt-1">
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">Tên Kênh / Watermark Text:</label>
                  <input
                    type="text"
                    value={settings.brandWatermark.text}
                    onChange={(e) => handleBrandChange('text', e.target.value)}
                    placeholder="ví dụ: @toidepzai10_123"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-2 text-white text-xs focus:ring-1 focus:ring-pink-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">Vị Trí Hiển Thị:</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'top-right', label: 'Trên Cùng Phải' },
                      { id: 'top-left', label: 'Trên Cùng Trái' },
                      { id: 'bottom-right', label: 'Dưới Cùng Phải' },
                      { id: 'bottom-left', label: 'Dưới Cùng Trái' },
                    ].map((pos) => (
                      <button
                        key={pos.id}
                        onClick={() => handleBrandChange('position', pos.id)}
                        className={`py-1.5 px-2 rounded-lg border text-xs font-medium cursor-pointer ${
                          settings.brandWatermark.position === pos.id
                            ? 'bg-pink-600/30 border-pink-500 text-pink-300 font-bold'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                        }`}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[11px]">
                  <div>
                    <label className="text-zinc-400">Độ Trong Suốt ({Math.round((settings.brandWatermark.opacity || 0.85) * 100)}%):</label>
                    <input
                      type="range"
                      min="0.2"
                      max="1.0"
                      step="0.05"
                      value={settings.brandWatermark.opacity || 0.85}
                      onChange={(e) => handleBrandChange('opacity', Number(e.target.value))}
                      className="w-full accent-pink-500"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400">Màu Sắc:</label>
                    <div className="flex items-center space-x-2 mt-1">
                      {['#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ffffff'].map((color) => (
                        <button
                          key={color}
                          onClick={() => handleBrandChange('color', color)}
                          className={`w-6 h-6 rounded-full border-2 ${
                            settings.brandWatermark.color === color ? 'border-white scale-110' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Display Mode */}
          <div>
            <label className="block font-semibold text-zinc-300 mb-2">Ngôn Ngữ Hiển Thị Phụ Đề:</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'both', label: 'Trung + Việt' },
                { id: 'vi_only', label: 'Chỉ Tiếng Việt' },
                { id: 'zh_only', label: 'Chỉ Tiếng Trung' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleDisplayMode(item.id as DisplayMode)}
                  className={`py-2 px-2 rounded-xl font-semibold border transition-all cursor-pointer ${
                    settings.displayMode === item.id
                      ? 'bg-pink-600 text-white border-pink-500 shadow-md shadow-pink-600/30'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Position */}
          <div>
            <label className="block font-semibold text-zinc-300 mb-2">Vị Trí Phụ Đề Trên Video:</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'bottom', label: 'Dưới Cùng' },
                { id: 'center', label: 'Giữa Khung' },
                { id: 'top', label: 'Trên Cùng' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => handlePosition(item.id as SubtitlePosition)}
                  className={`py-2 px-2 rounded-xl font-semibold border transition-all cursor-pointer ${
                    settings.position === item.id
                      ? 'bg-pink-600 text-white border-pink-500 shadow-md shadow-pink-600/30'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div>
            <label className="block font-semibold text-zinc-300 mb-2">Kích Thước Chữ:</label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'sm', label: 'Nhỏ' },
                { id: 'md', label: 'Vừa' },
                { id: 'lg', label: 'Lớn' },
                { id: 'xl', label: 'Rất Lớn' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleFontSize(item.id as SubtitleFontSize)}
                  className={`py-2 px-2 rounded-xl font-semibold border transition-all cursor-pointer ${
                    settings.fontSize === item.id
                      ? 'bg-pink-600 text-white border-pink-500 shadow-md shadow-pink-600/30'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Style Preset */}
          <div>
            <label className="block font-semibold text-zinc-300 mb-2">Kiểu Phong Cách Subtitle:</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'dark_box', label: 'Nền Đen Bán Trong' },
                { id: 'text_shadow', label: 'Đổ Bóng Chữ Đen' },
                { id: 'yellow_accent', label: 'Chữ Vàng Nổi Bật' },
                { id: 'neon', label: 'Khung Neon Hồng' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleStylePreset(item.id as StylePreset)}
                  className={`py-2.5 px-3 rounded-xl font-semibold text-left border transition-all cursor-pointer ${
                    settings.stylePreset === item.id
                      ? 'bg-pink-600/20 text-pink-300 border-pink-500 ring-1 ring-pink-500/50'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs cursor-pointer transition-colors shrink-0 mt-2"
        >
          Hoàn Tất
        </button>

      </div>
    </div>
  );
};
