"use client";

import { useState } from "react";

const modes = ["Carol", "ResearchBot", "CodeBot", "CreativeBot", "StudyBot", "FileBot"];
const prompts = ["Help me plan a project", "Explain something difficult", "Write some code"];

export default function Home() {
  const [mode, setMode] = useState("Carol");
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm Carol. What would you like to work on today?" }
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(text = input) {
    const value = text.trim();
    if (!value || busy) return;
    const next = [...messages, { role: "user", content: value }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, mode })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The request failed.");
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (error) {
      setMessages([...next, { role: "assistant", content: `Sorry, I couldn't respond: ${error.message}` }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="orb small" /> CAROL GPT</div>
        <button className="newchat" onClick={() => setMessages([{role:"assistant",content:"New conversation started. What can I help you with?"}])}>＋ New chat</button>
        <p className="side-label">ASSISTANTS</p>
        {modes.map(item => <button key={item} className={`mode ${mode===item?"active":""}`} onClick={() => setMode(item)}>{item}</button>)}
        <div className="side-bottom"><span className="status-dot" /> AI workspace</div>
      </aside>
      <section className="main">
        <header><div><span className="eyebrow">YOUR AI WORKSPACE</span><h1>{mode}</h1></div><div className="online"><span className="status-dot"/> Ready</div></header>
        <div className="chat">
          {messages.length === 1 && <div className="welcome"><div className="orb hero-orb" /><h2>Think bigger.<br/><span>Build with Carol.</span></h2><p>Your AI workspace for ideas, learning, research and code.</p><div className="suggestions">{prompts.map(p=><button key={p} onClick={()=>send(p)}>{p} ↗</button>)}</div></div>}
          {messages.map((m,i)=><div className={`message ${m.role}`} key={i}><div className="avatar">{m.role==="assistant"?"C":"YOU"}</div><div className="bubble"><div className="speaker">{m.role==="assistant"?mode:"You"}</div>{m.content}</div></div>)}
          {busy && <div className="typing"><span/> <span/> <span/> Carol is thinking…</div>}
        </div>
        <form className="composer" onSubmit={e=>{e.preventDefault();send();}}>
          <input value={input} onChange={e=>setInput(e.target.value)} placeholder={`Message ${mode}…`} aria-label="Message Carol GPT"/>
          <button disabled={busy || !input.trim()} aria-label="Send message">↑</button>
        </form>
        <p className="disclaimer">Carol GPT can make mistakes. Check important information.</p>
      </section>
    </main>
  );
}