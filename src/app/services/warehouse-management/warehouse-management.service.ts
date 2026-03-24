import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import {
    CreateWarehouseRequest,
    PaginationParams,
    UpdateWarehouseRequest,
    Warehouse,
    WarehouseFilter,
    WarehouseStats
} from './warehouse-management.models';

@Injectable({
  providedIn: 'root',
})
export class WarehouseManagementService {
  private readonly API_URL = 'http://localhost:8000';
  private readonly WAREHOUSES_ENDPOINT = `${this.API_URL}/warehouses/`;

  // BehaviorSubjects for state management
  private warehousesSubject = new BehaviorSubject<Warehouse[]>([]);
  public warehouses$ = this.warehousesSubject.asObservable();

  private statsSubject = new BehaviorSubject<WarehouseStats>({ total: 0, active: 0, inactive: 0 });
  public stats$ = this.statsSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  private errorSubject = new BehaviorSubject<string | null>(null);
  public error$ = this.errorSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * List all warehouses with optional filtering and pagination
   * @param filters Optional warehouse filters (is_active)
   * @param pagination Optional pagination params (skip, limit)
   */
  listWarehouses(filters?: WarehouseFilter, pagination?: PaginationParams): Observable<Warehouse[]> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    let params = new HttpParams();

    // Add filter parameters
    if (filters?.is_active !== undefined) {
      params = params.set('is_active', filters.is_active.toString());
    }

    // Add pagination parameters
    const skip = pagination?.skip ?? 0;
    const limit = pagination?.limit ?? 100;
    params = params.set('skip', skip.toString());
    params = params.set('limit', limit.toString());

    return this.http.get<Warehouse[]>(this.WAREHOUSES_ENDPOINT, { params }).pipe(
      tap(warehouses => {
        this.warehousesSubject.next(warehouses);
        this.updateStats(warehouses);
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        const errorMessage = this.extractErrorMessage(error);
        this.errorSubject.next(errorMessage);
        this.loadingSubject.next(false);
        return throwError(() => error);
      })
    );
  }

  /**
   * Get a specific warehouse by ID
   * @param warehouseId The ID of the warehouse to fetch
   */
  getWarehouseById(warehouseId: string): Observable<Warehouse> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.get<Warehouse>(`${this.WAREHOUSES_ENDPOINT}/${warehouseId}`).pipe(
      tap(() => {
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        const errorMessage = this.extractErrorMessage(error);
        this.errorSubject.next(errorMessage);
        this.loadingSubject.next(false);
        return throwError(() => error);
      })
    );
  }

  /**
   * Create a new warehouse
   * @param warehouseData New warehouse data
   */
  createWarehouse(warehouseData: CreateWarehouseRequest): Observable<Warehouse> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.post<Warehouse>(this.WAREHOUSES_ENDPOINT, warehouseData).pipe(
      tap(newWarehouse => {
        const currentWarehouses = this.warehousesSubject.value;
        this.warehousesSubject.next([...currentWarehouses, newWarehouse]);
        this.updateStats([...currentWarehouses, newWarehouse]);
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        const errorMessage = this.extractErrorMessage(error);
        this.errorSubject.next(errorMessage);
        this.loadingSubject.next(false);
        return throwError(() => error);
      })
    );
  }

  /**
   * Update warehouse details
   * @param warehouseId The ID of the warehouse to update
   * @param updateData Partial warehouse data to update
   */
  updateWarehouse(warehouseId: string, updateData: UpdateWarehouseRequest): Observable<Warehouse> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.patch<Warehouse>(`${this.WAREHOUSES_ENDPOINT}/${warehouseId}`, updateData).pipe(
      tap(updatedWarehouse => {
        const currentWarehouses = this.warehousesSubject.value;
        const index = currentWarehouses.findIndex(w => w.id === warehouseId);
        if (index !== -1) {
          currentWarehouses[index] = updatedWarehouse;
          this.warehousesSubject.next([...currentWarehouses]);
          this.updateStats(currentWarehouses);
        }
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        const errorMessage = this.extractErrorMessage(error);
        this.errorSubject.next(errorMessage);
        this.loadingSubject.next(false);
        return throwError(() => error);
      })
    );
  }

  /**
   * Deactivate a warehouse (soft delete)
   * Sets is_active=False. The warehouse can no longer be used but data is preserved.
   * @param warehouseId The ID of the warehouse to deactivate
   */
  deactivateWarehouse(warehouseId: string): Observable<void> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.delete<void>(`${this.WAREHOUSES_ENDPOINT}/${warehouseId}`).pipe(
      tap(() => {
        const currentWarehouses = this.warehousesSubject.value;
        const index = currentWarehouses.findIndex(w => w.id === warehouseId);
        if (index !== -1) {
          currentWarehouses[index].is_active = false;
          this.warehousesSubject.next([...currentWarehouses]);
          this.updateStats(currentWarehouses);
        }
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        const errorMessage = this.extractErrorMessage(error);
        this.errorSubject.next(errorMessage);
        this.loadingSubject.next(false);
        return throwError(() => error);
      })
    );
  }

  /**
   * Get the current list of warehouses from the subject
   */
  getWarehousesList(): Warehouse[] {
    return this.warehousesSubject.value;
  }

  /**
   * Get only active warehouses
   */
  getActiveWarehouses(): Observable<Warehouse[]> {
    return this.listWarehouses({ is_active: true });
  }

  /**
   * Get only inactive warehouses
   */
  getInactiveWarehouses(): Observable<Warehouse[]> {
    return this.listWarehouses({ is_active: false });
  }

  /**
   * Search warehouses by name or location
   * Note: This is client-side search on the current warehouses list
   * @param query Search query
   */
  searchWarehouses(query: string): Observable<Warehouse[]> {
    const currentWarehouses = this.warehousesSubject.value;
    const lowerQuery = query.toLowerCase();

    const filtered = currentWarehouses.filter(warehouse =>
      warehouse.name.toLowerCase().includes(lowerQuery) ||
      warehouse.location.toLowerCase().includes(lowerQuery) ||
      warehouse.description.toLowerCase().includes(lowerQuery)
    );

    return new Observable(observer => {
      observer.next(filtered);
      observer.complete();
    });
  }

  /**
   * Get statistics about warehouses
   */
  getStats(): WarehouseStats {
    return this.statsSubject.value;
  }

  /**
   * Clear all state
   */
  clearState(): void {
    this.warehousesSubject.next([]);
    this.statsSubject.next({ total: 0, active: 0, inactive: 0 });
    this.errorSubject.next(null);
    this.loadingSubject.next(false);
  }

  /**
   * Update statistics based on warehouses
   */
  private updateStats(warehouses: Warehouse[]): void {
    const stats: WarehouseStats = {
      total: warehouses.length,
      active: warehouses.filter(w => w.is_active).length,
      inactive: warehouses.filter(w => !w.is_active).length,
    };
    this.statsSubject.next(stats);
  }

  /**
   * Extract error message from HTTP error response
   */
  private extractErrorMessage(error: any): string {
    if (error.error?.detail) {
      if (Array.isArray(error.error.detail)) {
        return error.error.detail[0]?.msg || 'An error occurred';
      }
      return error.error.detail;
    }
    return error.message || 'An error occurred while processing your request';
  }
}
