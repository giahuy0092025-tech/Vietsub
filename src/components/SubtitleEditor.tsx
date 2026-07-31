import React, { useState } from 'react';
import { SubtitleItem } from '../types';
import {
  Play,
  Plus,
  Trash2,
  Merge,
  Search,
  Clock,
  ArrowUpDown,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Volume2,
  Eraser,
} from 'lucide-react';
import { formatDisplayTime, parseTimeToSeconds } from '../utils/subtitles';
import { speakText, stopSpeech } from '../utils/tts';

interface SubtitleEditorProps {
  subtitles: SubtitleItem[];
  currentTime: number;
  onUpdateSubtitle: (updated: SubtitleItem[]) => void;
  onSeekTo: (seconds: number) => void;
  onSpeakSubtitle?: (text: string, lang?: string) => void;
}

export const SubtitleEditor: React.FC<SubtitleEditorProps> = ({
  subtitles,
  currentTime,
  onUpdateSubtitle,
  onSeekTo,
  onSpeakSubtitle,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [offsetValue, setOffsetValue] = useState<number>(0);
  const [currentlySpeakingId, setCurrentlySpeakingId] = useState<string | null>(null);

  // Filter subtitles based on search term
  const filteredSubtitles = subtitles.filter(
    (sub) =>
      sub.vi_text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.zh_text.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSpeakLine = (id: string, text: string, lang: 'vi-VN' | 'zh-CN' = 'vi-VN') => {
    if (currentlySpeakingId === id) {
      stopSpeech();
      setCurrentlySpeakingId(null);
      return;
    }

    if (!text) return;
    setCurrentlySpeakingId(id);

    if (onSpeakSubtitle) {
      onSpeakSubtitle(text, lang);
    } else {
      speakText(text, { lang });
    }

    // Auto reset state after ~4s
    setTimeout(() => {
      setCurrentlySpeakingId(null);
    }, 4000);
  };

  // Clean and auto-capitalize Vietnamese subtitles
  const handleAutoPolishText = () => {
    const updated = subtitles.map((s) => {
      let text = s.vi_text.trim();
      if (!text) return s;
      // Capitalize first letter
      text = text.charAt(0).toUpperCase() + text.slice(1);
      // Remove double spaces
      text = text.replace(/\s+/g, ' ');
      return { ...s, vi_text: text };
    });
    onUpdateSubtitle(updated);
  };

  // Clear all Chinese Subtitles (Xóa Phụ Đề Trung)
  const handleClearChineseSubtitles = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa toàn bộ phụ đề Tiếng Trung gốc?')) {
      const updated = subtitles.map((s) => ({ ...s, zh_text: '' }));
      onUpdateSubtitle(updated);
    }
  };

  const handleFieldChange = (
    id: string,
    field: keyof SubtitleItem,
    value: string | number
  ) => {
    const updated = subtitles.map((sub) => {
      if (sub.id === id) {
        return { ...sub, [field]: value };
      }
      return sub;
    });
    onUpdateSubtitle(updated);
  };

  const handleTimeBlur = (
    id: string,
    field: 'start' | 'end',
    timeStr: string
  ) => {
    const seconds = parseTimeToSeconds(timeStr);
    handleFieldChange(id, field, seconds);
  };

  const handleAdjustTime = (id: string, field: 'start' | 'end', delta: number) => {
    const updated = subtitles.map((sub) => {
      if (sub.id === id) {
        const currentVal = sub[field];
        const newVal = Math.max(0, parseFloat((currentVal + delta).toFixed(2)));
        return { ...sub, [field]: newVal };
      }
      return sub;
    });
    onUpdateSubtitle(updated);
  };

  const handleAddLine = (afterIndex?: number) => {
    const index = afterIndex !== undefined ? afterIndex : subtitles.length - 1;
    const prevSub = subtitles[index];
    const newStart = prevSub ? parseFloat((prevSub.end + 0.2).toFixed(2)) : 0;
    const newEnd = prevSub ? parseFloat((prevSub.end + 3.0).toFixed(2)) : 3;

    const newItem: SubtitleItem = {
      id: `sub-${Date.now()}`,
      start: newStart,
      end: newEnd,
      zh_text: '',
      vi_text: 'Phụ đề mới...',
    };

    const newSubs = [...subtitles];
    if (afterIndex !== undefined) {
      newSubs.splice(afterIndex + 1, 0, newItem);
    } else {
      newSubs.push(newItem);
    }
    onUpdateSubtitle(newSubs);
  };

  const handleDeleteLine = (id: string) => {
    const updated = subtitles.filter((s) => s.id !== id);
    onUpdateSubtitle(updated);
  };

  const handleMergeNext = (index: number) => {
    if (index >= subtitles.length - 1) return;
    const current = subtitles[index];
    const next = subtitles[index + 1];

    const mergedItem: SubtitleItem = {
      ...current,
      end: next.end,
      zh_text: `${current.zh_text} ${next.zh_text}`.trim(),
      vi_text: `${current.vi_text} ${next.vi_text}`.trim(),
    };

    const newSubs = [...subtitles];
    newSubs.splice(index, 2, mergedItem);
    onUpdateSubtitle(newSubs);
  };

  const handleApplyShiftOffset = (secondsDelta: number) => {
    const updated = subtitles.map((sub) => ({
      ...sub,
      start: Math.max(0, parseFloat((sub.start + secondsDelta).toFixed(2))),
      end: Math.max(0.1, parseFloat((sub.end + secondsDelta).toFixed(2))),
    }));
    onUpdateSubtitle(updated);
  };

  const handleSortChronological = () => {
    const sorted = [...subtitles].sort((a, b) => a.start - b.start);
    onUpdateSubtitle(sorted);
  };

  return (
    <div className="w-full bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 sm:p-6 shadow-2xl flex flex-col h-full">
      
      {/* Editor Header & Actions Toolbar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 mb-4 pb-4 border-b border-zinc-800">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center">
            <span>Bảng Phụ Đề Chỉnh Sửa</span>
            <span className="ml-2 px-2 py-0.5 text-xs font-semibold rounded-full bg-pink-950/80 text-pink-300 border border-pink-800/60">
              {subtitles.length} dòng
            </span>
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Nhấp trực tiếp để sửa văn bản hoặc mốc thời gian. Bấm "Phát" để xem đúng đoạn video.
          </p>
        </div>

        {/* Global Toolbar Controls */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Shift Time Offset Buttons */}
          <div className="flex items-center space-x-1 bg-zinc-950 border border-zinc-800 rounded-xl p-1 text-xs">
            <span className="text-zinc-400 px-1 font-semibold flex items-center">
              <Clock className="w-3 h-3 mr-1 text-pink-400" /> Dịch:
            </span>
            <button
              onClick={() => handleApplyShiftOffset(-0.5)}
              className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
              title="Lùi toàn bộ phụ đề -0.5s"
            >
              -0.5s
            </button>
            <button
              onClick={() => handleApplyShiftOffset(0.5)}
              className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
              title="Tăng toàn bộ phụ đề +0.5s"
            >
              +0.5s
            </button>
          </div>

          <button
            onClick={handleAutoPolishText}
            className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-pink-300 text-xs font-semibold border border-zinc-700 flex items-center cursor-pointer transition-colors"
            title="Tự động viết hoa chữ đầu câu và chuẩn hóa khoảng trắng"
          >
            <Sparkles className="w-3.5 h-3.5 mr-1 text-pink-400" />
            Chuẩn hóa Chữ
          </button>

          <button
            onClick={handleSortChronological}
            className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700 flex items-center cursor-pointer"
            title="Sắp xếp danh sách phụ đề theo mốc thời gian"
          >
            <ArrowUpDown className="w-3.5 h-3.5 mr-1 text-amber-400" />
            Sắp xếp
          </button>

          <button
            onClick={handleClearChineseSubtitles}
            className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-red-950/80 hover:border-red-800 text-zinc-300 hover:text-red-300 text-xs font-semibold border border-zinc-700 flex items-center cursor-pointer transition-colors"
            title="Xóa toàn bộ phụ đề Tiếng Trung gốc"
          >
            <Eraser className="w-3.5 h-3.5 mr-1 text-red-400" />
            Xóa Phụ Đề Trung
          </button>

          <button
            onClick={() => handleAddLine()}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-red-600 hover:from-pink-500 hover:to-red-500 text-white text-xs font-bold flex items-center shadow-md cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Thêm Dòng
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mb-4">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Tìm kiếm từ khóa tiếng Việt hoặc tiếng Trung..."
          className="w-full pl-10 pr-4 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-pink-500"
        />
      </div>

      {/* Subtitles Table / Scrollable Container */}
      <div className="overflow-y-auto max-h-[500px] pr-1 space-y-3 custom-scrollbar">
        {filteredSubtitles.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-zinc-800 rounded-xl">
            <p className="text-sm font-semibold text-zinc-400">Không tìm thấy dòng phụ đề nào.</p>
            <p className="text-xs text-zinc-600 mt-1">Bấm "Thêm Dòng" để tạo phụ đề mới.</p>
          </div>
        ) : (
          filteredSubtitles.map((sub, idx) => {
            const originalIndex = subtitles.findIndex((s) => s.id === sub.id);
            const isActive = currentTime >= sub.start && currentTime <= sub.end;

            return (
              <div
                key={sub.id}
                className={`p-3 sm:p-4 rounded-xl border transition-all duration-150 ${
                  isActive
                    ? 'bg-pink-950/20 border-pink-500/80 ring-1 ring-pink-500/50 shadow-lg shadow-pink-950/30'
                    : 'bg-zinc-950/60 border-zinc-800/80 hover:border-zinc-700'
                }`}
              >
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3">
                  
                  {/* Left: Index & Timestamp Controls */}
                  <div className="flex items-center space-x-2 shrink-0">
                    <span
                      className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center ${
                        isActive ? 'bg-pink-600 text-white' : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {originalIndex + 1}
                    </span>

                    {/* Start Time Field */}
                    <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-1 text-xs font-mono">
                      <button
                        onClick={() => handleAdjustTime(sub.id, 'start', -0.2)}
                        className="px-1 text-zinc-400 hover:text-white cursor-pointer"
                        title="-0.2s"
                      >
                        -
                      </button>
                      <input
                        type="text"
                        defaultValue={formatDisplayTime(sub.start)}
                        key={`start-${sub.id}-${sub.start}`}
                        onBlur={(e) => handleTimeBlur(sub.id, 'start', e.target.value)}
                        className="w-14 text-center text-amber-300 font-bold bg-transparent focus:outline-none"
                      />
                      <button
                        onClick={() => handleAdjustTime(sub.id, 'start', 0.2)}
                        className="px-1 text-zinc-400 hover:text-white cursor-pointer"
                        title="+0.2s"
                      >
                        +
                      </button>
                    </div>

                    <span className="text-zinc-600 text-xs">➔</span>

                    {/* End Time Field */}
                    <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-1 text-xs font-mono">
                      <button
                        onClick={() => handleAdjustTime(sub.id, 'end', -0.2)}
                        className="px-1 text-zinc-400 hover:text-white cursor-pointer"
                        title="-0.2s"
                      >
                        -
                      </button>
                      <input
                        type="text"
                        defaultValue={formatDisplayTime(sub.end)}
                        key={`end-${sub.id}-${sub.end}`}
                        onBlur={(e) => handleTimeBlur(sub.id, 'end', e.target.value)}
                        className="w-14 text-center text-amber-300 font-bold bg-transparent focus:outline-none"
                      />
                      <button
                        onClick={() => handleAdjustTime(sub.id, 'end', 0.2)}
                        className="px-1 text-zinc-400 hover:text-white cursor-pointer"
                        title="+0.2s"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Middle: Text Editors (Chinese & Vietnamese) */}
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                    {/* Chinese Text Field */}
                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-0.5">
                        Tiếng Trung Gốc (zh)
                      </label>
                      <input
                        type="text"
                        value={sub.zh_text}
                        onChange={(e) =>
                          handleFieldChange(sub.id, 'zh_text', e.target.value)
                        }
                        placeholder="Văn bản tiếng Trung..."
                        className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-pink-500"
                      />
                    </div>

                    {/* Vietnamese Translation Field */}
                    <div>
                      <label className="block text-[10px] font-semibold text-pink-400/80 uppercase tracking-wider mb-0.5">
                        Bản Dịch Tiếng Việt (vi)
                      </label>
                      <input
                        type="text"
                        value={sub.vi_text}
                        onChange={(e) =>
                          handleFieldChange(sub.id, 'vi_text', e.target.value)
                        }
                        placeholder="Nhập bản dịch tiếng Việt..."
                        className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white font-medium placeholder-zinc-600 focus:outline-none focus:border-pink-500"
                      />
                    </div>
                  </div>

                  {/* Right: Item Action Buttons */}
                  <div className="flex items-center space-x-1 shrink-0 self-end lg:self-center">
                    <button
                      onClick={() => handleSpeakLine(sub.id, sub.vi_text, 'vi-VN')}
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                        currentlySpeakingId === sub.id
                          ? 'bg-amber-500 text-black border-amber-400 animate-pulse'
                          : 'bg-zinc-900 border-zinc-800 hover:bg-zinc-800 text-amber-400 hover:text-amber-300'
                      }`}
                      title="Đọc phụ đề bằng Text-to-Speech (Tiếng Việt)"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onSeekTo(sub.start)}
                      className="p-1.5 rounded-lg bg-pink-950/60 border border-pink-800/60 hover:bg-pink-600 text-pink-300 hover:text-white transition-colors cursor-pointer"
                      title="Phát thử đoạn video này"
                    >
                      <Play className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleAddLine(originalIndex)}
                      className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                      title="Chèn thêm dòng phía dưới"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>

                    {originalIndex < subtitles.length - 1 && (
                      <button
                        onClick={() => handleMergeNext(originalIndex)}
                        className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-amber-400 transition-colors cursor-pointer"
                        title="Gộp dòng này với dòng tiếp theo"
                      >
                        <Merge className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      onClick={() => handleDeleteLine(sub.id)}
                      className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-red-950 hover:text-red-400 text-zinc-500 transition-colors cursor-pointer"
                      title="Xóa dòng phụ đề này"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
