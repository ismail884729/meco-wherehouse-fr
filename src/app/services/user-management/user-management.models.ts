/**
 * User Management Models
 * Type-safe interfaces for user management operations
 */

export interface User {
  id: string;
  full_name: string;
  username: string;
  email: string;
  role: 'admin' | 'warehouse_manager' | 'store_keeper' | 'logistics' | 'audit';
  is_active: boolean;
  created_at: string;
  last_login_at: string | null;
}

export interface CreateUserRequest {
  full_name: string;
  username: string;
  email: string;
  role: 'admin' | 'warehouse_manager' | 'store_keeper' | 'logistics' | 'audit';
  password: string;
}

export interface UpdateUserRequest {
  full_name?: string;
  email?: string;
  role?: 'admin' | 'warehouse_manager' | 'store_keeper' | 'logistics' | 'audit';
  is_active?: boolean;
}

export interface UserListRequest {
  role?: string;
  is_active?: boolean;
  skip?: number;
  limit?: number;
}

export interface UserListResponse {
  users: User[];
  total: number;
  skip: number;
  limit: number;
}

export interface UserFilter {
  role?: string;
  is_active?: boolean;
}

export interface PaginationParams {
  skip: number;
  limit: number;
}
