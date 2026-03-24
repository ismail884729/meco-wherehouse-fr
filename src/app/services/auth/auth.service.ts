import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { AuthToken, ChangePasswordRequest, LoginRequest, LoginResponse, RefreshResponse, User } from './models/auth.models';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly API_URL = 'http://localhost:8000/auth';
  private readonly TOKEN_KEY = 'auth_token';
  private readonly TOKEN_EXPIRY_KEY = 'auth_token_expiry';
  private readonly REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes before expiry

  private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasValidToken());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  private refreshTokenTimer: any;

  constructor(private http: HttpClient) {
    // Check token validity on service initialization
    if (this.hasValidToken()) {
      this.scheduleTokenRefresh();
    }
  }

  /**
   * Login with username and password
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    // Prepare form data for the API
    const formData = new FormData();
    formData.append('grant_type', credentials.grant_type || 'password');
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);
    if (credentials.scope) formData.append('scope', credentials.scope);
    if (credentials.client_id) formData.append('client_id', credentials.client_id);
    if (credentials.client_secret) formData.append('client_secret', credentials.client_secret);

    return this.http.post<LoginResponse>(`${this.API_URL}/login`, formData).pipe(
      tap(response => {
        this.storeToken(response);
        this.currentUserSubject.next(response.user);
        this.isAuthenticatedSubject.next(true);
        this.scheduleTokenRefresh();
      }),
      catchError(error => {
        console.error('Login failed:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Get current logged-in user profile
   */
  getCurrentUser(): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/me`).pipe(
      tap(user => {
        this.currentUserSubject.next(user);
      }),
      catchError(error => {
        console.error('Failed to fetch current user:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Logout the current user
   */
  logout(): Observable<string> {
    return this.http.post<string>(`${this.API_URL}/logout`, {}).pipe(
      tap(() => {
        this.clearToken();
        this.currentUserSubject.next(null);
        this.isAuthenticatedSubject.next(false);
        this.cancelTokenRefresh();
      }),
      catchError(error => {
        // Even if logout fails on server, clear local storage
        this.clearToken();
        this.currentUserSubject.next(null);
        this.isAuthenticatedSubject.next(false);
        this.cancelTokenRefresh();
        console.error('Logout failed:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Refresh the JWT token
   */
  refreshToken(): Observable<RefreshResponse> {
    return this.http.post<RefreshResponse>(`${this.API_URL}/refresh`, {}).pipe(
      tap(response => {
        this.storeToken(response);
        this.currentUserSubject.next(response.user);
        this.scheduleTokenRefresh();
      }),
      catchError(error => {
        // If refresh fails, logout the user
        this.logout().subscribe();
        console.error('Token refresh failed:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Change password for the current user
   */
  changePassword(request: ChangePasswordRequest): Observable<string> {
    return this.http.post<string>(`${this.API_URL}/change-password`, request).pipe(
      catchError(error => {
        console.error('Change password failed:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Get the current access token
   */
  getAccessToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.hasValidToken();
  }

  /**
   * Get the current user synchronously
   */
  getCurrentUserSync(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Check if token has expired
   */
  private hasValidToken(): boolean {
    const token = localStorage.getItem(this.TOKEN_KEY);
    const expiry = localStorage.getItem(this.TOKEN_EXPIRY_KEY);

    if (!token || !expiry) {
      return false;
    }

    const expiryTime = parseInt(expiry, 10);
    const now = Date.now();

    return now < expiryTime;
  }

  /**
   * Store token in localStorage
   */
  private storeToken(response: LoginResponse | RefreshResponse): void {
    const token: AuthToken = {
      accessToken: response.access_token,
      tokenType: response.token_type,
      expiresIn: response.expires_in,
      issuedAt: Date.now(),
    };

    localStorage.setItem(this.TOKEN_KEY, token.accessToken);
    localStorage.setItem(this.TOKEN_EXPIRY_KEY, String(Date.now() + response.expires_in * 1000));
  }

  /**
   * Clear token from localStorage
   */
  private clearToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.TOKEN_EXPIRY_KEY);
  }

  /**
   * Get user data from storage
   */
  private getUserFromStorage(): User | null {
    const userJson = localStorage.getItem('current_user');
    return userJson ? JSON.parse(userJson) : null;
  }

  /**
   * Schedule automatic token refresh
   */
  private scheduleTokenRefresh(): void {
    this.cancelTokenRefresh();

    const expiryStr = localStorage.getItem(this.TOKEN_EXPIRY_KEY);
    if (!expiryStr) {
      return;
    }

    const expiryTime = parseInt(expiryStr, 10);
    const now = Date.now();
    const timeUntilExpiry = expiryTime - now;

    // Refresh token 5 minutes before expiry (or immediately if less than 5 minutes)
    const refreshTime = Math.max(timeUntilExpiry - this.REFRESH_INTERVAL, 0);

    this.refreshTokenTimer = setTimeout(() => {
      this.refreshToken().subscribe({
        error: (err) => {
          console.error('Automatic token refresh failed:', err);
        },
      });
    }, refreshTime);
  }

  /**
   * Cancel scheduled token refresh
   */
  private cancelTokenRefresh(): void {
    if (this.refreshTokenTimer) {
      clearTimeout(this.refreshTokenTimer);
      this.refreshTokenTimer = null;
    }
  }

  /**
   * Store current user in localStorage
   */
  storeCurrentUser(user: User): void {
    localStorage.setItem('current_user', JSON.stringify(user));
  }

  /**
   * Clear current user from localStorage
   */
  clearCurrentUser(): void {
    localStorage.removeItem('current_user');
  }
}
