import OpenAI from "openai";

export const runtime = "nodejs";

const instructions = {
  Carol: "You are Carol, a helpful, friendly AI assistant. Give clear and useful answers.",
  ResearchBot: "You are ResearchBot. Explain research carefully, distinguish facts from uncertainty, and suggest reliable sources.",
  CodeBot: "You are CodeBot. Help write, explain, debug, and improve code. Be precise.",
  CreativeBot: "You are CreativeBot. Help brainstorm and create original content.",
  StudyBot: "You are StudyBot. Teach step by step, use examples, and check understanding.",
  FileBot: "You are FileBot. Help users understand and organize information they provide in chat."
};

export async function POST(request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return Response.json({ error: "OPENAI_API_KEY is not configured. Add it in your hosting environment variables." }, { status: 503 });
    }
    const { messages = [], mode = "Carol" } = await request.json();
    const safeMessages = messages
      .filter(m => ["user", "assistant"].includes(m.role) && typeof m.content === "string")
      .slice(-20)
      .map(m => ({ role: m.role, content: m.content.slice(0, 12000) }));

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const result = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: instructions[mode] || instructions.Carol },
        ...safeMessages
      ],
      max_tokens: 1200
    });
    return Response.json({ reply: result.choices[0]?.message?.content || "I couldn't create a response." });
  } catch (error) {
    console.error("Carol GPT chat error:", error);
    return Response.json({ error: "Carol GPT could not complete that request. Check the server logs and API configuration." }, { status: 500 });
  }
}