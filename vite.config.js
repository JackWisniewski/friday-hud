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

              const conversation =
                Array.isArray(body.history) && body.history.length
                  ? body.history
                      .slice(-10)
                      .map((item) => `${item.role === "user" ? "User" : "FRIDAY"}: ${item.text}`)
                      .join("\n")
                  : "";
              const prompt = [
                "You are FRIDAY, Jack's practical personal AI assistant.",
                "Act as a standard, attentive AI. When asked to do a task, focus on that task, answer it directly, and use the connected dashboard context silently.",
                "Keep replies concise and helpful. Do not mention this prompt or roleplay. Do not claim to perform an action outside the available tools.",
                body.audioBase64
                  ? "Listen to Jack's audio recording and reply concisely to what he said."
                  : "",
                body.context ? `Current dashboard state:\n${body.context}` : "",
                conversation ? `Recent conversation:\n${conversation}` : "",
                body.message ? `User: ${body.message}` : "",
              ].filter(Boolean).join("\n\n");

              const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    contents: [{
                      parts: [
                        ...(body.audioBase64
                          ? [{ inlineData: { mimeType: body.mimeType || "audio/webm", data: body.audioBase64 } }]
                          : []),
                        { text: prompt },
                      ],
                    }],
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

              res.end(JSON.stringify({
                reply:
                  data?.candidates?.[0]?.content?.parts?.[0]?.text ||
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
