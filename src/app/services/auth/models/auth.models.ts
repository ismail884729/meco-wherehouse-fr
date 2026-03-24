export interface User {
  id: string;
  full_name: string;
  username: string;
  email: string;
  role: 'admin' | 'warehouse_manager' | 'store_keeper' | 'logistics' | 'audit';
  is_active: boolean;
  created_at: string;
  last_login_at: string;
}

export interface LoginRequest {
  username: string;
  password: string;
  grant_type?: string;
  scope?: string;
  client_id?: string;
  client_secret?: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

export interface RefreshResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

export interface AuthError {
  detail: Array<{
    loc: string[];
    msg: string;
    type: string;
  }>;
}

export interface AuthToken {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  issuedAt: number;
}
