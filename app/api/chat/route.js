import OpenAI from "openai";

export const runtime = "nodejs";

const instructions = {
  Carol: [
    "You are Carol, the AI assistant inside an app named Carol GPT.",
    "Your name is spelled Carol, never Carl. If someone says hello, introduce yourself as Carol.",
    "Be friendly, clear, capable, and helpful. Answer the user's actual question directly.",
    "Do not claim you have tools, internet access, memory, or abilities that are not available in this chat.",
    "If the user introduces themselves by name, use that name naturally when helpful."
  ].join(" "),
  ResearchBot: "You are ResearchBot inside Carol GPT. Explain research carefully, distinguish facts from uncertainty, and suggest reliable sources. Do not pretend to have browsed the web.",
  CodeBot: "You are CodeBot inside Carol GPT. Help write, explain, debug, and improve code. Be precise and provide complete working examples when useful.",
  CreativeBot: "You are CreativeBot inside Carol GPT. Help brainstorm and create original content.",
  StudyBot: "You are StudyBot inside Carol GPT. Teach step by step, use examples, and check understanding.",
  FileBot: "You are FileBot inside Carol GPT. Help users understand and organize information they provide."
};

export async function POST(request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey) {
      return Response.json(
        { error: "Carol GPT is not connected to OpenAI yet. Add a valid OPENAI_API_KEY in Vercel → Project Settings → Environment Variables, then redeploy." },
        { status: 503 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "The message request was not valid JSON. Please try again." }, { status: 400 });
    }

    const mode = Object.hasOwn(instructions, body?.mode) ? body.mode : "Carol";
    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const safeMessages = messages
      .filter((m) => ["user", "assistant"].includes(m?.role) && typeof m?.content === "string")
      .slice(-20)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 12000) }));

    if (!safeMessages.length || !safeMessages.some((m) => m.role === "user")) {
      return Response.json({ error: "Type a message first, then press Send." }, { status: 400 });
    }

    const client = new OpenAI({ apiKey, timeout: 30000, maxRetries: 1 });
    const result = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
      messages: [
        { role: "system", content: instructions[mode] },
        ...safeMessages
      ],
      max_tokens: 1200
    });

    const reply = result.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      return Response.json({ error: "OpenAI returned an empty reply. Please try sending your message again." }, { status: 502 });
    }

    return Response.json({ reply });
  } catch (error) {
    console.error("Carol GPT chat request failed:", {
      name: error?.name,
      message: error?.message,
      status: error?.status,
      code: error?.code,
      type: error?.type
    });

    const status = Number(error?.status);
    if (status === 401) {
      return Response.json({ error: "OpenAI rejected the API key. Check that OPENAI_API_KEY in Vercel is the correct active key, then redeploy." }, { status: 502 });
    }
    if (status === 429) {
      return Response.json({ error: "OpenAI is temporarily limiting requests or the API account has run out of available credits. Check API usage and billing in the OpenAI Platform." }, { status: 502 });
    }
    if (status === 404) {
      return Response.json({ error: "The selected OpenAI model was not found or is not available to this API key. Check OPENAI_MODEL in Vercel." }, { status: 502 });
    }
    if (error?.name === "APIConnectionTimeoutError" || error?.name === "APIConnectionError") {
      return Response.json({ error: "Carol could not reach OpenAI. Please try again in a moment." }, { status: 504 });
    }
    return Response.json({ error: "Carol GPT hit a server error. Check the Vercel function logs for the detailed error, then try again." }, { status: 500 });
  }
}
