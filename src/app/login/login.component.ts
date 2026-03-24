import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService } from '../services/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit, OnDestroy {
  loginForm!: FormGroup;
  loading = false;
  submitted = false;
  error = '';
  showPassword = false;
  rememberMe = false;
  returnUrl = '';
  private destroy$ = new Subject<void>();

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Get return url from route parameters or default to '/'
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/admin/dashboard';

    // Redirect to dashboard if already logged in
    if (this.authService.isAuthenticated()) {
      this.router.navigate([this.returnUrl]);
    }

    this.loginForm = this.formBuilder.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get f() {
    return this.loginForm.controls;
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    this.error = '';

    const { username, password, rememberMe } = this.loginForm.value;

    this.authService.login({
      username,
      password,
      grant_type: 'password'
    }).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        // Store user data and token (already done in service)
        this.authService.storeCurrentUser(response.user);

        // Handle remember me
        if (rememberMe) {
          localStorage.setItem('lastUsername', username);
        } else {
          localStorage.removeItem('lastUsername');
        }

        console.log('Login successful:', response.user);
        this.loading = false;

        // Navigate to return url or dashboard
        this.router.navigate([this.returnUrl]);
      },
      error: (err) => {
        this.loading = false;
        console.error('Login error:', err);

        // Handle different error types
        if (err.status === 401 || err.status === 422) {
          this.error = 'Invalid username or password. Please try again.';
        } else if (err.status === 0) {
          this.error = 'Unable to connect to the server. Please check your connection.';
        } else {
          this.error = err.error?.detail?.[0]?.msg || 'Login failed. Please try again.';
        }
      }
    });
  }

  navigateToSignup(): void {
    this.router.navigate(['/signup']);
  }

  navigateToForgotPassword(): void {
    this.router.navigate(['/forgot-password']);
  }

  // Demo login
  demoLogin(): void {
    this.loginForm.patchValue({
      username: 'hassan.juma',
      password: 'password123'
    });
  }

  // Load last username if available
  loadSavedUsername(): string {
    return localStorage.getItem('lastUsername') || '';
  }
}
