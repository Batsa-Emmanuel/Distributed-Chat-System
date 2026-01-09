import { useEffect, useRef, useCallback } from 'react';
import { presenceApi } from '../api/chatApi';

const HEARTBEAT_INTERVAL = 30000; // 30 seconds

export const usePresence = (isAuthenticated: boolean) => {
  const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const sendHeartbeat = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      await presenceApi.heartbeat();
      console.log('[Presence] Heartbeat sent');
    } catch (error) {
      console.error('[Presence] Heartbeat failed:', error);
    }
  }, [isAuthenticated]);

  const goOffline = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      await presenceApi.goOffline();
      console.log('[Presence] User set to offline');
    } catch (error) {
      console.error('[Presence] Failed to set offline:', error);
    }
  }, [isAuthenticated]);

  // Start heartbeat when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      // Send initial heartbeat
      sendHeartbeat();

      // Set up interval
      heartbeatIntervalRef.current = setInterval(sendHeartbeat, HEARTBEAT_INTERVAL);

      // Clean up on unmount or when going offline
      return () => {
        if (heartbeatIntervalRef.current) {
          clearInterval(heartbeatIntervalRef.current);
        }
        goOffline();
      };
    }
  }, [isAuthenticated, sendHeartbeat, goOffline]);

  // Handle page visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Page is hidden, could reduce heartbeat frequency or go offline
        console.log('[Presence] Page hidden');
      } else {
        // Page is visible again, send heartbeat
        console.log('[Presence] Page visible');
        sendHeartbeat();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [sendHeartbeat]);

  // Handle before unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Best effort to notify server
      navigator.sendBeacon('/api/presence/offline');
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  return {
    sendHeartbeat,
    goOffline,
  };
};
