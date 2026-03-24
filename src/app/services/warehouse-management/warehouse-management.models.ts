/**
 * Warehouse Management Models
 * Type-safe interfaces for warehouse management operations
 */

export interface Warehouse {
  id: string;
  name: string;
  location: string;
  description: string;
  is_active: boolean;
  created_at: string;
}

export interface CreateWarehouseRequest {
  name: string;
  location: string;
  description: string;
}

export interface UpdateWarehouseRequest {
  name?: string;
  location?: string;
  description?: string;
  is_active?: boolean;
}

export interface WarehouseFilter {
  is_active?: boolean;
}

export interface PaginationParams {
  skip: number;
  limit: number;
}

export interface WarehouseStats {
  total: number;
  active: number;
  inactive: number;
}
