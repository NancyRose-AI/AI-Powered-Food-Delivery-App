import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import ChatPanel from '../components/chat/ChatPanel';
import { fetchChatRooms, startRestaurantChat, startOrderChat } from '../services/chatApi';

export default function ChatPage() {
  const [searchParams] = useSearchParams();
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadRooms = async () => {
    try {
      const res = await fetchChatRooms();
      setRooms(res.data.data || []);
    } catch {
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  useEffect(() => {
    const restaurantId = searchParams.get('restaurantId');
    const orderId = searchParams.get('orderId');
    const roomId = searchParams.get('roomId');

    const bootstrap = async () => {
      if (roomId) {
        setActiveRoom({ _id: roomId, title: 'Conversation' });
        return;
      }
      if (restaurantId) {
        const res = await startRestaurantChat(restaurantId);
        setActiveRoom({ ...res.data.data, title: res.data.data.restaurantId?.name || 'Restaurant' });
        await loadRooms();
        return;
      }
      if (orderId) {
        const res = await startOrderChat(orderId);
        setActiveRoom({ ...res.data.data, title: `Order #${orderId.slice(-6)}` });
        await loadRooms();
      }
    };
    bootstrap();
  }, [searchParams]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[280px_1fr] lg:px-8">
        <aside className="glass rounded-3xl p-4 shadow-soft">
          <h2 className="mb-4 font-semibold">Conversations</h2>
          {loading ? (
            <p className="text-sm text-slate-500">Loading...</p>
          ) : rooms.length === 0 ? (
            <p className="text-sm text-slate-500">No chats yet. Message a restaurant from their page.</p>
          ) : (
            <ul className="space-y-2">
              {rooms.map((room) => (
                <li key={room._id}>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveRoom({
                        _id: room._id,
                        title: room.restaurantId?.name || room.orderId?._id?.slice(-6) || 'Chat'
                      })
                    }
                    className={`w-full rounded-2xl px-3 py-2 text-left text-sm hover:bg-white/60 dark:hover:bg-slate-900/45 transition ${
                      activeRoom?._id === room._id ? 'bg-brand-50/70 dark:bg-brand-900/20' : ''
                    }`}
                  >
                    <p className="font-medium">{room.restaurantId?.name || `Order chat`}</p>
                    <p className="truncate text-xs text-slate-500">{room.lastMessage || 'No messages'}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <section>
          {activeRoom ? (
            <ChatPanel roomId={activeRoom._id} title={activeRoom.title} />
          ) : (
            <div className="flex h-[420px] items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-600">
              <p className="text-slate-500">Select a conversation or open chat from an order</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
