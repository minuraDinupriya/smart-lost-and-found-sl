import { useState } from 'react';
import { Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSocket } from '../../../context/SocketContext';
import toast from 'react-hot-toast';

export default function MessageComposer({ itemId, receiverId }: { itemId: string; receiverId: string }) {
  const { t } = useTranslation();
  const { socket } = useSocket();
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim() && socket && itemId && receiverId && !isSending) {
      const messageData = {
        itemId,
        receiverId,
        text: inputText,
      };

      setIsSending(true);
      socket
        .timeout(10000)
        .emit(
          'send_message',
          messageData,
          (error: Error | null, result: { ok: boolean; message?: string }) => {
            setIsSending(false);
            if (error || !result?.ok) {
              toast.error(
                error
                  ? 'Message confirmation timed out. Check the conversation before retrying.'
                  : result?.message || 'Unable to send message'
              );
              return;
            }
            setInputText((current) => (current === messageData.text ? '' : current));
          }
        );
    }
  };

  return (
    <div className="p-4 bg-white dark:bg-slate-800 border-t border-gray-100 dark:border-slate-700 rounded-b-2xl relative">
      <form onSubmit={sendMessage} className="flex space-x-3 items-end">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              sendMessage(e);
            }
          }}
          placeholder={t('recovery.writeMessage')}
          className="ui-field min-w-0 flex-1 resize-none"
          aria-label={t('recovery.message')}
          rows={2}
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isSending || !socket?.connected}
          aria-label={t(isSending ? 'recovery.sending' : 'recovery.send')}
          className="p-3 bg-brand-700 text-white rounded-xl hover:bg-brand-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-brand-700/20 flex items-center justify-center h-12 w-12 flex-shrink-0"
        >
          <Send className="w-5 h-5 ml-0.5" />
        </button>
      </form>
    </div>
  );
}
