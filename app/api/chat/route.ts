import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

type ChatMessage = { role: "user" | "assistant"; content: string };

function cleanMessages(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value.slice(-24).flatMap((item): ChatMessage[] => {
    if (!item || typeof item !== "object") return [];
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return [];
    const text = content.trim().slice(0, 6000);
    return text ? [{ role, content: text }] : [];
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const provider = body.provider === "openai" ? "openai" : "gemini";
    const messages = cleanMessages(body.messages);
    if (!messages.length || messages[messages.length - 1].role !== "user") {
      return NextResponse.json({ error: "Please enter a message first." }, { status: 400 });
    }

    const system = "You are LUNARA AI, a thoughtful, capable, respectful general-purpose assistant. Be accurate, clear, and honest about uncertainty. Do not claim to have performed actions you cannot perform. Protect user privacy. For medical, legal, or financial topics, provide general information and encourage qualified professional help when appropriate.";
    let answer = "";

    if (provider === "gemini") {
      const key = process.env.GEMINI_API_KEY;
      if (!key) return NextResponse.json({ error: "Gemini is not configured yet. Add GEMINI_API_KEY in the LUNARA AI Vercel project settings." }, { status: 503 });
      const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
      const contents = messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }]
      }));
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 1800 }
        }),
        cache: "no-store"
      });
      const data = await response.json();
      if (!response.ok) {
        const detail = data?.error?.message || "Gemini request failed.";
        return NextResponse.json({ error: detail }, { status: response.status });
      }
      answer = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("").trim() || "";
    } else {
      const key = process.env.OPENAI_API_KEY;
      if (!key) return NextResponse.json({ error: "OpenAI is not configured yet. Add OPENAI_API_KEY in the LUNARA AI Vercel project settings." }, { status: 503 });
      const model = process.env.OPENAI_MODEL || "gpt-6.3-astra";
      const input = [
        { role: "system", content: [{ type: "input_text", text: system }] },
        ...messages.map((m) => ({ role: m.role, content: [{ type: "input_text", text: m.content }] }))
      ];
      const response = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model, input, max_output_tokens: 1800 }),
        cache: "no-store"
      });
      const data = await response.json();
      if (!response.ok) {
        const detail = data?.error?.message || "OpenAI request failed.";
        return NextResponse.json({ error: detail }, { status: response.status });
      }
      answer = data?.output?.flatMap((item: { content?: Array<{ type?: string; text?: string }> }) => item.content || [])
        .filter((part: { type?: string }) => part.type === "output_text")
        .map((part: { text?: string }) => part.text || "").join("\n").trim();
    }

    if (!answer) return NextResponse.json({ error: "The provider returned an empty response. Please try again." }, { status: 502 });
    return NextResponse.json({ answer, provider });
  } catch {
    return NextResponse.json({ error: "Unexpected server error. Please try again." }, { status: 500 });
  }
}