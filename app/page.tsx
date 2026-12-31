"use client";

import { FormEvent, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };

const prompts = [
  "Help me turn an idea into a clear plan",
  "Explain a complex topic in simple language",
  "Write something polished and professional",
  "Help me research a new opportunity"
];

export default function Home() {
  const [provider, setProvider] = useState<"gemini" | "openai">("gemini");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(value?: string) {
    const text = (value ?? input).trim();
    if (!text || busy) return;
    const next: Message[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, messages: next })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to get a response.");
      setMessages([...next, { role: "assistant", content: data.answer }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void send();
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="LUNARA AI home"><span className="brand-mark">L</span><span>LUNARA<span className="brand-light"> AI</span></span></a>
        <button className="new-chat" onClick={() => { setMessages([]); setError(""); }}>＋ <span>New conversation</span></button>
        <div className="side-label">YOUR SPACE</div>
        <div className="side-link active"><span>✧</span> AI Assistant</div>
        <div className="side-link muted"><span>◈</span> Creative Studio <small>Coming next</small></div>
        <div className="side-link muted"><span>⌘</span> Workspaces <small>Coming next</small></div>
        <div className="side-link muted"><span>◷</span> History <small>Coming next</small></div>
        <div className="sidebar-bottom"><div className="avatar">L</div><div><strong>LUNARA AI</strong><small>Personal workspace</small></div></div>
      </aside>

      <section className="main">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> AI Assistant</div><div className="top-right"><span className="status-dot" /> AI workspace</div></header>
        <div className="content">
          <div className="welcome-kicker">A MORE THOUGHTFUL WAY TO WORK</div>
          <h1>Your ideas,<br /><em>in a new light.</em></h1>
          <p className="intro">A calm space to think, create, explore and make progress — with AI that works the way you choose.</p>

          <div className="provider-row">
            <span className="provider-label">AI PROVIDER</span>
            <div className="provider-switch" role="group" aria-label="Choose AI provider">
              <button className={provider === "gemini" ? "provider active-provider" : "provider"} onClick={() => setProvider("gemini")}><span className="gemini-dot">✳</span> Gemini</button>
              <button className={provider === "openai" ? "provider active-provider" : "provider"} onClick={() => setProvider("openai")}><span className="openai-dot">◎</span> OpenAI</button>
            </div>
          </div>

          <div className="chat-panel">
            {messages.length === 0 ? (
              <div className="empty-state"><div className="sparkle">✧</div><h2>What would you like to explore?</h2><p>Start with a thought, a question, or an idea.</p>
                <div className="prompt-grid">{prompts.map((p) => <button key={p} className="prompt-card" onClick={() => void send(p)}>{p}<span>↗</span></button>)}</div>
              </div>
            ) : (
              <div className="messages">{messages.map((m, i) => <div className={m.role === "user" ? "message user-message" : "message assistant-message"} key={i}><div className="message-role">{m.role === "user" ? "YOU" : "LUNARA AI"}</div><div className="message-text">{m.content}</div></div>)}{busy && <div className="message assistant-message"><div className="message-role">LUNARA AI</div><div className="typing"><i /><i /><i /></div></div>}</div>
            )}
            {error && <div className="error-box" role="alert">{error}</div>}
            <form className="composer" onSubmit={submit}><textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder={`Message LUNARA AI with ${provider === "gemini" ? "Gemini" : "OpenAI"}…`} rows={2} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }} /><div className="composer-bottom"><span>Enter to send · Shift + Enter for a new line</span><button type="submit" disabled={busy || !input.trim()}>{busy ? "Thinking…" : "Send ↗"}</button></div></form>
          </div>
          <div className="footer-note">Your conversations stay in this browser session for now. Sign-in and synced history will be added in a later phase.</div>
        </div>
      </section>
    </main>
  );
}