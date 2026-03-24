import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CreateUserRequest, UpdateUserRequest, User, UserManagementService } from '../../../services/user-management';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.css'],
})
export class UserManagementComponent implements OnInit, OnDestroy {
  users: User[] = [];
  filteredUsers: User[] = [];
  searchQuery = '';
  selectedRole = 'All';
  selectedStatus = 'All';
  showForm = false;
  isEditMode = false;
  editingUser: User | null = null;
  currentPage = 1;
  itemsPerPage = 10;
  isLoading = false;
  errorMessage = '';

  userForm!: FormGroup;

  roles = ['admin', 'warehouse_manager', 'store_keeper', 'logistics', 'audit'];
  private destroy$ = new Subject<void>();

  constructor(
    private formBuilder: FormBuilder,
    private userManagementService: UserManagementService
  ) {
    this.userForm = this.formBuilder.group({
      full_name: ['', [Validators.required, Validators.minLength(2)]],
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      role: ['store_keeper', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  ngOnInit(): void {
    this.loadUsers();
    // Subscribe to loading state
    this.userManagementService.loading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => {
        this.isLoading = loading;
      });
    // Subscribe to error state
    this.userManagementService.error$
      .pipe(takeUntil(this.destroy$))
      .subscribe(error => {
        this.errorMessage = error || '';
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadUsers(): void {
    this.userManagementService.listUsers({}, { skip: 0, limit: 100 })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (users) => {
          this.users = users;
          this.applyFilters();
        },
        error: (error) => {
          console.error('Failed to load users:', error);
          this.errorMessage = 'Failed to load users. Please try again.';
        }
      });
  }

  openAddForm(): void {
    this.showForm = true;
    this.isEditMode = false;
    this.editingUser = null;
    this.userForm.reset({ role: 'store_keeper' });
  }

  openEditForm(user: User): void {
    this.showForm = true;
    this.isEditMode = true;
    this.editingUser = user;
    this.userForm.patchValue({
      full_name: user.full_name,
      username: user.username,
      email: user.email,
      role: user.role,
    });
    // Remove password validator for edit mode
    this.userForm.get('password')?.clearAsyncValidators();
  }

  closeForm(): void {
    this.showForm = false;
    this.userForm.reset();
  }

  onSubmit(): void {
    if (this.userForm.invalid) return;

    if (this.isEditMode && this.editingUser) {
      const updateData: UpdateUserRequest = {
        full_name: this.userForm.value.full_name,
        email: this.userForm.value.email,
        role: this.userForm.value.role,
      };

      this.userManagementService.updateUser(this.editingUser.id, updateData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loadUsers();
            this.closeForm();
          },
          error: (error) => {
            console.error('Failed to update user:', error);
            this.errorMessage = 'Failed to update user. Please try again.';
          }
        });
    } else {
      const createData: CreateUserRequest = {
        full_name: this.userForm.value.full_name,
        username: this.userForm.value.username,
        email: this.userForm.value.email,
        role: this.userForm.value.role,
        password: this.userForm.value.password,
      };

      this.userManagementService.createUser(createData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loadUsers();
            this.closeForm();
          },
          error: (error) => {
            console.error('Failed to create user:', error);
            this.errorMessage = 'Failed to create user. Please check the form and try again.';
          }
        });
    }
  }

  deleteUser(user: User): void {
    if (confirm(`Are you sure you want to deactivate ${user.full_name}?`)) {
      this.userManagementService.deactivateUser(user.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loadUsers();
          },
          error: (error) => {
            console.error('Failed to deactivate user:', error);
            this.errorMessage = 'Failed to deactivate user. Please try again.';
          }
        });
    }
  }

  applyFilters(): void {
    this.filteredUsers = this.users.filter(user => {
      const matchSearch =
        user.full_name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        user.username.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchRole = this.selectedRole === 'All' || user.role === this.selectedRole;
      const matchStatus = this.selectedStatus === 'All' 
        ? true 
        : (this.selectedStatus === 'Active' ? user.is_active : !user.is_active);
      return matchSearch && matchRole && matchStatus;
    });
    this.currentPage = 1;
  }

  getPaginatedUsers(): User[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredUsers.slice(start, start + this.itemsPerPage);
  }

  getTotalPages(): number {
    return Math.ceil(this.filteredUsers.length / this.itemsPerPage);
  }

  previousPage(): void {
    if (this.currentPage > 1) this.currentPage--;
  }

  nextPage(): void {
    if (this.currentPage < this.getTotalPages()) this.currentPage++;
  }

  getRoleColor(role: string): string {
    switch (role) {
      case 'admin':
        return 'role-admin';
      case 'warehouse_manager':
        return 'role-manager';
      case 'store_keeper':
        return 'role-staff';
      case 'logistics':
        return 'role-logistics';
      case 'audit':
        return 'role-audit';
      default:
        return 'role-staff';
    }
  }

  getStatusColor(isActive: boolean): string {
    return isActive ? 'status-active' : 'status-inactive';
  }

  getStatusText(isActive: boolean): string {
    return isActive ? 'Active' : 'Inactive';
  }

  get activeUsersCount(): number {
    return this.users.filter(u => u.is_active).length;
  }
}
