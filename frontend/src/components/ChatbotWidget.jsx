import React, { useState } from 'react';
import api from '../api/client';

const ChatbotWidget = () => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    const userMsg = message.trim();
    setHistory((prev) => [...prev, { from: 'user', text: userMsg }]);
    setMessage('');
    setLoading(true);
    try {
      const res = await api.post('/chatbot', { message: userMsg });
      setHistory((prev) => [
        ...prev,
        { from: 'user', text: userMsg },
        { from: 'bot', text: res.data.answer },
      ]);
    } catch {
      setHistory((prev) => [
        ...prev,
        { from: 'bot', text: 'Sorry, the assistant is unavailable right now.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        right: '1.5rem',
        bottom: '1.5rem',
        zIndex: 40,
      }}
    >
      {open && (
        <div
          className="bg-white rounded-lg shadow-lg border border-gray-200"
          style={{
            width: 320,
            maxHeight: 420,
            marginBottom: '0.75rem',
            display: 'flex',
            flexDirection: 'column',
            backdropFilter: 'blur(16px)',
          }}
        >
          <div className="px-3 py-2 border-b border-gray-200 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">AI Guidance Assistant</p>
              <p className="text-xs text-gray-500">
                For information only · not official scholarship advice
              </p>
            </div>
          </div>
          <div
            className="p-3"
            style={{ flex: 1, overflowY: 'auto', fontSize: '0.8rem', color: '#374151' }}
          >
            {history.length === 0 && (
              <p className="text-xs text-gray-500">
                Ask things like &quot;Which scholarships am I eligible for?&quot; or
                &quot;How can I improve my chances?&quot;
              </p>
            )}
            {history.map((item, idx) => (
              <div
                key={idx}
                style={{
                  marginBottom: 6,
                  textAlign: item.from === 'user' ? 'right' : 'left',
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    padding: '6px 10px',
                    borderRadius: 12,
                    backgroundColor: item.from === 'user' ? '#2563eb' : '#f3f4f6',
                    color: item.from === 'user' ? '#fff' : '#111827',
                    maxWidth: '90%',
                  }}
                >
                  {item.text}
                </span>
              </div>
            ))}
          </div>
          <form onSubmit={sendMessage} className="px-3 py-2 border-t border-gray-200 flex gap-2">
            <input
              className="flex-1 border rounded px-2 py-1 text-xs"
              placeholder="Ask the AI assistant..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button
              type="submit"
              disabled={loading}
              className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              {loading ? '...' : 'Send'}
            </button>
          </form>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700"
        style={{
          width: 44,
          height: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 20,
        }}
      >
        ?
      </button>
    </div>
  );
};

export default ChatbotWidget;


