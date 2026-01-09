export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AuthUser extends User {
  token: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}
