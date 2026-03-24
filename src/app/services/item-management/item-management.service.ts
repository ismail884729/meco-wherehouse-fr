import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import {
    BarcodeScanResult,
    CreateItemRequest,
    InventoryLedgerEntry,
    Item,
    ItemFilter,
    ItemLabel,
    ItemStats,
    LastHolder,
    PaginationParams,
    UpdateItemRequest
} from './item-management.models';

@Injectable({
  providedIn: 'root',
})
export class ItemManagementService {
  private readonly API_URL = 'http://localhost:8000';
  private readonly ITEMS_ENDPOINT = `${this.API_URL}/items/`;

  // BehaviorSubjects for state management
  private itemsSubject = new BehaviorSubject<Item[]>([]);
  public items$ = this.itemsSubject.asObservable();

  private statsSubject = new BehaviorSubject<ItemStats>({ total: 0, active: 0, low_stock: 0, out_of_stock: 0 });
  public stats$ = this.statsSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  private errorSubject = new BehaviorSubject<string | null>(null);
  public error$ = this.errorSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * List / search inventory items
   * @param filters Optional item filters (category, is_active)
   * @param pagination Optional pagination params (skip, limit)
   */
  listItems(filters?: ItemFilter, pagination?: PaginationParams): Observable<Item[]> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    let params = new HttpParams();

    // Add filter parameters
    if (filters?.category) {
      params = params.set('category', filters.category);
    }
    if (filters?.is_active !== undefined) {
      params = params.set('is_active', filters.is_active.toString());
    }

    // Add pagination parameters
    const skip = pagination?.skip ?? 0;
    const limit = pagination?.limit ?? 100;
    params = params.set('skip', skip.toString());
    params = params.set('limit', limit.toString());

    return this.http.get<Item[]>(this.ITEMS_ENDPOINT, { params }).pipe(
      tap(items => {
        this.itemsSubject.next(items);
        this.updateStats(items);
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
   * Get an item by ID
   * @param itemId The ID of the item to fetch
   */
  getItemById(itemId: string): Observable<Item> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.get<Item>(`${this.ITEMS_ENDPOINT}/${itemId}`).pipe(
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
   * Create a new inventory item
   * @param itemData New item data
   */
  createItem(itemData: CreateItemRequest): Observable<Item> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.post<Item>(this.ITEMS_ENDPOINT, itemData).pipe(
      tap(newItem => {
        const currentItems = this.itemsSubject.value;
        this.itemsSubject.next([...currentItems, newItem]);
        this.updateStats([...currentItems, newItem]);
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
   * Update item details
   * @param itemId The ID of the item to update
   * @param updateData Partial item data to update
   */
  updateItem(itemId: string, updateData: UpdateItemRequest): Observable<Item> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.patch<Item>(`${this.ITEMS_ENDPOINT}/${itemId}`, updateData).pipe(
      tap(updatedItem => {
        const currentItems = this.itemsSubject.value;
        const index = currentItems.findIndex(i => i.id === itemId);
        if (index !== -1) {
          currentItems[index] = updatedItem;
          this.itemsSubject.next([...currentItems]);
          this.updateStats(currentItems);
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
   * Deactivate an item (soft delete)
   * @param itemId The ID of the item to deactivate
   */
  deactivateItem(itemId: string): Observable<void> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.delete<void>(`${this.ITEMS_ENDPOINT}/${itemId}`).pipe(
      tap(() => {
        const currentItems = this.itemsSubject.value;
        const index = currentItems.findIndex(i => i.id === itemId);
        if (index !== -1) {
          currentItems[index].is_active = false;
          this.itemsSubject.next([...currentItems]);
          this.updateStats(currentItems);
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
   * Scan a barcode — find item and last holder
   * @param barcode The barcode to scan
   */
  scanBarcode(barcode: string): Observable<Item> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.get<Item>(`${this.ITEMS_ENDPOINT}/barcode/${barcode}`).pipe(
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
   * Manager-only barcode scan — returns item, last holder, and recent transactions
   * @param barcode The barcode to scan
   */
  managerBarcodeScan(barcode: string): Observable<BarcodeScanResult> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.get<BarcodeScanResult>(`${this.ITEMS_ENDPOINT}/scan/${barcode}`).pipe(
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
   * Get label / sticker data for printing
   * @param itemId The ID of the item
   */
  getItemLabel(itemId: string): Observable<ItemLabel> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.get<ItemLabel>(`${this.ITEMS_ENDPOINT}/${itemId}/label`).pipe(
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
   * Get inventory ledger — full movement history for one item
   * @param itemId The ID of the item
   * @param dateFrom Optional start date for filtering
   * @param dateTo Optional end date for filtering
   */
  getItemLedger(itemId: string, dateFrom?: string, dateTo?: string): Observable<InventoryLedgerEntry[]> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    let params = new HttpParams();
    if (dateFrom) params = params.set('date_from', dateFrom);
    if (dateTo) params = params.set('date_to', dateTo);

    return this.http.get<InventoryLedgerEntry[]>(`${this.ITEMS_ENDPOINT}/${itemId}/ledger`, { params }).pipe(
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
   * Who last received this item? (barcode scan lookup)
   * @param itemId The ID of the item
   */
  getLastHolder(itemId: string): Observable<LastHolder | null> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.get<LastHolder | null>(`${this.ITEMS_ENDPOINT}/${itemId}/last-holder`).pipe(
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
   * Get barcode image (PNG) for an item
   * @param itemId The ID of the item
   */
  getBarcodePNG(itemId: string): Observable<string> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.get<string>(`${this.ITEMS_ENDPOINT}/${itemId}/barcode`).pipe(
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
   * Get the current list of items from the subject
   */
  getItemsList(): Item[] {
    return this.itemsSubject.value;
  }

  /**
   * Get only active items
   */
  getActiveItems(): Observable<Item[]> {
    return this.listItems({ is_active: true });
  }

  /**
   * Get items by category
   * @param category The category to filter by
   */
  getItemsByCategory(category: string): Observable<Item[]> {
    return this.listItems({ category });
  }

  /**
   * Search items by name, code, or description
   * Note: This is client-side search on the current items list
   * @param query Search query
   */
  searchItems(query: string): Observable<Item[]> {
    const currentItems = this.itemsSubject.value;
    const lowerQuery = query.toLowerCase();

    const filtered = currentItems.filter(item =>
      item.item_name.toLowerCase().includes(lowerQuery) ||
      item.item_code.toLowerCase().includes(lowerQuery) ||
      item.description.toLowerCase().includes(lowerQuery) ||
      item.barcode.toLowerCase().includes(lowerQuery)
    );

    return new Observable(observer => {
      observer.next(filtered);
      observer.complete();
    });
  }

  /**
   * Get statistics about items
   */
  getStats(): ItemStats {
    return this.statsSubject.value;
  }

  /**
   * Clear all state
   */
  clearState(): void {
    this.itemsSubject.next([]);
    this.statsSubject.next({ total: 0, active: 0, low_stock: 0, out_of_stock: 0 });
    this.errorSubject.next(null);
    this.loadingSubject.next(false);
  }

  /**
   * Update statistics based on items
   */
  private updateStats(items: Item[]): void {
    const stats: ItemStats = {
      total: items.length,
      active: items.filter(i => i.is_active).length,
      low_stock: items.filter(i => i.quantity <= i.minimum_stock_level && i.is_active).length,
      out_of_stock: items.filter(i => i.quantity === 0 && i.is_active).length,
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
