import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import {
    CreateUserRequest,
    PaginationParams,
    UpdateUserRequest,
    User,
    UserFilter
} from './user-management.models';

@Injectable({
  providedIn: 'root',
})
export class UserManagementService {
  private readonly API_URL = 'http://localhost:8000';
  private readonly USERS_ENDPOINT = `${this.API_URL}/users/`;

  // BehaviorSubjects for state management
  private usersSubject = new BehaviorSubject<User[]>([]);
  public users$ = this.usersSubject.asObservable();

  private totalUsersSubject = new BehaviorSubject<number>(0);
  public totalUsers$ = this.totalUsersSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  private errorSubject = new BehaviorSubject<string | null>(null);
  public error$ = this.errorSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * List all system users with optional filtering and pagination
   * @param filters Optional user filters (role, is_active)
   * @param pagination Optional pagination params (skip, limit)
   */
  listUsers(filters?: UserFilter, pagination?: PaginationParams): Observable<User[]> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    let params = new HttpParams();

    // Add filter parameters
    if (filters?.role) {
      params = params.set('role', filters.role);
    }
    if (filters?.is_active !== undefined) {
      params = params.set('is_active', filters.is_active.toString());
    }

    // Add pagination parameters
    const skip = pagination?.skip ?? 0;
    const limit = pagination?.limit ?? 100;
    params = params.set('skip', skip.toString());
    params = params.set('limit', limit.toString());

    return this.http.get<User[]>(this.USERS_ENDPOINT, { params }).pipe(
      tap(users => {
        this.usersSubject.next(users);
        this.totalUsersSubject.next(users.length);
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
   * Get a specific user by ID
   * @param userId The ID of the user to fetch
   */
  getUserById(userId: string): Observable<User> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.get<User>(`${this.USERS_ENDPOINT}/${userId}`).pipe(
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
   * Create a new user
   * @param userData New user data
   */
  createUser(userData: CreateUserRequest): Observable<User> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.post<User>(this.USERS_ENDPOINT, userData).pipe(
      tap(newUser => {
        const currentUsers = this.usersSubject.value;
        this.usersSubject.next([...currentUsers, newUser]);
        this.totalUsersSubject.next(currentUsers.length + 1);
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
   * Update user details
   * @param userId The ID of the user to update
   * @param updateData Partial user data to update
   */
  updateUser(userId: string, updateData: UpdateUserRequest): Observable<User> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.patch<User>(`${this.USERS_ENDPOINT}/${userId}`, updateData).pipe(
      tap(updatedUser => {
        const currentUsers = this.usersSubject.value;
        const index = currentUsers.findIndex(u => u.id === userId);
        if (index !== -1) {
          currentUsers[index] = updatedUser;
          this.usersSubject.next([...currentUsers]);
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
   * Deactivate a user (soft delete)
   * Sets is_active=False. The user can no longer log in but their data is preserved.
   * @param userId The ID of the user to deactivate
   */
  deactivateUser(userId: string): Observable<void> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return this.http.delete<void>(`${this.USERS_ENDPOINT}/${userId}`).pipe(
      tap(() => {
        const currentUsers = this.usersSubject.value;
        const index = currentUsers.findIndex(u => u.id === userId);
        if (index !== -1) {
          currentUsers[index].is_active = false;
          this.usersSubject.next([...currentUsers]);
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
   * Get the current list of users from the subject
   */
  getUsersList(): User[] {
    return this.usersSubject.value;
  }

  /**
   * Get all users with a specific role
   * @param role The role to filter by
   */
  getUsersByRole(role: string): Observable<User[]> {
    return this.listUsers({ role });
  }

  /**
   * Get only active users
   */
  getActiveUsers(): Observable<User[]> {
    return this.listUsers({ is_active: true });
  }

  /**
   * Get only inactive users
   */
  getInactiveUsers(): Observable<User[]> {
    return this.listUsers({ is_active: false });
  }

  /**
   * Search users by username or email
   * Note: This is client-side search on the current users list
   * @param query Search query
   */
  searchUsers(query: string): Observable<User[]> {
    const currentUsers = this.usersSubject.value;
    const lowerQuery = query.toLowerCase();

    const filtered = currentUsers.filter(user =>
      user.username.toLowerCase().includes(lowerQuery) ||
      user.email.toLowerCase().includes(lowerQuery) ||
      user.full_name.toLowerCase().includes(lowerQuery)
    );

    return new Observable(observer => {
      observer.next(filtered);
      observer.complete();
    });
  }

  /**
   * Clear all state
   */
  clearState(): void {
    this.usersSubject.next([]);
    this.totalUsersSubject.next(0);
    this.errorSubject.next(null);
    this.loadingSubject.next(false);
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
