export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    if (!env.GEMINI_API_KEY) {
      return Response.json({ error: "GEMINI_API_KEY is not configured in Cloudflare Pages secrets." }, { status: 500 });
    }
    const body = await request.json();
    const message = String(body.message || "").trim().slice(0, 12000);
    if (!message) return Response.json({ error: "Message is empty." }, { status: 400 });

    const language = String(body.language || "Auto").slice(0, 30);
    const history = Array.isArray(body.history) ? body.history.slice(-16) : [];
    const contents = [];
    for (const item of history) {
      if (!item || !["user", "assistant"].includes(item.role)) continue;
      const text = String(item.text || "").slice(0, 12000);
      if (text) contents.push({ role: item.role === "assistant" ? "model" : "user", parts: [{ text }] });
    }
    // The current user message is already included in history from the browser.
    if (!contents.length || contents[contents.length - 1].role !== "user") {
      contents.push({ role: "user", parts: [{ text: message }] });
    }

    const model = env.GEMINI_MODEL || "gemini-flash-latest";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: `You are JARVIS, a helpful, capable, honest AI assistant. Be conversational, clear and practical. Support English and Sinhala. If the user requests ${language}, respond in that language; if Auto detect, follow the user's language. Never claim to have performed external actions unless tools actually did them. Do not invent businesses, payments, messages, or results.` }] },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 1800 }
      })
    });
    const data = await response.json();
    if (!response.ok) {
      const detail = data?.error?.message || `Gemini returned HTTP ${response.status}`;
      return Response.json({ error: detail }, { status: response.status });
    }
    const reply = (data?.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("").trim();
    if (!reply) return Response.json({ error: "Gemini returned no text. Try another message or model." }, { status: 502 });
    return Response.json({ reply });
  } catch (error) {
    return Response.json({ error: "Server error: " + (error?.message || "unknown error") }, { status: 500 });
  }
      }
