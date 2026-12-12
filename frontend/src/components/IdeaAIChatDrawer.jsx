import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { chatAboutIdea } from '../services/api';
import FormattedText from './FormattedText';

export default function IdeaAIChatDrawer({ ideaContext }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'copilot',
      text: "Hi! I'm **IdeaScope Advisor**. I've reviewed your 7-point strength scores, success outlook, and industry trends. Ask me anything about this startup idea.",
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setMessages([
      {
        sender: 'copilot',
        text: `**IdeaScope Advisor** ready for **"${ideaContext?.idea_text?.slice(0, 60) || 'Active Idea'}"** (Score: **${ideaContext?.score ?? '—'}/10**, Success Outlook: **${ideaContext?.ml_success_probability ?? '—'}%**). Ask me anything.`,
      },
    ]);
  }, [ideaContext?.idea_text, ideaContext?.score]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend) => {
    const text = textToSend || inputValue;
    if (!text.trim() || loading) return;

    const userMsg = { sender: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setLoading(true);

    try {
      const res = await chatAboutIdea(ideaContext, messages, text);
      const replyText = res.data?.reply || 'Reviewed your question against your idea details.';
      setMessages((prev) => [...prev, { sender: 'copilot', text: replyText }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: 'copilot', text: 'Unable to reach the advisor service right now. Please try again in a moment.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    'How can I improve my success outlook?',
    'Top 3 execution risks?',
    'Draft an investor pitch',
  ];

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls="ideaos-copilot-drawer"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 999,
          display: 'flex',
          alignItems: 'center',
          gap: '0.55rem',
          padding: '0.8rem 1.3rem',
          borderRadius: '9999px',
          background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
          color: '#ffffff',
          boxShadow: '0 8px 30px rgba(6, 182, 212, 0.45)',
          fontWeight: 700,
          fontSize: '0.9rem',
        }}
      >
        <span>{isOpen ? 'Close Copilot' : 'IdeaScope Copilot'}</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="ideaos-copilot-drawer"
            role="dialog"
            aria-label="IdeaScope Copilot Chat"
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'fixed',
              bottom: '84px',
              right: '24px',
              width: '410px',
              maxWidth: 'calc(100vw - 32px)',
              height: '540px',
              maxHeight: 'calc(100dvh - 120px)',
              background: '#0b1329',
              border: '1px solid rgba(6, 182, 212, 0.35)',
              borderRadius: '20px',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.65)',
              display: 'flex',
              flexDirection: 'column',
              zIndex: 1000,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '0.95rem 1.2rem',
                background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.15), rgba(59, 130, 246, 0.1))',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc' }}>
                  IdeaScope Advisor
                </div>
                <div style={{ fontSize: '0.72rem', color: '#06b6d4' }}>
                  Startup Data + AI Advisor Active
                </div>
              </div>
              <button
                type="button"
                aria-label="Close Copilot chat"
                onClick={() => setIsOpen(false)}
                style={{
                  background: 'transparent',
                  color: '#94a3b8',
                  fontSize: '1.15rem',
                  padding: '0.25rem 0.5rem',
                }}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                padding: '0.6rem 1rem',
                background: 'rgba(15, 23, 42, 0.5)',
                display: 'flex',
                gap: '0.4rem',
                flexWrap: 'wrap',
                borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
              }}
            >
              {quickPrompts.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => handleSend(qp)}
                  style={{
                    padding: '0.32rem 0.65rem',
                    borderRadius: '9999px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(6, 182, 212, 0.25)',
                    color: '#cbd5e1',
                    fontSize: '0.72rem',
                  }}
                >
                  {qp}
                </button>
              ))}
            </div>

            <div
              style={{
                flex: 1,
                padding: '1rem',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.8rem',
              }}
            >
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '85%',
                    padding: '0.75rem 1rem',
                    borderRadius: m.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                    background: m.sender === 'user' ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : 'rgba(30, 41, 59, 0.9)',
                    color: '#f8fafc',
                    fontSize: '0.85rem',
                    lineHeight: 1.5,
                    border: m.sender === 'copilot' ? '1px solid rgba(255, 255, 255, 0.08)' : 'none',
                  }}
                >
                  {m.sender === 'copilot' ? <FormattedText text={m.text} /> : m.text}
                </div>
              ))}
              {loading && (
                <div role="status" style={{ alignSelf: 'flex-start', padding: '0.6rem 0.9rem', borderRadius: '12px', background: 'rgba(30, 41, 59, 0.9)', color: '#06b6d4', fontSize: '0.82rem' }}>
                  Reviewing data and writing reply...
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              style={{
                padding: '0.85rem 1rem',
                background: 'rgba(15, 23, 42, 0.9)',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                gap: '0.5rem',
              }}
            >
              <label htmlFor="drawer-copilot-input" className="visually-hidden">
                Ask IdeaScope Copilot
              </label>
              <input
                id="drawer-copilot-input"
                type="text"
                placeholder="Ask about your idea..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                disabled={loading}
                style={{
                  flex: 1,
                  padding: '0.65rem 0.9rem',
                  borderRadius: '10px',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  background: '#0f172a',
                  color: '#f8fafc',
                  fontSize: '0.86rem',
                }}
              />
              <button
                type="submit"
                disabled={loading || !inputValue.trim()}
                style={{
                  padding: '0.65rem 1.05rem',
                  borderRadius: '10px',
                  background: inputValue.trim() ? 'linear-gradient(135deg, #06b6d4, #3b82f6)' : 'rgba(255, 255, 255, 0.05)',
                  color: inputValue.trim() ? '#fff' : '#64748b',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                }}
              >
                Send
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}