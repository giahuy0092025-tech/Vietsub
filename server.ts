import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload limit to support base64 audio/video payloads
  app.use(express.json({ limit: "100mb" }));
  app.use(express.urlencoded({ limit: "100mb", extended: true }));

  // Initialize Gemini Client lazily or safely
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY chưa được cấu hình trong môi trường hệ thống.");
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // API Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // API Chat Assistant (Tab Hỗ trợ AI trả lời)
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages = [], subtitlesContext = [] } = req.body;

      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: "Nội dung tin nhắn không hợp lệ." });
      }

      const ai = getGeminiClient();

      let contextSummary = "";
      if (Array.isArray(subtitlesContext) && subtitlesContext.length > 0) {
        contextSummary = `
Dữ liệu phụ đề video hiện tại của người dùng (${subtitlesContext.length} câu):
${subtitlesContext.slice(0, 15).map((s, i) => `${i + 1}. [${s.start}s - ${s.end}s] Trung: "${s.zh_text}" ➔ Việt: "${s.vi_text}"`).join("\n")}
${subtitlesContext.length > 15 ? `...và ${subtitlesContext.length - 15} câu khác.` : ""}
        `.trim();
      }

      const systemInstruction = `
Bạn là Trợ Lý AI VietSub thông minh, am hiểu sâu sắc về dịch thuật Tiếng Trung - Tiếng Việt, biên tập phụ đề video, văn hóa Trung Hoa, và sáng tạo nội dung video ngắn (TikTok, Douyin, YouTube Shorts, Reels).

Nhiệm vụ của bạn:
1. Giải đáp thắc mắc dịch thuật, từ vựng, pinyin, ngữ pháp tiếng Trung trong video.
2. Đưa ra gợi ý chỉnh sửa phụ đề tự nhiên, xuôi văn phong hơn khi người dùng yêu cầu.
3. Hướng dẫn sử dụng công cụ VietSub AI, cách chỉnh sửa mốc thời gian, xuất file .SRT, .VTT, ghép phụ đề cứng.
4. Chia sẻ mẹo làm video TikTok thu hút triệu view, chọn nhạc nền, viết caption hay.
5. Luôn trả lời bằng Tiếng Việt thân thiện, lịch sự, sử dụng Markdown (bôi đen, danh sách, bảng) rõ ràng.

${contextSummary}
      `.trim();

      // Format conversation contents for Gemini API
      const geminiContents = messages.map((m: any) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.text }],
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: geminiContents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const replyText = response.text || "Xin lỗi, tôi chưa thể trả lời câu hỏi này lúc này. Vui lòng thử lại!";

      return res.json({
        success: true,
        reply: replyText,
      });
    } catch (err: any) {
      console.error("Lỗi server /api/chat:", err);
      return res.status(500).json({
        error: err.message || "Đã xảy ra lỗi kết nối với Trợ Lý AI VietSub.",
      });
    }
  });

  // API Generate Subtitles from Audio / Video
  app.post("/api/subtitles", async (req, res) => {
    try {
      const { fileData, mimeType = "audio/wav", customContext = "" } = req.body;

      if (!fileData) {
        return res.status(400).json({ error: "Không tìm thấy dữ liệu file âm thanh/video." });
      }

      const ai = getGeminiClient();

      const systemInstruction = `
Bạn là chuyên gia biên dịch phụ đề video Tiếng Trung - Tiếng Việt chuyên nghiệp cao cấp.
Nhiệm vụ của bạn:
1. Lắng nghe cẩn thận từng câu thoại tiếng Trung (Mandarin/bản ngữ/đối thoại) từ dữ liệu được truyền vào.
2. Tách chính xác mốc thời gian bắt đầu (start) và kết thúc (end) tính bằng giây (chữ số thập phân, ví dụ: 1.25) cho từng câu/cụm từ thoại ngắn.
3. Nhận diện chuẩn văn bản Tiếng Trung gốc (zh_text, giản thể).
4. Dịch sang Tiếng Việt (vi_text) tự nhiên, xuôi tai, hợp văn phong đối thoại phim/vlog/tin tức (tuyệt đối không dịch máy cứng nhắc).
5. Chỉ trả về dữ liệu đúng định dạng JSON Mảng theo Schema được yêu cầu, không kèm thêm markdown hay lời giải thích nào khác.
${customContext ? `Gợi ý ngữ cảnh thêm từ người dùng: ${customContext}` : ""}
      `.trim();

      // Call Gemini 3.6 Flash
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: [
          {
            inlineData: {
              data: fileData,
              mimeType: mimeType,
            },
          },
          {
            text: "Hãy phân tích video/âm thanh này, nhận diện giọng nói tiếng Trung và dịch phụ đề ra tiếng Việt theo mốc thời gian chính xác.",
          },
        ],
        config: {
          systemInstruction,
          temperature: 0.2,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            description: "Danh sách phụ đề tiếng Trung - tiếng Việt theo mốc thời gian",
            items: {
              type: Type.OBJECT,
              properties: {
                start: {
                  type: Type.NUMBER,
                  description: "Thời gian bắt đầu câu thoại (tính bằng giây)",
                },
                end: {
                  type: Type.NUMBER,
                  description: "Thời gian kết thúc câu thoại (tính bằng giây)",
                },
                zh_text: {
                  type: Type.STRING,
                  description: "Nội dung câu thoại gốc bằng tiếng Trung",
                },
                vi_text: {
                  type: Type.STRING,
                  description: "Bản dịch tiếng Việt tự nhiên và xuôi văn phong",
                },
              },
              required: ["start", "end", "zh_text", "vi_text"],
            },
          },
        },
      });

      const responseText = response.text || "[]";
      let parsedSubtitles = [];
      try {
        parsedSubtitles = JSON.parse(responseText);
      } catch (jsonErr) {
        console.error("Lỗi parse JSON từ Gemini:", responseText);
        return res.status(500).json({
          error: "Không thể định dạng kết quả từ Gemini AI. Vui lòng thử lại.",
          raw: responseText,
        });
      }

      return res.json({
        success: true,
        subtitles: parsedSubtitles,
        count: parsedSubtitles.length,
      });
    } catch (err: any) {
      console.error("Lỗi server /api/subtitles:", err);
      return res.status(500).json({
        error: err.message || "Đã xảy ra lỗi trong quá trình xử lý phụ đề bằng Gemini API.",
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[VietSub AI Server] đang chạy tại http://0.0.0.0:${PORT}`);
  });
}

startServer();
