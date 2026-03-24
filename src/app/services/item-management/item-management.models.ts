/**
 * Item Management Models
 * Type-safe interfaces for inventory item operations
 */

export interface Item {
  id: string;
  item_name: string;
  item_code: string;
  description: string;
  category: string;
  unit: string;
  barcode: string;
  quantity: number;
  minimum_stock_level: number;
  warehouse_id: string;
  shelf: string;
  rack: string;
  bin_location: string;
  purchase_request_no: string;
  purchase_order_no: string;
  asset_id: string;
  supplier_id: string;
  unit_cost: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateItemRequest {
  item_name: string;
  description: string;
  category: string;
  unit: string;
  barcode?: string;
  minimum_stock_level: number;
  warehouse_id: string;
  shelf: string;
  rack: string;
  bin_location: string;
  purchase_request_no: string;
  purchase_order_no: string;
  asset_id: string;
  supplier_id?: string;
  unit_cost: number;
  item_code?: string;
}

export interface UpdateItemRequest {
  item_name?: string;
  description?: string;
  category?: string;
  unit?: string;
  barcode?: string;
  minimum_stock_level?: number;
  warehouse_id?: string;
  shelf?: string;
  rack?: string;
  bin_location?: string;
  purchase_request_no?: string;
  purchase_order_no?: string;
  asset_id?: string;
  supplier_id?: string;
  unit_cost?: number;
  is_active?: boolean;
}

export interface ItemLabel {
  item_name: string;
  item_code: string;
  barcode: string;
  bin_location: string;
  purchase_request_no: string;
  purchase_order_no: string;
  asset_id: string;
}

export interface InventoryLedgerEntry {
  date: string;
  item_name: string;
  item_code: string;
  qty_in: number;
  qty_out: number;
  balance: number;
  transaction_type: 'stock_in' | 'stock_out' | 'adjustment' | 'transfer';
  processed_by: string;
}

export interface LastHolder {
  id: string;
  employee_no: string;
  full_name: string;
  department: string;
  job_title: string;
  employment_status: 'active' | 'inactive' | 'on_leave';
}

export interface BarcodeScanResult {
  item: Item;
  last_holder: LastHolder | null;
  recent_transactions: InventoryLedgerEntry[];
}

export interface ItemFilter {
  category?: string;
  is_active?: boolean;
}

export interface PaginationParams {
  skip: number;
  limit: number;
}

export interface ItemStats {
  total: number;
  active: number;
  low_stock: number;
  out_of_stock: number;
}
