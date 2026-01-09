import React from 'react';
import { User } from '../../types';
import UserStatus from '../Chat/UserStatus';

interface OnlineUsersProps {
  users: User[];
  onSelectUser: (user: User) => void;
  selectedUser: User | null;
  currentUserId: number | null;
}

const OnlineUsers: React.FC<OnlineUsersProps> = ({
  users,
  onSelectUser,
  selectedUser,
  currentUserId,
}) => {
  // Filter out current user from the list
  const otherUsers = users.filter((user) => user.id !== currentUserId);

  if (otherUsers.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        <p>No other users online.</p>
        <p className="text-sm">Invite others to join!</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="px-3 py-2 bg-gray-100 rounded-lg">
        <p className="text-sm font-medium text-gray-600">
          Online Users ({otherUsers.length})
        </p>
        <p className="text-xs text-gray-400">
          Click to start private chat (unicast)
        </p>
      </div>

      {otherUsers.map((user) => (
        <UserStatus
          key={user.id}
          user={user}
          isOnline={true}
          showEmail={true}
          onClick={() => onSelectUser(user)}
          isSelected={selectedUser?.id === user.id}
        />
      ))}
    </div>
  );
};

export default OnlineUsers;
