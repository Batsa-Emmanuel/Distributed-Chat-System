import React, { useEffect, useRef } from 'react';
import { Message, User } from '../../types';

interface MessageListProps {
  messages: Message[];
  currentUser: User | null;
}

const MessageList: React.FC<MessageListProps> = ({ messages, currentUser }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500">
        <p>No messages yet. Start the conversation!</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3">
      {messages.map((message) => {
        const isOwnMessage = message.sender?.id === currentUser?.id || message.sender_id === currentUser?.id;

        return (
          <div
            key={message.id}
            className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[70%] rounded-lg px-4 py-2 ${
                isOwnMessage
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800'
              }`}
            >
              {!isOwnMessage && (
                <p className="text-xs font-semibold mb-1 text-gray-600">
                  {message.sender?.name || 'Unknown'}
                </p>
              )}
              <p className="break-words">{message.content}</p>
              <div className={`text-xs mt-1 flex items-center gap-2 ${
                isOwnMessage ? 'text-blue-200' : 'text-gray-500'
              }`}>
                <span>{formatTime(message.created_at)}</span>
                {isOwnMessage && message.is_delivered && (
                  <span title="Delivered">&#10003;</span>
                )}
                {isOwnMessage && message.is_read && (
                  <span title="Read">&#10003;&#10003;</span>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;
