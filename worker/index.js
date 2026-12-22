export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowedOrigin = env.ALLOWED_ORIGIN || "*";
    const corsOrigin = allowedOrigin === "*" || origin === allowedOrigin ? (allowedOrigin === "*" ? "*" : origin) : allowedOrigin;
    const cors = {
      "Access-Control-Allow-Origin": corsOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json; charset=utf-8",
      "Vary": "Origin"
    };

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return new Response(JSON.stringify({ error: "শুধু POST request গ্রহণ করা হয়।" }), { status: 405, headers: cors });

    try {
      if (!env.GEMINI_API_KEY) {
        return new Response(JSON.stringify({ error: "Cloudflare Worker-এ GEMINI_API_KEY secret সেট করা হয়নি।" }), { status: 500, headers: cors });
      }
      const body = await request.json();
      const messages = Array.isArray(body.messages) ? body.messages : [];
      if (!messages.length) return new Response(JSON.stringify({ error: "একটি প্রশ্ন লিখুন।" }), { status: 400, headers: cors });

      const contents = messages.slice(-20).map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: String(m.content || "").slice(0, 5000) }]
      })).filter((m) => m.parts[0].text.trim());

      const model = env.GEMINI_MODEL || "gemini-2.5-flash";
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: "You are AI Smart Assistant, a helpful, accurate and friendly assistant. Reply in the language the user uses, especially natural Bengali when they write Bengali. Explain clearly, structure long answers, and never claim certainty when unsure." }]
          },
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
        })
      });
      const result = await response.json();
      if (!response.ok) {
        const message = result?.error?.message || "Gemini API-তে সমস্যা হয়েছে।";
        return new Response(JSON.stringify({ error: message }), { status: response.status, headers: cors });
      }
      const reply = result?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("").trim();
      if (!reply) return new Response(JSON.stringify({ error: "AI উত্তর দিতে পারেনি। আবার চেষ্টা করুন।" }), { status: 502, headers: cors });
      return new Response(JSON.stringify({ reply }), { status: 200, headers: cors });
    } catch (error) {
      return new Response(JSON.stringify({ error: error.message || "Backend-এ অজানা সমস্যা হয়েছে।" }), { status: 500, headers: cors });
    }
  }
};