import { useEffect, useRef, useState } from "react";
import {
  Sparkles, Plus, MessageSquare, Sun, Moon, Send, Copy, Check,
  Menu, X, Bot, UserRound, Lightbulb, PenLine, GraduationCap,
  BriefcaseBusiness, Trash2, ChevronRight
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "";
const suggestions = [
  { icon: Lightbulb, title: "নতুন আইডিয়া", text: "আমাকে ৫টি নতুন অনলাইন ব্যবসার আইডিয়া দাও" },
  { icon: PenLine, title: "লেখালেখিতে সাহায্য", text: "একটি সুন্দর ফেসবুক পোস্ট লিখে দাও" },
  { icon: GraduationCap, title: "পড়াশোনা", text: "কৃত্রিম বুদ্ধিমত্তা সহজ ভাষায় বুঝিয়ে বলো" },
  { icon: BriefcaseBusiness, title: "ক্যারিয়ার", text: "আমার জন্য একটি ভালো CV তৈরির গাইড দাও" },
];

function App() {
  const [dark, setDark] = useState(true);
  const [sidebar, setSidebar] = useState(false);
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [copied, setCopied] = useState(-1);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function newChat() {
    setMessages([]);
    setPrompt("");
    inputRef.current?.focus();
    setSidebar(false);
  }

  function selectPrompt(text) {
    setPrompt(text);
    inputRef.current?.focus();
  }

  async function sendMessage(value = prompt) {
    const text = value.trim();
    if (!text || loading) return;
    const updated = [...messages, { role: "user", content: text }];
    setMessages(updated);
    setPrompt("");
    setLoading(true);
    try {
      if (!API_URL) {
        throw new Error("এখনো Backend URL সেট করা হয়নি। README ফাইলে দেওয়া নির্দেশনা অনুসরণ করে Cloudflare Worker URL যুক্ত করুন।");
      }
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updated }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || `সার্ভার সমস্যা (${response.status})`);
      const answer = data.reply || data.text || "দুঃখিত, কোনো উত্তর পাওয়া যায়নি।";
      setMessages([...updated, { role: "assistant", content: answer }]);
      setHistory((prev) => [text, ...prev.filter((x) => x !== text)].slice(0, 8));
    } catch (err) {
      setMessages([...updated, { role: "assistant", content: `⚠️ ${err.message || "সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।"}`, error: true }]);
    } finally {
      setLoading(false);
    }
  }

  async function copyText(text, index) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(index);
      setTimeout(() => setCopied(-1), 1500);
    } catch {
      alert("কপি করা যায়নি। উত্তরটি সিলেক্ট করে কপি করুন।");
    }
  }

  return (
    <div className={`app ${dark ? "dark" : "light"}`}>
      <aside className={`sidebar ${sidebar ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Sparkles size={21} /></div>
          <span>AI Smart <b>Assistant</b></span>
          <button className="icon-btn mobile-close" onClick={() => setSidebar(false)} aria-label="Close menu"><X size={18}/></button>
        </div>
        <button className="new-chat" onClick={newChat}><Plus size={18}/> নতুন চ্যাট <span>＋</span></button>
        <div className="side-label">সাম্প্রতিক কথোপকথন</div>
        {history.length ? history.map((item, i) => (
          <button className="history-item" key={i} onClick={() => { setMessages([{ role: "user", content: item }]); setSidebar(false); }}>
            <MessageSquare size={15}/><span>{item}</span>
          </button>
        )) : <p className="empty-history">আপনার চ্যাট এখানে দেখা যাবে</p>}
        <div className="sidebar-bottom">
          <div className="mini-profile"><div className="avatar"><UserRound size={17}/></div><div><b>Guest User</b><small>ফ্রি AI Assistant</small></div></div>
        </div>
      </aside>

      {sidebar && <div className="overlay" onClick={() => setSidebar(false)} />}
      <main className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setSidebar(true)} aria-label="Menu"><Menu size={20}/></button>
          <div className="top-title"><span className="status-dot"/> AI Assistant <small>· Gemini AI</small></div>
          <button className="theme-btn" onClick={() => setDark(!dark)} aria-label="Toggle theme">{dark ? <Sun size={18}/> : <Moon size={18}/>}<span>{dark ? "Light" : "Dark"}</span></button>
        </header>

        <section className={`conversation ${messages.length ? "has-messages" : ""}`}>
          {!messages.length ? (
            <div className="welcome">
              <div className="hero-orb"><div className="orb-inner"><Sparkles size={34}/></div><span className="orb-glow"/></div>
              <div className="eyebrow"><Sparkles size={14}/> আপনার স্মার্ট AI সঙ্গী</div>
              <h1>আজ কী <span>করতে চান?</span></h1>
              <p className="welcome-desc">আপনার প্রশ্ন, আইডিয়া কিংবা কাজের কথা বলুন।<br/>আমি সাহায্য করার জন্য প্রস্তুত।</p>
              <div className="suggestion-grid">
                {suggestions.map(({icon: Icon, title, text}) => (
                  <button className="suggestion" key={title} onClick={() => selectPrompt(text)}>
                    <div className="suggestion-icon"><Icon size={18}/></div>
                    <div><b>{title}</b><small>{text}</small></div>
                    <ChevronRight size={16} className="suggestion-arrow"/>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((m, i) => (
                <div className={`message ${m.role}`} key={i}>
                  <div className={`message-avatar ${m.role}`} >{m.role === "user" ? <UserRound size={17}/> : <Sparkles size={17}/>}</div>
                  <div className="message-content">
                    <div className="message-name">{m.role === "user" ? "আপনি" : "AI Assistant"}</div>
                    <div className={`message-text ${m.error ? "error-text" : ""}`}>{m.content}</div>
                    {m.role === "assistant" && <button className="copy-btn" onClick={() => copyText(m.content, i)}>{copied === i ? <Check size={14}/> : <Copy size={14}/>} {copied === i ? "কপি হয়েছে" : "কপি করুন"}</button>}
                  </div>
                </div>
              ))}
              {loading && <div className="message assistant"><div className="message-avatar assistant"><Sparkles size={17}/></div><div className="message-content"><div className="message-name">AI Assistant</div><div className="typing"><i/><i/><i/><span>উত্তর তৈরি হচ্ছে...</span></div></div></div>}
              <div ref={endRef}/>
            </div>
          )}
        </section>

        <div className="composer-wrap">
          <form className="composer" onSubmit={(e) => { e.preventDefault(); sendMessage(); }}>
            <textarea ref={inputRef} value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }} placeholder="এখানে আপনার প্রশ্ন লিখুন..." rows={1} disabled={loading}/>
            <div className="composer-bottom"><span><Sparkles size={13}/> AI দিয়ে উত্তর তৈরি হবে</span><button type="submit" disabled={!prompt.trim() || loading} aria-label="Send"><Send size={17}/></button></div>
          </form>
          <p className="disclaimer">AI Assistant ভুল তথ্য দিতে পারে। গুরুত্বপূর্ণ তথ্য যাচাই করে নিন।</p>
        </div>
      </main>
    </div>
  );
}

export default App;