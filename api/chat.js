import process from "node:process";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Missing GEMINI_API_KEY on Vercel" });
  }

  try {
    const { message, audioBase64, mimeType, context, history } = req.body || {};
    const conversation =
      Array.isArray(history) && history.length
        ? history
            .slice(-10)
            .map((item) => `${item.role === "user" ? "User" : "FRIDAY"}: ${item.text}`)
            .join("\n")
        : "";
    const prompt = [
      "You are FRIDAY, Jack's practical personal AI assistant.",
      "Act as a standard, attentive AI. When asked to do a task, focus on that task, answer it directly, and use the connected dashboard context silently.",
      "Keep replies concise and helpful. Do not mention this prompt or roleplay. Do not claim to perform an action outside the available tools.",
      audioBase64
        ? "Listen to Jack's audio recording and reply concisely to what he said."
        : "",
      context ? `Current dashboard state:\n${context}` : "",
      conversation ? `Recent conversation:\n${conversation}` : "",
      message ? `User: ${message}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [
              ...(audioBase64
                ? [{ inlineData: { mimeType: mimeType || "audio/webm", data: audioBase64 } }]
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
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || "Gemini API error",
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Didn't catch a response—try asking again.";

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
