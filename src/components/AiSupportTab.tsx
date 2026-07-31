import React, { useState, useRef, useEffect } from 'react';
import { SubtitleItem } from '../types';
import { Bot, Send, User, Sparkles, X, RefreshCw, Copy, Check, MessageSquare, Lightbulb } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  time: string;
}

interface AiSupportTabProps {
  isOpen: boolean;
  onClose: () => void;
  subtitles: SubtitleItem[];
}

const SAMPLE_PROMPTS = [
  'Dịch mượt lại toàn bộ phụ đề sang văn phong hài hước',
  'Giải thích từ vựng tiếng Trung trong video này',
  'Hướng dẫn xuất file .SRT chuẩn để đính kèm TikTok',
  'Mẹo làm video TikTok triệu view từ clip Trung Quốc',
];

export const AiSupportTab: React.FC<AiSupportTabProps> = ({
  isOpen,
  onClose,
  subtitles,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Xin chào! Tôi là **Trợ Lý AI VietSub** 🤖✨\nTôi có thể giúp bạn dịch thuật tiếng Trung - Việt, giải thích từ vựng, tối ưu phụ đề mượt mà, hoặc hướng dẫn mẹo làm video TikTok/Douyin hay nhất. Bạn cần trợ giúp gì?',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Build history payload for server
      const conversationHistory = [...messages, userMsg].map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: conversationHistory,
          subtitlesContext: subtitles,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Không thể kết nối với Trợ Lý AI.');
      }

      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        role: 'model',
        text: data.reply || 'Cảm ơn bạn đã nhắn tin!',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      console.error('Lỗi khi gửi tin nhắn tới AI Chat:', err);
      const errorMsg: Message = {
        id: `err-${Date.now()}`,
        role: 'model',
        text: `⚠️ Đã xảy ra lỗi: ${err.message || 'Không thể kết nối dịch vụ AI.'}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm animate-fade-in">
      {/* Side Drawer Container */}
      <div className="relative w-full max-w-lg bg-zinc-900 border-l border-zinc-800 h-full flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 bg-zinc-950 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-pink-600/30">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-bold text-white">Trợ Lý AI VietSub</h3>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
                  Gemini 3.6 Flash
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">Hỗ trợ dịch thuật, giải thích tiếng Trung & tạo video</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Context Banner */}
        {subtitles.length > 0 && (
          <div className="px-4 py-2 bg-pink-950/40 border-b border-pink-900/50 flex items-center justify-between text-xs text-pink-300">
            <span className="flex items-center truncate">
              <Sparkles className="w-3.5 h-3.5 mr-1.5 shrink-0 text-amber-400" />
              <span>Đang kết nối ngữ cảnh: <strong className="font-mono">{subtitles.length} câu phụ đề</strong></span>
            </span>
          </div>
        )}

        {/* Chat Messages List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start space-x-2.5 ${
                m.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
              }`}
            >
              {/* Avatar */}
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                  m.role === 'user'
                    ? 'bg-pink-600 text-white'
                    : 'bg-zinc-800 text-amber-400 border border-zinc-700'
                }`}
              >
                {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Bubble */}
              <div className={`group relative max-w-[85%] space-y-1`}>
                <div
                  className={`p-3 rounded-2xl text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-pink-600 text-white rounded-tr-none'
                      : 'bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-tl-none'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                </div>

                <div
                  className={`flex items-center space-x-2 text-[10px] text-zinc-500 ${
                    m.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <span>{m.time}</span>
                  {m.role === 'model' && (
                    <button
                      onClick={() => handleCopy(m.id, m.text)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-zinc-400 hover:text-white cursor-pointer"
                      title="Sao chép phản hồi"
                    >
                      {copiedId === m.id ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center space-x-2 text-xs text-pink-400 p-2 bg-zinc-950/80 rounded-xl border border-zinc-800 w-fit animate-pulse">
              <Bot className="w-4 h-4 animate-spin" />
              <span>Trợ lý AI đang suy nghĩ & soạn câu trả lời...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggestion Prompts */}
        <div className="p-3 border-t border-zinc-800 bg-zinc-950/80">
          <p className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-2 flex items-center">
            <Lightbulb className="w-3 h-3 mr-1 text-amber-400" /> Gợi ý câu hỏi nhanh:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(prompt)}
                disabled={loading}
                className="text-[11px] py-1 px-2.5 rounded-lg bg-zinc-900 hover:bg-pink-950/80 hover:text-pink-300 border border-zinc-800 hover:border-pink-800 text-zinc-300 transition-all cursor-pointer truncate max-w-full text-left"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form */}
        <div className="p-3 border-t border-zinc-800 bg-zinc-950">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center space-x-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi AI về từ vựng, bản dịch hoặc cách làm video..."
              disabled={loading}
              className="flex-1 px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-pink-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="p-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold cursor-pointer transition-colors shadow-md"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
