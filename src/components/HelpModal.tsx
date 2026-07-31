import React from 'react';
import { HelpCircle, X, Sparkles, CheckCircle2, Film, Download } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div className="flex items-center space-x-2">
            <HelpCircle className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-white">Hướng Dẫn Sử Dụng VietSub AI</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="py-5 space-y-4 text-xs text-zinc-300 max-h-[70vh] overflow-y-auto pr-1">
          
          <div className="flex items-start space-x-3 bg-zinc-950 p-3 rounded-xl border border-zinc-800">
            <span className="w-6 h-6 rounded-full bg-pink-950 text-pink-400 flex items-center justify-center font-bold shrink-0">1</span>
            <div>
              <p className="font-bold text-white">Tải Lên Video Tiếng Trung</p>
              <p className="text-zinc-400 mt-0.5">Chọn file video (.mp4, .webm) từ máy tính hoặc dán đường dẫn URL trực tiếp.</p>
            </div>
          </div>

          <div className="flex items-start space-x-3 bg-zinc-950 p-3 rounded-xl border border-zinc-800">
            <span className="w-6 h-6 rounded-full bg-pink-950 text-pink-400 flex items-center justify-center font-bold shrink-0">2</span>
            <div>
              <p className="font-bold text-white">Xử Lý Tự Động Bằng Gemini 3.6 Flash</p>
              <p className="text-zinc-400 mt-0.5">Hệ thống sẽ nén âm thanh và gửi tới Gemini AI để nhận diện giọng nói tiếng Trung, chia câu theo mốc thời gian và dịch sang tiếng Việt tự nhiên.</p>
            </div>
          </div>

          <div className="flex items-start space-x-3 bg-zinc-950 p-3 rounded-xl border border-zinc-800">
            <span className="w-6 h-6 rounded-full bg-pink-950 text-pink-400 flex items-center justify-center font-bold shrink-0">3</span>
            <div>
              <p className="font-bold text-white">Chỉnh Sửa Trực Tiếp & Xem Preview</p>
              <p className="text-zinc-400 mt-0.5">Chỉnh sửa tay từng câu bản dịch tiếng Việt, điều chỉnh thời gian bắt đầu/kết thúc hoặc gộp/xóa dòng. Video preview sẽ hiển thị phụ đề tương ứng theo thời gian thực.</p>
            </div>
          </div>

          <div className="flex items-start space-x-3 bg-zinc-950 p-3 rounded-xl border border-zinc-800">
            <span className="w-6 h-6 rounded-full bg-pink-950 text-pink-400 flex items-center justify-center font-bold shrink-0">4</span>
            <div>
              <p className="font-bold text-white">Xuất File .SRT, .VTT Hoặc Ghép Phụ Đề Cứng</p>
              <p className="text-zinc-400 mt-0.5">Tải file phụ đề chuẩn về máy hoặc sử dụng tính năng render video phụ đề cứng trực tiếp bằng trình duyệt.</p>
            </div>
          </div>

          <div className="p-3 bg-amber-950/30 border border-amber-800/50 rounded-xl text-amber-300">
            <p className="font-bold flex items-center">
              <Sparkles className="w-3.5 h-3.5 mr-1" />
              Mẹo nhỏ:
            </p>
            <p className="mt-1 text-[11px] text-amber-200/90">
              Bạn có thể nhập thêm "Gợi ý ngữ cảnh" (ví dụ: Phim kiếm hiệp, Vlog du lịch) ở màn hình tải lên để AI hiểu ngữ cảnh và dịch mượt mà hơn!
            </p>
          </div>

        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs cursor-pointer transition-colors"
        >
          Đã Hiểu
        </button>

      </div>
    </div>
  );
};
