import { useEffect, useState } from 'react';
import { useSocket } from '../../../context/SocketContext';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { conversationName, type ChatItem, type Message } from '../conversation';

async function loadConversation(itemId: string, otherUserId: string) {
  const { data: item } = await api.get<ChatItem>(`/items/${itemId}`);
  const { data: messages } = await api.get<Message[]>(`/messages/${itemId}/${otherUserId}`);
  return { item, messages };
}

export function useConversation(itemId?: string, otherUserId?: string, userId?: string) {
  const { socket } = useSocket();
  const [item, setItem] = useState<ChatItem | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);

  const [messages, setMessages] = useState<Message[]>([]);
  const [receiverName, setReceiverName] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!itemId || !otherUserId || !userId) return;
    let active = true;
    setLoading(true);
    setLoadError(false);
    loadConversation(itemId, otherUserId)
      .then(({ item, messages }) => {
        if (!active) return;
        setItem(item);
        setMessages(messages);
        setReceiverName(conversationName(item, messages, userId));
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [itemId, otherUserId, userId, retry]);

  async function refreshConversation() {
    if (!itemId || !otherUserId) return;
    const updated = await loadConversation(itemId, otherUserId);
    setItem(updated.item);
    setMessages(updated.messages);
  }

  useEffect(() => {
    if (socket && itemId && otherUserId && userId) {
      // Create deterministic room ID sorting both user IDs so both users join the same channel
      const roomId = [userId, otherUserId].sort().join('_') + '_' + itemId;

      // Fire immediately (will buffer if not connected)
      const joinRoom = () =>
        socket.emit('join_room', roomId, (result: { ok: boolean; message?: string }) => {
          if (!result.ok) toast.error(result.message || 'Unable to join conversation');
        });
      joinRoom();

      socket.on('connect', joinRoom);
      const receive = (newMessage: Message) => {
        setMessages((prev) => {
          // Prevent duplicates or misdirected messages from other rooms
          if (newMessage.senderId !== otherUserId && newMessage.senderId !== userId) return prev;
          if (newMessage.receiverId !== otherUserId && newMessage.receiverId !== userId)
            return prev;
          if (prev.some((msg) => msg._id === newMessage._id)) return prev;
          return [...prev, newMessage];
        });
      };
      socket.on('receive_message', receive);

      return () => {
        socket.emit('leave_room', roomId);
        socket.off('connect', joinRoom);
        socket.off('receive_message', receive);
      };
    }
  }, [socket, itemId, otherUserId, userId]);

  return {
    item, messages, receiverName, loading, loadError, refreshConversation,
    retryLoad: () => setRetry(value => value + 1),
  };
}
