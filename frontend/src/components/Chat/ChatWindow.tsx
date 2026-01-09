import React from 'react';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import { Message, User, Group } from '../../types';

interface ChatWindowProps {
  messages: Message[];
  currentUser: User | null;
  onSendMessage: (content: string) => void;
  isLoading?: boolean;
  chatTitle?: string;
  chatType: 'group' | 'private';
  selectedGroup?: Group | null;
  selectedUser?: User | null;
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  messages,
  currentUser,
  onSendMessage,
  isLoading = false,
  chatTitle,
  chatType,
  selectedGroup,
  selectedUser,
}) => {
  const title = chatTitle || (chatType === 'group' ? selectedGroup?.name : selectedUser?.name) || 'Chat';

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Chat Header */}
      <div className="border-b border-gray-200 px-4 py-3 bg-gray-50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-800">{title}</h2>
            <p className="text-sm text-gray-500">
              {chatType === 'group' ? (
                <>Group Chat - Multicast Messaging</>
              ) : (
                <>Private Chat - Unicast Messaging</>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${chatType === 'group' ? 'bg-green-500' : 'bg-blue-500'}`}></span>
            <span className="text-sm text-gray-600">
              {chatType === 'group' ? 'Group' : 'Private'}
            </span>
          </div>
        </div>
      </div>

      {/* Messages */}
      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <MessageList messages={messages} currentUser={currentUser} />
      )}

      {/* Input */}
      <MessageInput
        onSend={onSendMessage}
        disabled={isLoading || (!selectedGroup && chatType === 'group') || (!selectedUser && chatType === 'private')}
        placeholder={
          chatType === 'group'
            ? 'Send message to group (multicast)...'
            : 'Send private message (unicast)...'
        }
      />
    </div>
  );
};

export default ChatWindow;
