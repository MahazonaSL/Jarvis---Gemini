
export async function onRequestPost(context) {
  try {
    const { request, env } = context;

    // Check OpenAI secret
    if (!env.OPENAI_API_KEY) {
      return Response.json({
        error: "OPENAI_API_KEY is not configured in Cloudflare Pages secrets."
      }, { status: 500 });
    }

    const body = await request.json();

    const message = String(body.message || "").trim().slice(0, 12000);

    if (!message) {
      return Response.json({ error: "Message is empty." }, { status: 400 });
    }

    const language = String(body.language || "Auto").slice(0, 30);

    // Keep recent conversation history
    const history = Array.isArray(body.history)
      ? body.history.slice(-16)
      : [];

    const input = [];

    for (const item of history) {
      if (!item || !["user", "assistant"].includes(item.role)) continue;

      const text = String(item.text || "").slice(0, 12000);

      if (text) {
        input.push({
          role: item.role,
          content: text
        });
      }
    }

    // Add current message if it is not already included
    if (
      !input.length ||
      input[input.length - 1].role !== "user"
    ) {
      input.push({
        role: "user",
        content: message
      });
    }

    const model = env.OPENAI_MODEL || "gpt-4.1-mini";

    // Connect to OpenAI Responses API
    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model,
          instructions: `
You are JARVIS, a highly capable, helpful and intelligent AI assistant.

Personality:
- Professional, confident and conversational.
- Be clear, practical and intelligent.
- Support English and Sinhala.
- If the user requests ${language}, respond in that language.
- If language is Auto, follow the user's language.
- Help with business strategy, website planning, marketing,
  customer communication and productivity.

Important rules:
- Never pretend to have completed an action you did not perform.
- Never invent businesses, payments, messages or results.
- Explain when an external integration or permission is required.
- Protect private information and API credentials.
          `,
          input,
          max_output_tokens: 1800
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const detail =
        data?.error?.message ||
        `OpenAI returned HTTP ${response.status}`;

      return Response.json(
        { error: detail },
        { status: response.status }
      );
    }

    // Extract generated response
    const reply = (
      data.output || []
    )
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text || "")
      .join("")
      .trim();

    if (!reply) {
      return Response.json({
        error: "OpenAI returned no text. Please try again."
      }, { status: 502 });
    }

    return Response.json({ reply });

  } catch (error) {
    return Response.json({
      error: "Server error: " +
        (error?.message || "unknown error")
    }, { status: 500 });
  }
}
