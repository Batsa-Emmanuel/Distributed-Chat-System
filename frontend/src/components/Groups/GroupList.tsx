import React from 'react';
import { Group } from '../../types';

interface GroupListProps {
  groups: Group[];
  selectedGroup: Group | null;
  onSelectGroup: (group: Group) => void;
  onJoinGroup: (group: Group) => void;
  onLeaveGroup: (group: Group) => void;
  myGroupIds: number[];
}

const GroupList: React.FC<GroupListProps> = ({
  groups,
  selectedGroup,
  onSelectGroup,
  onJoinGroup,
  onLeaveGroup,
  myGroupIds,
}) => {
  if (groups.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        <p>No groups available.</p>
        <p className="text-sm">Create a new group to get started!</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {groups.map((group) => {
        const isMember = myGroupIds.includes(group.id);
        const isSelected = selectedGroup?.id === group.id;

        return (
          <div
            key={group.id}
            className={`p-3 rounded-lg cursor-pointer transition-colors ${
              isSelected
                ? 'bg-blue-100 border border-blue-300'
                : 'bg-white hover:bg-gray-50 border border-gray-200'
            }`}
            onClick={() => isMember && onSelectGroup(group)}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-800 truncate">
                  {group.name}
                </h3>
                {group.description && (
                  <p className="text-sm text-gray-500 truncate">
                    {group.description}
                  </p>
                )}
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-gray-400">
                    {group.members_count || group.members?.length || 0} members
                  </span>
                  {group.creator && (
                    <span className="text-xs text-gray-400">
                      by {group.creator.name}
                    </span>
                  )}
                </div>
              </div>

              <div className="ml-2">
                {isMember ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onLeaveGroup(group);
                    }}
                    className="px-3 py-1 text-xs bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors"
                  >
                    Leave
                  </button>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onJoinGroup(group);
                    }}
                    className="px-3 py-1 text-xs bg-green-100 text-green-600 rounded hover:bg-green-200 transition-colors"
                  >
                    Join
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default GroupList;
