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
    const { message, audioBase64, mimeType, context } = req.body || {};

    const systemRules = [
      "You are FRIDAY, Jack's crisp, practical personal AI assistant.",
      "Reply naturally in 1 to 3 short sentences—easy to read and listen to out loud.",
      "No sci-fi roleplay, no fake diagnostics, no markdown symbols like * or #.",
      context ? `Current dashboard state:\n${context}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    let parts = [];

    if (audioBase64) {
      parts = [
        {
          inlineData: {
            mimeType: mimeType || "audio/mp4",
            data: audioBase64,
          },
        },
        {
          text: `${systemRules}\n\nTranscribe what the user said and answer it. Return ONLY valid JSON with no markdown fences in this exact shape:\n{"transcript":"exact words the user said","reply":"your short spoken reply"}`,
        },
      ];
    } else {
      parts = [
        {
          text: `${systemRules}\n\nUser: ${message || ""}`,
        },
      ];
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || "Gemini API error",
      });
    }

    const rawText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";

    if (audioBase64) {
      const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      try {
        const parsed = JSON.parse(cleaned);
        return res.status(200).json({
          transcript: parsed.transcript || "(Voice message)",
          reply: parsed.reply || "Didn't catch that—try again.",
        });
      } catch {
        return res.status(200).json({
          transcript: "(Voice message)",
          reply: rawText || "Didn't catch that—try again.",
        });
      }
    }

    return res.status(200).json({
      reply: rawText || "Didn't catch a response—try asking again.",
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
