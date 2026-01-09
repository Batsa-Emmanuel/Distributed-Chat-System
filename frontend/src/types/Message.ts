import { User } from './User';

export interface Message {
  id: number;
  content: string;
  type: 'group' | 'private';
  sender_id: number;
  group_id: number | null;
  receiver_id: number | null;
  is_delivered: boolean;
  is_read: boolean;
  created_at: string;
  sender?: User;
  receiver?: User;
}

export interface MessagePayload {
  message: {
    id: number;
    content: string;
    type: string;
    created_at: string;
  };
  sender: User;
  group_id?: number;
  receiver?: User;
}
