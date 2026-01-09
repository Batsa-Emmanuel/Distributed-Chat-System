import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

// Make Pusher available globally
declare global {
  interface Window {
    Pusher: typeof Pusher;
    Echo: Echo<'reverb'>;
  }
}

window.Pusher = Pusher;

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const REVERB_APP_KEY = import.meta.env.VITE_REVERB_APP_KEY || 'e4jlw53dnlcttf5qs209';
const REVERB_HOST = import.meta.env.VITE_REVERB_HOST || 'localhost';
const REVERB_PORT = import.meta.env.VITE_REVERB_PORT || '8080';
const REVERB_SCHEME = import.meta.env.VITE_REVERB_SCHEME || 'http';

export const createEchoInstance = (token: string): Echo<'reverb'> => {
  const echo = new Echo({
    broadcaster: 'reverb',
    key: REVERB_APP_KEY,
    wsHost: REVERB_HOST,
    wsPort: parseInt(REVERB_PORT),
    wssPort: parseInt(REVERB_PORT),
    forceTLS: REVERB_SCHEME === 'https',
    enabledTransports: ['ws', 'wss'],
    authEndpoint: `${API_URL}/broadcasting/auth`,
    auth: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });

  window.Echo = echo;
  return echo;
};

export const disconnectEcho = () => {
  if (window.Echo) {
    window.Echo.disconnect();
  }
};
