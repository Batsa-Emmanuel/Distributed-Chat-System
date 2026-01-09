import api from './axios';
import { AuthResponse, User, Group, Message } from '../types';

// Auth API
export const authApi = {
  register: async (name: string, email: string, password: string, password_confirmation: string) => {
    const response = await api.post<AuthResponse>('/auth/register', {
      name,
      email,
      password,
      password_confirmation,
    });
    return response.data;
  },

  login: async (email: string, password: string) => {
    const response = await api.post<AuthResponse>('/auth/login', { email, password });
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  getUser: async () => {
    const response = await api.get<{ user: User }>('/auth/user');
    return response.data;
  },
};

// Groups API
export const groupsApi = {
  getAll: async () => {
    const response = await api.get<{ groups: Group[] }>('/groups');
    return response.data.groups;
  },

  getMyGroups: async () => {
    const response = await api.get<{ groups: Group[] }>('/groups/my-groups');
    return response.data.groups;
  },

  getOne: async (groupId: number) => {
    const response = await api.get<{ group: Group }>(`/groups/${groupId}`);
    return response.data.group;
  },

  create: async (name: string, description?: string) => {
    const response = await api.post<{ message: string; group: Group }>('/groups', {
      name,
      description,
    });
    return response.data;
  },

  join: async (groupId: number) => {
    const response = await api.post<{ message: string; group: Group }>(`/groups/${groupId}/join`);
    return response.data;
  },

  leave: async (groupId: number) => {
    const response = await api.post<{ message: string }>(`/groups/${groupId}/leave`);
    return response.data;
  },

  getOnlineMembers: async (groupId: number) => {
    const response = await api.get<{ online_members: User[] }>(`/groups/${groupId}/online-members`);
    return response.data.online_members;
  },
};

// Messages API
export const messagesApi = {
  sendGroupMessage: async (groupId: number, content: string) => {
    const response = await api.post<{ message: string; data: Message }>(`/messages/group/${groupId}`, {
      content,
    });
    return response.data;
  },

  sendPrivateMessage: async (receiverId: number, content: string) => {
    const response = await api.post<{ message: string; data: Message }>(`/messages/private/${receiverId}`, {
      content,
    });
    return response.data;
  },

  getGroupMessages: async (groupId: number) => {
    const response = await api.get<{ messages: { data: Message[] } }>(`/messages/group/${groupId}`);
    return response.data.messages.data;
  },

  getPrivateMessages: async (otherUserId: number) => {
    const response = await api.get<{ messages: { data: Message[] } }>(`/messages/private/${otherUserId}`);
    return response.data.messages.data;
  },

  markDelivered: async (messageId: number) => {
    const response = await api.patch(`/messages/${messageId}/delivered`);
    return response.data;
  },

  markRead: async (messageId: number) => {
    const response = await api.patch(`/messages/${messageId}/read`);
    return response.data;
  },
};

// Presence API
export const presenceApi = {
  heartbeat: async () => {
    const response = await api.post('/presence/heartbeat');
    return response.data;
  },

  goOffline: async () => {
    const response = await api.post('/presence/offline');
    return response.data;
  },

  getOnlineUsers: async () => {
    const response = await api.get<{ online_users: User[] }>('/presence/online-users');
    return response.data.online_users;
  },

  updateStatus: async (groupId: number, isOnline: boolean) => {
    const response = await api.post(`/presence/group/${groupId}/status`, { is_online: isOnline });
    return response.data;
  },
};
