import { useEffect, useRef, useCallback } from 'react';
import Echo from 'laravel-echo';
import { createEchoInstance, disconnectEcho } from '../echo';
import { MessagePayload, User } from '../types';

interface UseEchoOptions {
  token: string | null;
  onGroupMessage?: (payload: MessagePayload) => void;
  onPrivateMessage?: (payload: MessagePayload) => void;
  onUserJoined?: (payload: { user: User; group_id: number; timestamp: string }) => void;
  onUserLeft?: (payload: { user: User; group_id: number; timestamp: string }) => void;
  onPresenceJoin?: (users: User[]) => void;
  onPresenceLeave?: (user: User) => void;
}

export const useEcho = ({
  token,
  onGroupMessage,
  onPrivateMessage,
  onUserJoined,
  onUserLeft,
  onPresenceJoin,
  onPresenceLeave,
}: UseEchoOptions) => {
  const echoRef = useRef<Echo<'reverb'> | null>(null);
  const subscribedChannelsRef = useRef<Set<string>>(new Set());

  // Initialize Echo
  useEffect(() => {
    if (token && !echoRef.current) {
      echoRef.current = createEchoInstance(token);
    }

    return () => {
      disconnectEcho();
      echoRef.current = null;
      subscribedChannelsRef.current.clear();
    };
  }, [token]);

  // Subscribe to a group channel (presence channel for multicast)
  const subscribeToGroup = useCallback((groupId: number) => {
    if (!echoRef.current) return;

    const channelName = `group.${groupId}`;

    if (subscribedChannelsRef.current.has(channelName)) {
      return;
    }

    const channel = echoRef.current.join(channelName);

    // Listen for presence events (join/leave detection)
    channel
      .here((users: User[]) => {
        console.log(`[Presence] Users in group ${groupId}:`, users);
        onPresenceJoin?.(users);
      })
      .joining((user: User) => {
        console.log(`[Presence] User joining group ${groupId}:`, user);
        onUserJoined?.({ user, group_id: groupId, timestamp: new Date().toISOString() });
      })
      .leaving((user: User) => {
        console.log(`[Presence] User leaving group ${groupId}:`, user);
        onUserLeft?.({ user, group_id: groupId, timestamp: new Date().toISOString() });
        onPresenceLeave?.(user);
      })
      .listen('.message.sent', (payload: MessagePayload) => {
        console.log(`[Group Message] Received in group ${groupId}:`, payload);
        onGroupMessage?.(payload);
      })
      .listen('.user.joined', (payload: { user: User; group_id: number; timestamp: string }) => {
        console.log(`[User Joined] Group ${groupId}:`, payload);
        onUserJoined?.(payload);
      })
      .listen('.user.left', (payload: { user: User; group_id: number; timestamp: string }) => {
        console.log(`[User Left] Group ${groupId}:`, payload);
        onUserLeft?.(payload);
      });

    subscribedChannelsRef.current.add(channelName);
  }, [onGroupMessage, onUserJoined, onUserLeft, onPresenceJoin, onPresenceLeave]);

  // Subscribe to private channel (for unicast private messages)
  const subscribeToPrivate = useCallback((userId: number) => {
    if (!echoRef.current) return;

    const channelName = `user.${userId}`;

    if (subscribedChannelsRef.current.has(channelName)) {
      return;
    }

    echoRef.current.private(channelName)
      .listen('.private.message', (payload: MessagePayload) => {
        console.log(`[Private Message] Received:`, payload);
        onPrivateMessage?.(payload);
      });

    subscribedChannelsRef.current.add(channelName);
  }, [onPrivateMessage]);

  // Unsubscribe from a channel
  const unsubscribeFromChannel = useCallback((channelName: string) => {
    if (!echoRef.current) return;

    echoRef.current.leave(channelName);
    subscribedChannelsRef.current.delete(channelName);
  }, []);

  // Unsubscribe from a group
  const unsubscribeFromGroup = useCallback((groupId: number) => {
    unsubscribeFromChannel(`group.${groupId}`);
  }, [unsubscribeFromChannel]);

  return {
    echo: echoRef.current,
    subscribeToGroup,
    subscribeToPrivate,
    unsubscribeFromGroup,
    unsubscribeFromChannel,
  };
};
