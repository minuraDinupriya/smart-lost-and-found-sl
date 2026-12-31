import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import ItemLinkPreview from './ItemLinkPreview';
import { participantId, type Message } from '../conversation';

function dateLabel(date: Date) {
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return 'Today';
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString([], { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
}

export default function MessageFeed({ messages, userId }: { messages: Message[]; userId: string }) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }, [messages]);

  return (
    <div className="flex-grow p-6 overflow-y-auto bg-[#F9FAFB]/60 dark:bg-slate-900/40 space-y-4 relative">
      {messages.length === 0 ? (
        <div className="text-center text-gray-400 mt-20 text-sm font-medium dark:text-slate-400">
          No messages yet. Start by describing the item or asking a question.
        </div>
      ) : (
        messages.map((msg, index) => {
          const alignRight = participantId(msg.senderId) === userId;
          const extractedItemId = msg.text.match(/\/items\/([a-fA-F0-9]{24})/)?.[1];
          const msgDate = new Date(msg.createdAt || Date.now());
          const prevMsgDate =
            index > 0 ? new Date(messages[index - 1].createdAt || Date.now()) : null;
          const showDateHeader = prevMsgDate?.toDateString() !== msgDate.toDateString();

          return (
            <React.Fragment key={msg._id || index}>
              {showDateHeader && (
                <div className="flex justify-center my-4">
                  <span className="bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-gray-300 text-xs px-3 py-1 rounded-full font-medium shadow-sm">
                    {dateLabel(msgDate)}
                  </span>
                </div>
              )}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${alignRight ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] px-5 py-3.5 shadow-sm text-sm ${
                    alignRight
                      ? 'bg-brand-700 text-white rounded-2xl rounded-br-sm'
                      : 'bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 text-gray-800 dark:text-gray-200 rounded-2xl rounded-bl-sm'
                  }`}
                >
                  <span className="whitespace-pre-wrap">{msg.text}</span>

                  {extractedItemId && (
                    <ItemLinkPreview itemId={extractedItemId} alignRight={alignRight} />
                  )}

                  <div
                    className={`text-[10px] mt-1.5 text-right font-medium ${alignRight ? 'text-white/60' : 'text-gray-400'}`}
                  >
                    {msgDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </motion.div>
            </React.Fragment>
          );
        })
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}
