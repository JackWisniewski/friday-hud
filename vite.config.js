import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { Buffer } from "node:buffer";
import process from "node:process";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [
      react(),
      {
        name: "gemini-chat-api",
        configureServer(server) {
          server.middlewares.use("/api/chat", async (req, res) => {
            if (req.method !== "POST") {
              res.statusCode = 405;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: "Method not allowed" }));
              return;
            }

            try {
              const chunks = [];
              for await (const chunk of req) {
                chunks.push(chunk);
              }
              const body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
              const apiKey = env.GEMINI_API_KEY || process.env.GEMINI_API_KEY;

              if (!apiKey) {
                res.statusCode = 500;
                res.setHeader("Content-Type", "application/json");
                res.end(JSON.stringify({
                  error: "Missing GEMINI_API_KEY. Add it to a local .env file or Vercel environment.",
                }));
                return;
              }

              const systemRules = [
                "You are FRIDAY, Jack's practical personal AI assistant.",
                "Act as a standard, attentive AI. When asked to do a task, focus on that task, answer it directly, and use the connected dashboard context silently.",
                "Reply naturally in 1 to 3 short sentences—easy to read and listen to out loud.",
                "No sci-fi roleplay, no fake diagnostics, no markdown symbols like * or #.",
                body.context ? `Current dashboard state:\n${body.context}` : "",
              ].filter(Boolean).join("\n\n");
              let parts;

              if (body.audioBase64) {
                parts = [
                  {
                    inlineData: {
                      mimeType: body.mimeType || "audio/webm",
                      data: body.audioBase64,
                    },
                  },
                  {
                    text: `${systemRules}\n\nTranscribe what the user said and answer it. Return ONLY valid JSON with no markdown fences in this exact shape:\n{"transcript":"exact words the user said","reply":"your short spoken reply"}`,
                  },
                ];
              } else {
                parts = [{ text: `${systemRules}\n\nUser: ${body.message || ""}` }];
              }

              const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    contents: [{ parts }],
                    generationConfig: {
                      temperature: 0.6,
                      maxOutputTokens: 180,
                    },
                  }),
                }
              );

              const data = await response.json();
              res.statusCode = response.status;
              res.setHeader("Content-Type", "application/json");

              if (!response.ok) {
                res.end(JSON.stringify({
                  error: data?.error?.message || "Gemini API error",
                }));
                return;
              }

              const rawText =
                data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";

              if (body.audioBase64) {
                const cleaned = rawText
                  .replace(/^```json\s*/i, "")
                  .replace(/^```\s*/i, "")
                  .replace(/\s*```$/i, "")
                  .trim();
                try {
                  const parsed = JSON.parse(cleaned);
                  res.end(JSON.stringify({
                    transcript: parsed.transcript || "(Voice message)",
                    reply: parsed.reply || "Didn't catch that—try again.",
                  }));
                } catch {
                  res.end(JSON.stringify({
                    transcript: "(Voice message)",
                    reply: rawText || "Didn't catch that—try again.",
                  }));
                }
                return;
              }

              res.end(JSON.stringify({
                reply:
                  rawText ||
                  "Didn't catch a response—try asking again.",
              }));
            } catch (error) {
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({
                error: error?.message || "Server error",
              }));
            }
          });
        },
      },
    ],
  };
});
