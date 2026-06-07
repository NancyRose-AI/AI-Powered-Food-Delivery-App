import { useState, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useChat } from '../../hooks/useChat';

export default function ChatPanel({ roomId, title = 'Chat' }) {
  const userId = useSelector((state) => state.auth.user?.id || state.auth.user?._id);
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);
  const { messages, loading, error, typingUser, send, setTyping } = useChat(roomId);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const handleSubmit = (e) => {
    e.preventDefault();
    send(input);
    setInput('');
    setTyping(false);
  };

  return (
    <div className="flex h-[420px] flex-col rounded-3xl border border-border bg-card shadow-soft backdrop-blur dark:bg-slate-900/60">
      <div className="border-b px-4 py-3 dark:border-slate-700">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-xs text-slate-500">Live chat · Socket.IO</p>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {loading && <p className="text-sm text-slate-500">Loading messages...</p>}
        {error && <p className="text-sm text-rose-500">{error}</p>}
        {messages.map((msg) => {
          const id = msg.id || msg._id;
          const isMine = String(msg.senderId) === String(userId);
          return (
            <div key={id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                  isMine ? 'bg-gradient-to-r from-brand-600 via-brand-500 to-brand-400 text-white shadow-soft' : 'bg-slate-100 dark:bg-slate-800'
                }`}
              >
                {!isMine && <p className="mb-0.5 text-xs font-medium opacity-70">{msg.senderName}</p>}
                <p>{msg.message}</p>
              </div>
            </div>
          );
        })}
        {typingUser && (
          <p className="text-xs text-slate-500">{typingUser} is typing...</p>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 border-t p-3 dark:border-slate-700">
        <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setTyping(e.target.value.length > 0);
          }}
          onBlur={() => setTyping(false)}
          placeholder="Type a message..."
          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"
        />
        <button type="submit" className="rounded-2xl bg-gradient-to-r from-brand-600 via-brand-500 to-brand-400 px-4 py-2 text-sm font-semibold text-white shadow-soft hover:shadow-lifted">
          Send
        </button>
      </form>
    </div>
  );
}
