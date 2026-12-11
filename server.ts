import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SYSTEM_INSTRUCTION =
  "You are Dreemwall AI, a helpful assistant for Dreemwall Software Solutions. You are also an expert in Large Language Models (LLMs). Answer user questions clearly and concisely. If they ask about LLMs, provide detailed architectural or fundamental insights. If they ask about Dreemwall, mention our services like Web Dev, App Dev, Data Analytics, etc.";

const MAX_MESSAGE_LENGTH = 10000;

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "1mb" }));

  app.post("/api/chat", async (req: Request, res: Response) => {
    const body = req.body as { message?: unknown } | undefined;
    const rawMessage = body?.message;

    if (typeof rawMessage !== "string" || !rawMessage.trim()) {
      res.status(400).json({ error: "Please enter a valid message." });
      return;
    }

    const message = rawMessage.trim();
    if (message.length > MAX_MESSAGE_LENGTH) {
      res.status(400).json({ error: "Message is too long. Please keep it under 10,000 characters." });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(500).json({
        error: "Gemini API key is not configured on the server. Please configure GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: message,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });

      const text = response.text || "I'm sorry, I couldn't process that request.";
      res.json({ text });
    } catch (error: unknown) {
      console.error("Gemini API Error:", error);
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === "number" && errObj.status >= 400 && errObj.status < 600
        ? errObj.status
        : 500;

      let errorMessage = "Error connecting to the AI assistant. Please try again later.";
      if (status === 400 || status === 403) {
        errorMessage = "Unable to authenticate with the AI service. Please verify your API key in Settings > Secrets.";
      } else if (status === 429) {
        errorMessage = "The AI service is temporarily busy. Please wait a moment and try again.";
      }

      res.status(status).json({ error: errorMessage });
    }
  });

  const isProd = process.env.NODE_ENV === "production";
  const distPath = path.resolve(__dirname, "dist");

  if (!isProd || !fs.existsSync(distPath)) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
