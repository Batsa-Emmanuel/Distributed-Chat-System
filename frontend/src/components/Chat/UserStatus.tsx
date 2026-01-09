import React from 'react';
import { User } from '../../types';

interface UserStatusProps {
  user: User;
  isOnline?: boolean;
  showEmail?: boolean;
  onClick?: () => void;
  isSelected?: boolean;
}

const UserStatus: React.FC<UserStatusProps> = ({
  user,
  isOnline = false,
  showEmail = false,
  onClick,
  isSelected = false,
}) => {
  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
        isSelected
          ? 'bg-blue-100 border border-blue-300'
          : 'hover:bg-gray-100'
      }`}
      onClick={onClick}
    >
      {/* Avatar */}
      <div className="relative">
        <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
          <span className="text-gray-600 font-semibold text-lg">
            {user.name.charAt(0).toUpperCase()}
          </span>
        </div>
        {/* Online indicator */}
        <span
          className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
            isOnline ? 'bg-green-500' : 'bg-gray-400'
          }`}
        />
      </div>

      {/* User info */}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-800 truncate">{user.name}</p>
        {showEmail && (
          <p className="text-sm text-gray-500 truncate">{user.email}</p>
        )}
        <p className="text-xs text-gray-400">
          {isOnline ? 'Online' : 'Offline'}
        </p>
      </div>
    </div>
  );
};

export default UserStatus;
