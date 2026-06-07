import { useEffect, useState, useCallback } from 'react';
import {
  getSocket,
  joinChatRoom,
  sendChatMessage,
  sendChatTyping,
  markChatRead,
  SOCKET_EVENTS
} from '../services/socket';
import { fetchChatMessages } from '../services/chatApi';

export const useChat = (roomId) => {
  const [messages, setMessages] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadHistory = useCallback(async () => {
    if (!roomId) return;
    setLoading(true);
    try {
      const res = await fetchChatMessages(roomId);
      setMessages(res.data.data.messages || []);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    if (!roomId) return undefined;

    joinChatRoom(roomId);
    markChatRead(roomId);

    const socket = getSocket();
    if (!socket) return undefined;

    const onMessage = (payload) => {
      if (payload.roomId !== roomId) return;
      setMessages((prev) => {
        if (prev.some((m) => m._id === payload.id || m.id === payload.id)) return prev;
        return [...prev, payload];
      });
    };

    const onTyping = (payload) => {
      if (payload.roomId !== roomId) return;
      setTypingUser(payload.isTyping ? payload.userName : null);
    };

    const onError = (payload) => setError(payload.message);

    socket.on(SOCKET_EVENTS.CHAT_MESSAGE, onMessage);
    socket.on(SOCKET_EVENTS.CHAT_TYPING, onTyping);
    socket.on(SOCKET_EVENTS.CHAT_ERROR, onError);

    return () => {
      socket.off(SOCKET_EVENTS.CHAT_MESSAGE, onMessage);
      socket.off(SOCKET_EVENTS.CHAT_TYPING, onTyping);
      socket.off(SOCKET_EVENTS.CHAT_ERROR, onError);
    };
  }, [roomId]);

  const send = useCallback(
    (text) => {
      if (!roomId || !text.trim()) return;
      sendChatMessage(roomId, text.trim());
    },
    [roomId]
  );

  const setTyping = useCallback(
    (isTyping) => {
      if (roomId) sendChatTyping(roomId, isTyping);
    },
    [roomId]
  );

  return { messages, loading, error, typingUser, send, setTyping, reload: loadHistory };
};
