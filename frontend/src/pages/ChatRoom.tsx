import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { groupsApi, messagesApi, presenceApi } from '../api/chatApi';
import { useEcho } from '../hooks/useEcho';
import { usePresence } from '../hooks/usePresence';
import { User, Group, Message, MessagePayload } from '../types';
import ChatWindow from '../components/Chat/ChatWindow';
import GroupList from '../components/Groups/GroupList';
import CreateGroup from '../components/Groups/CreateGroup';
import OnlineUsers from '../components/Users/OnlineUsers';

interface ChatRoomProps {
  user: User | null;
  token: string | null;
  onLogout: () => void;
}

type ChatMode = 'group' | 'private';

const ChatRoom: React.FC<ChatRoomProps> = ({ user, token, onLogout }) => {
  const navigate = useNavigate();

  // State
  const [allGroups, setAllGroups] = useState<Group[]>([]);
  const [myGroups, setMyGroups] = useState<Group[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [groupMessages, setGroupMessages] = useState<Message[]>([]);
  const [privateMessages, setPrivateMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);
  const [selectedPrivateUser, setSelectedPrivateUser] = useState<User | null>(null);
  const [chatMode, setChatMode] = useState<ChatMode>('group');
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Presence hook
  usePresence(!!user);

  // Handle incoming group message
  const handleGroupMessage = useCallback((payload: MessagePayload) => {
    const newMessage: Message = {
      id: payload.message.id,
      content: payload.message.content,
      type: payload.message.type as 'group' | 'private',
      sender_id: payload.sender.id,
      group_id: payload.group_id || null,
      receiver_id: null,
      is_delivered: false,
      is_read: false,
      created_at: payload.message.created_at,
      sender: payload.sender,
    };

    if (payload.group_id === selectedGroup?.id) {
      setGroupMessages((prev) => [...prev, newMessage]);
    }

    // Show notification
    setNotification(`New message from ${payload.sender.name}`);
    setTimeout(() => setNotification(null), 3000);
  }, [selectedGroup]);

  // Handle incoming private message
  const handlePrivateMessage = useCallback((payload: MessagePayload) => {
    const newMessage: Message = {
      id: payload.message.id,
      content: payload.message.content,
      type: 'private',
      sender_id: payload.sender.id,
      group_id: null,
      receiver_id: payload.receiver?.id || null,
      is_delivered: false,
      is_read: false,
      created_at: payload.message.created_at,
      sender: payload.sender,
      receiver: payload.receiver,
    };

    // Add to messages if this conversation is selected
    if (
      selectedPrivateUser &&
      (payload.sender.id === selectedPrivateUser.id ||
        payload.receiver?.id === selectedPrivateUser.id)
    ) {
      setPrivateMessages((prev) => [...prev, newMessage]);
    }

    // Show notification
    if (payload.sender.id !== user?.id) {
      setNotification(`Private message from ${payload.sender.name}`);
      setTimeout(() => setNotification(null), 3000);
    }
  }, [selectedPrivateUser, user]);

  // Handle user joined
  const handleUserJoined = useCallback(
    (payload: { user: User; group_id: number }) => {
      setNotification(`${payload.user.name} joined the group`);
      setTimeout(() => setNotification(null), 3000);

      // Update online users
      setOnlineUsers((prev) => {
        if (!prev.find((u) => u.id === payload.user.id)) {
          return [...prev, payload.user];
        }
        return prev;
      });
    },
    []
  );

  // Handle user left
  const handleUserLeft = useCallback((payload: { user: User; group_id: number }) => {
    setNotification(`${payload.user.name} left the group`);
    setTimeout(() => setNotification(null), 3000);
  }, []);

  // Handle presence join
  const handlePresenceJoin = useCallback((users: User[]) => {
    setOnlineUsers(users);
  }, []);

  // Handle presence leave
  const handlePresenceLeave = useCallback((user: User) => {
    setOnlineUsers((prev) => prev.filter((u) => u.id !== user.id));
  }, []);

  // Echo hook
  const { subscribeToGroup, subscribeToPrivate, unsubscribeFromGroup } = useEcho({
    token,
    onGroupMessage: handleGroupMessage,
    onPrivateMessage: handlePrivateMessage,
    onUserJoined: handleUserJoined,
    onUserLeft: handleUserLeft,
    onPresenceJoin: handlePresenceJoin,
    onPresenceLeave: handlePresenceLeave,
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (!user || !token) {
      navigate('/login');
    }
  }, [user, token, navigate]);

  // Subscribe to private channel for current user
  useEffect(() => {
    if (user && token) {
      subscribeToPrivate(user.id);
    }
  }, [user, token, subscribeToPrivate]);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [groups, myGroupsData, onlineUsersData] = await Promise.all([
          groupsApi.getAll(),
          groupsApi.getMyGroups(),
          presenceApi.getOnlineUsers(),
        ]);
        setAllGroups(groups);
        setMyGroups(myGroupsData);
        setOnlineUsers(onlineUsersData);
      } catch (error) {
        console.error('Failed to fetch initial data:', error);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  // Handle group selection
  const handleSelectGroup = async (group: Group) => {
    setSelectedGroup(group);
    setChatMode('group');
    setSelectedPrivateUser(null);
    setIsLoading(true);

    try {
      // Subscribe to group channel
      subscribeToGroup(group.id);

      // Fetch messages
      const messages = await messagesApi.getGroupMessages(group.id);
      setGroupMessages(messages);

      // Fetch online members
      const members = await groupsApi.getOnlineMembers(group.id);
      setOnlineUsers(members);
    } catch (error) {
      console.error('Failed to load group:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle private user selection
  const handleSelectPrivateUser = async (targetUser: User) => {
    setSelectedPrivateUser(targetUser);
    setChatMode('private');
    setSelectedGroup(null);
    setIsLoading(true);

    try {
      const messages = await messagesApi.getPrivateMessages(targetUser.id);
      setPrivateMessages(messages);
    } catch (error) {
      console.error('Failed to load private messages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle join group
  const handleJoinGroup = async (group: Group) => {
    try {
      await groupsApi.join(group.id);
      const updatedMyGroups = await groupsApi.getMyGroups();
      setMyGroups(updatedMyGroups);
      handleSelectGroup(group);
    } catch (error) {
      console.error('Failed to join group:', error);
    }
  };

  // Handle leave group
  const handleLeaveGroup = async (group: Group) => {
    try {
      await groupsApi.leave(group.id);
      unsubscribeFromGroup(group.id);

      const updatedMyGroups = await groupsApi.getMyGroups();
      setMyGroups(updatedMyGroups);

      if (selectedGroup?.id === group.id) {
        setSelectedGroup(null);
        setGroupMessages([]);
      }
    } catch (error) {
      console.error('Failed to leave group:', error);
    }
  };

  // Handle create group
  const handleCreateGroup = async (name: string, description: string) => {
    try {
      const result = await groupsApi.create(name, description);
      setAllGroups((prev) => [result.group, ...prev]);
      setMyGroups((prev) => [result.group, ...prev]);
      handleSelectGroup(result.group);
    } catch (error) {
      console.error('Failed to create group:', error);
    }
  };

  // Handle send message
  const handleSendMessage = async (content: string) => {
    if (!user) return;

    try {
      if (chatMode === 'group' && selectedGroup) {
        const result = await messagesApi.sendGroupMessage(selectedGroup.id, content);
        setGroupMessages((prev) => [...prev, result.data]);
      } else if (chatMode === 'private' && selectedPrivateUser) {
        const result = await messagesApi.sendPrivateMessage(selectedPrivateUser.id, content);
        setPrivateMessages((prev) => [...prev, result.data]);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await presenceApi.goOffline();
      onLogout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      onLogout();
      navigate('/login');
    }
  };

  const myGroupIds = myGroups.map((g) => g.id);

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Distributed Chat System</h1>
            <p className="text-sm text-gray-500">
              Real-time Communication via WebSockets | Message Passing Architecture
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-medium text-gray-800">{user?.name}</p>
              <p className="text-sm text-gray-500">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Notification */}
      {notification && (
        <div className="absolute top-20 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 animate-pulse">
          {notification}
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar - Groups */}
        <aside className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h2 className="font-semibold text-gray-800 mb-3">Groups (Multicast)</h2>
            <CreateGroup onCreateGroup={handleCreateGroup} />
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <GroupList
              groups={allGroups}
              selectedGroup={selectedGroup}
              onSelectGroup={handleSelectGroup}
              onJoinGroup={handleJoinGroup}
              onLeaveGroup={handleLeaveGroup}
              myGroupIds={myGroupIds}
            />
          </div>
        </aside>

        {/* Chat Area */}
        <main className="flex-1 flex flex-col">
          <ChatWindow
            messages={chatMode === 'group' ? groupMessages : privateMessages}
            currentUser={user}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            chatType={chatMode}
            selectedGroup={selectedGroup}
            selectedUser={selectedPrivateUser}
          />
        </main>

        {/* Sidebar - Online Users */}
        <aside className="w-72 bg-white border-l border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h2 className="font-semibold text-gray-800">Online Users (Unicast)</h2>
            <p className="text-xs text-gray-500">Click for private messaging</p>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <OnlineUsers
              users={onlineUsers}
              onSelectUser={handleSelectPrivateUser}
              selectedUser={selectedPrivateUser}
              currentUserId={user?.id || null}
            />
          </div>
        </aside>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 px-4 py-2 text-center text-sm text-gray-500">
        GCTU - CSBC 311 Distributed Systems | Group + Private Messaging | WebSocket Communication
      </footer>
    </div>
  );
};

export default ChatRoom;
