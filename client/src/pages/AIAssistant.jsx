import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bot, Send, Trash2, ShieldCheck, BookOpen, Film, Sparkles } from 'lucide-react';
import { api } from '../api/client';

const SUGGESTED_QUESTIONS = [
  'How does a 3-phase induction motor work?',
  'Why might a motor overheat?',
  'Conveyor belt is not moving — what should I check first?',
  'How do I identify a damaged bearing?',
  'What is the 6-step Lockout/Tagout (LOTO) procedure?',
  'What tools are required for hydraulic preventive maintenance?',
];

export default function AIAssistant() {
  const [messages, setMessages] = useState([]);
  const [mode, setMode] = useState('beginner');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [llmConfigured, setLlmConfigured] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    api
      .get('/ai/history')
      .then((res) => {
        setMessages(res.messages || []);
        setMode(res.mode || 'beginner');
        setLlmConfigured(Boolean(res.llmConfigured));
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(text = input) {
    if (!text.trim() || sending) return;
    const userMsg = { role: 'user', content: text.trim(), createdAt: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);
    try {
      const res = await api.post('/ai/chat', { message: text.trim(), mode });
      setMessages((prev) => [...prev, res.reply]);
      setLlmConfigured(Boolean(res.llmConfigured));
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Error: ${err.message}`, createdAt: new Date().toISOString() },
      ]);
    } finally {
      setSending(false);
    }
  }

  async function clearHistory() {
    await api.delete('/ai/history');
    setMessages([]);
  }

  return (
    <div className="space-y-4 h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
            <Bot className="w-6 h-6 text-primary" />
            ForgeAI – Industrial Learning Assistant
          </h1>
          <p className="text-xs text-muted mt-0.5 flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" />
            {llmConfigured
              ? 'Grounded LLM + Verified Knowledge Bank Retrieval'
              : 'Verified Knowledge Bank Retrieval Mode (No external API key required)'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#D4DBD3] bg-white p-0.5 text-xs">
            <button
              onClick={() => setMode('beginner')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                mode === 'beginner' ? 'bg-primary text-white' : 'text-ink'
              }`}
            >
              Beginner Mode
            </button>
            <button
              onClick={() => setMode('advanced')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                mode === 'advanced' ? 'bg-primary text-white' : 'text-ink'
              }`}
            >
              Advanced Mode
            </button>
          </div>
          <button onClick={clearHistory} className="btn-outline text-xs py-2 px-3" title="Clear History">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 industrial-card p-4 sm:p-5 overflow-y-auto space-y-4 bg-[#FAFBF9]">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto space-y-4 py-8">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Sparkles className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-ink">Ask ForgeAI About Any Machine or Repair</h2>
              <p className="text-xs text-muted mt-1 leading-relaxed">
                ForgeAI prioritizes the verified SkillForge AI Knowledge Bank, enforces Lockout/Tagout (LOTO) safety
                rules, and links directly to machine guides and training videos.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="px-3 py-2 rounded-xl bg-white border border-[#D4DBD3] hover:border-primary text-xs text-ink text-left transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-3xl rounded-2xl p-4 text-sm space-y-3 ${
                  m.role === 'user'
                    ? 'bg-primary text-white'
                    : 'bg-white border border-[#E2E6DF] text-ink shadow-sm'
                }`}
              >
                <div className="whitespace-pre-wrap leading-relaxed text-[13px]">{m.content}</div>

                {m.role === 'assistant' && m.references && (
                  <div className="pt-2 border-t border-[#EEF1EC] flex flex-wrap gap-2">
                    {(m.references.machines || []).map((mach) => (
                      <Link
                        key={mach._id}
                        to={`/knowledge-bank/${mach.slug}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20"
                      >
                        <BookOpen className="w-3.5 h-3.5" /> {mach.name}
                      </Link>
                    ))}
                    {(m.references.videos || []).map((vid) => (
                      <Link
                        key={vid._id}
                        to={`/video-bank?video=${vid._id}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-accent/20 text-ink text-xs font-medium hover:bg-accent/30"
                      >
                        <Film className="w-3.5 h-3.5" /> {vid.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))
        )}
        {sending && (
          <div className="text-xs font-mono text-muted">ForgeAI is retrieving verified Knowledge Bank records...</div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about motor overheating, conveyor faults, LOTO safety, or hydraulic pressure..."
          className="input-field py-3"
        />
        <button type="submit" disabled={sending || !input.trim()} className="btn-primary px-5">
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
