import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CreateWarehouseRequest, UpdateWarehouseRequest, Warehouse, WarehouseManagementService } from '../../../services/warehouse-management';

@Component({
  selector: 'app-warehouse-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './warehouse-management.component.html',
  styleUrls: ['./warehouse-management.component.css'],
})
export class WarehouseManagementComponent implements OnInit, OnDestroy {
  warehouses: Warehouse[] = [];
  filteredWarehouses: Warehouse[] = [];
  searchQuery = '';
  selectedStatus = 'All';
  viewMode: 'grid' | 'list' = 'grid';
  showForm = false;
  isEditMode = false;
  editingWarehouse: Warehouse | null = null;
  currentPage = 1;
  itemsPerPage = 12;
  isLoading = false;
  errorMessage = '';

  warehouseForm!: FormGroup;
  private destroy$ = new Subject<void>();

  constructor(
    private formBuilder: FormBuilder,
    private warehouseManagementService: WarehouseManagementService
  ) {
    this.warehouseForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      location: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadWarehouses();
    // Subscribe to loading state
    this.warehouseManagementService.loading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => {
        this.isLoading = loading;
      });
    // Subscribe to error state
    this.warehouseManagementService.error$
      .pipe(takeUntil(this.destroy$))
      .subscribe(error => {
        this.errorMessage = error || '';
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadWarehouses(): void {
    this.warehouseManagementService.listWarehouses({}, { skip: 0, limit: 100 })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (warehouses) => {
          this.warehouses = warehouses;
          this.applyFilters();
        },
        error: (error) => {
          console.error('Failed to load warehouses:', error);
          this.errorMessage = 'Failed to load warehouses. Please try again.';
        }
      });
  }

  openAddForm(): void {
    this.showForm = true;
    this.isEditMode = false;
    this.editingWarehouse = null;
    this.warehouseForm.reset();
  }

  openEditForm(warehouse: Warehouse): void {
    this.showForm = true;
    this.isEditMode = true;
    this.editingWarehouse = warehouse;
    this.warehouseForm.patchValue({
      name: warehouse.name,
      location: warehouse.location,
      description: warehouse.description,
    });
  }

  closeForm(): void {
    this.showForm = false;
    this.warehouseForm.reset();
  }

  onSubmit(): void {
    if (this.warehouseForm.invalid) return;

    if (this.isEditMode && this.editingWarehouse) {
      const updateData: UpdateWarehouseRequest = {
        name: this.warehouseForm.value.name,
        location: this.warehouseForm.value.location,
        description: this.warehouseForm.value.description,
      };

      this.warehouseManagementService.updateWarehouse(this.editingWarehouse.id, updateData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loadWarehouses();
            this.closeForm();
          },
          error: (error) => {
            console.error('Failed to update warehouse:', error);
            this.errorMessage = 'Failed to update warehouse. Please try again.';
          }
        });
    } else {
      const createData: CreateWarehouseRequest = {
        name: this.warehouseForm.value.name,
        location: this.warehouseForm.value.location,
        description: this.warehouseForm.value.description,
      };

      this.warehouseManagementService.createWarehouse(createData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loadWarehouses();
            this.closeForm();
          },
          error: (error) => {
            console.error('Failed to create warehouse:', error);
            this.errorMessage = 'Failed to create warehouse. Please try again.';
          }
        });
    }
  }

  deleteWarehouse(warehouse: Warehouse): void {
    if (confirm(`Are you sure you want to deactivate ${warehouse.name}?`)) {
      this.warehouseManagementService.deactivateWarehouse(warehouse.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loadWarehouses();
          },
          error: (error) => {
            console.error('Failed to deactivate warehouse:', error);
            this.errorMessage = 'Failed to deactivate warehouse. Please try again.';
          }
        });
    }
  }

  applyFilters(): void {
    this.filteredWarehouses = this.warehouses.filter(warehouse => {
      const matchSearch =
        warehouse.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        warehouse.location.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        warehouse.description.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchStatus = this.selectedStatus === 'All' 
        ? true 
        : (this.selectedStatus === 'Active' ? warehouse.is_active : !warehouse.is_active);
      return matchSearch && matchStatus;
    });
    this.currentPage = 1;
  }

  getPaginatedWarehouses(): Warehouse[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredWarehouses.slice(start, start + this.itemsPerPage);
  }

  getTotalPages(): number {
    return Math.ceil(this.filteredWarehouses.length / this.itemsPerPage);
  }

  previousPage(): void {
    if (this.currentPage > 1) this.currentPage--;
  }

  nextPage(): void {
    if (this.currentPage < this.getTotalPages()) this.currentPage++;
  }

  getStatusColor(isActive: boolean): string {
    return isActive ? 'status-active' : 'status-inactive';
  }

  getStatusText(isActive: boolean): string {
    return isActive ? 'Active' : 'Inactive';
  }

  get activeWarehousesCount(): number {
    return this.warehouses.filter(w => w.is_active).length;
  }
}
