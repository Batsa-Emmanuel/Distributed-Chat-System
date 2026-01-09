import { User } from './User';

export interface Group {
  id: number;
  name: string;
  description: string | null;
  created_by: number;
  created_at: string;
  updated_at: string;
  creator?: User;
  members?: User[];
  members_count?: number;
}

export interface GroupWithPivot extends Group {
  pivot?: {
    is_online: boolean;
    last_seen_at: string;
  };
}
