import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CreateItemRequest, Item, ItemManagementService, UpdateItemRequest } from '../../../services/item-management';

@Component({
  selector: 'app-items-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './items-management.component.html',
  styleUrls: ['./items-management.component.css'],
})
export class ItemsManagementComponent implements OnInit, OnDestroy {
  items: Item[] = [];
  filteredItems: Item[] = [];
  searchQuery = '';
  selectedCategory = 'All';
  selectedStatus = 'All';
  showForm = false;
  isEditMode = false;
  editingItem: Item | null = null;
  currentPage = 1;
  itemsPerPage = 15;
  isLoading = false;
  errorMessage = '';

  itemForm!: FormGroup;
  private destroy$ = new Subject<void>();

  categories = ['Electrical', 'Machinery', 'Raw Materials', 'Packaging', 'Tools', 'Safety Equipment'];

  constructor(
    private formBuilder: FormBuilder,
    private itemManagementService: ItemManagementService
  ) {
    this.itemForm = this.formBuilder.group({
      item_name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', Validators.required],
      category: ['Electrical', Validators.required],
      unit: ['pcs', Validators.required],
      barcode: [''],
      minimum_stock_level: ['', [Validators.required, Validators.min(0)]],
      warehouse_id: ['', Validators.required],
      shelf: ['', Validators.required],
      rack: ['', Validators.required],
      bin_location: ['', Validators.required],
      purchase_request_no: ['', Validators.required],
      purchase_order_no: ['', Validators.required],
      asset_id: ['', Validators.required],
      supplier_id: [''],
      unit_cost: ['', [Validators.required, Validators.min(0)]],
    });
  }

  ngOnInit(): void {
    this.loadItems();
    // Subscribe to loading state
    this.itemManagementService.loading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => {
        this.isLoading = loading;
      });
    // Subscribe to error state
    this.itemManagementService.error$
      .pipe(takeUntil(this.destroy$))
      .subscribe(error => {
        this.errorMessage = error || '';
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadItems(): void {
    this.itemManagementService.listItems({}, { skip: 0, limit: 100 })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (items) => {
          this.items = items;
          this.applyFilters();
        },
        error: (error) => {
          console.error('Failed to load items:', error);
          this.errorMessage = 'Failed to load items. Please try again.';
        }
      });
  }

  openAddForm(): void {
    this.showForm = true;
    this.isEditMode = false;
    this.editingItem = null;
    this.itemForm.reset({ category: 'Electrical', unit: 'pcs', minimum_stock_level: 10 });
  }

  openEditForm(item: Item): void {
    this.showForm = true;
    this.isEditMode = true;
    this.editingItem = item;
    this.itemForm.patchValue({
      item_name: item.item_name,
      description: item.description,
      category: item.category,
      unit: item.unit,
      barcode: item.barcode,
      minimum_stock_level: item.minimum_stock_level,
      warehouse_id: item.warehouse_id,
      shelf: item.shelf,
      rack: item.rack,
      bin_location: item.bin_location,
      purchase_request_no: item.purchase_request_no,
      purchase_order_no: item.purchase_order_no,
      asset_id: item.asset_id,
      supplier_id: item.supplier_id,
      unit_cost: item.unit_cost,
    });
  }

  closeForm(): void {
    this.showForm = false;
    this.itemForm.reset();
  }

  onSubmit(): void {
    if (this.itemForm.invalid) return;

    if (this.isEditMode && this.editingItem) {
      const updateData: UpdateItemRequest = {
        item_name: this.itemForm.value.item_name,
        description: this.itemForm.value.description,
        category: this.itemForm.value.category,
        unit: this.itemForm.value.unit,
        barcode: this.itemForm.value.barcode,
        minimum_stock_level: this.itemForm.value.minimum_stock_level,
        warehouse_id: this.itemForm.value.warehouse_id,
        shelf: this.itemForm.value.shelf,
        rack: this.itemForm.value.rack,
        bin_location: this.itemForm.value.bin_location,
        purchase_request_no: this.itemForm.value.purchase_request_no,
        purchase_order_no: this.itemForm.value.purchase_order_no,
        asset_id: this.itemForm.value.asset_id,
        supplier_id: this.itemForm.value.supplier_id,
        unit_cost: this.itemForm.value.unit_cost,
      };

      this.itemManagementService.updateItem(this.editingItem.id, updateData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loadItems();
            this.closeForm();
          },
          error: (error) => {
            console.error('Failed to update item:', error);
            this.errorMessage = 'Failed to update item. Please try again.';
          }
        });
    } else {
      const createData: CreateItemRequest = {
        item_name: this.itemForm.value.item_name,
        description: this.itemForm.value.description,
        category: this.itemForm.value.category,
        unit: this.itemForm.value.unit,
        barcode: this.itemForm.value.barcode,
        minimum_stock_level: this.itemForm.value.minimum_stock_level,
        warehouse_id: this.itemForm.value.warehouse_id,
        shelf: this.itemForm.value.shelf,
        rack: this.itemForm.value.rack,
        bin_location: this.itemForm.value.bin_location,
        purchase_request_no: this.itemForm.value.purchase_request_no,
        purchase_order_no: this.itemForm.value.purchase_order_no,
        asset_id: this.itemForm.value.asset_id,
        supplier_id: this.itemForm.value.supplier_id,
        unit_cost: this.itemForm.value.unit_cost,
      };

      this.itemManagementService.createItem(createData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loadItems();
            this.closeForm();
          },
          error: (error) => {
            console.error('Failed to create item:', error);
            this.errorMessage = 'Failed to create item. Please try again.';
          }
        });
    }
  }

  deleteItem(item: Item): void {
    if (confirm(`Are you sure you want to deactivate ${item.item_name}?`)) {
      this.itemManagementService.deactivateItem(item.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loadItems();
          },
          error: (error) => {
            console.error('Failed to deactivate item:', error);
            this.errorMessage = 'Failed to deactivate item. Please try again.';
          }
        });
    }
  }

  applyFilters(): void {
    this.filteredItems = this.items.filter(item => {
      const matchSearch =
        item.item_name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        (item.item_code && item.item_code.toLowerCase().includes(this.searchQuery.toLowerCase()));
      const matchCategory = this.selectedCategory === 'All' || item.category === this.selectedCategory;
      const matchStatus = this.selectedStatus === 'All' || 
        (this.selectedStatus === 'Active' && item.is_active) ||
        (this.selectedStatus === 'Inactive' && !item.is_active) ||
        (this.selectedStatus === 'Low Stock' && this.isLowStock(item)) ||
        (this.selectedStatus === 'Out of Stock' && item.quantity === 0);
      return matchSearch && matchCategory && matchStatus;
    });
    this.currentPage = 1;
  }

  getPaginatedItems(): Item[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredItems.slice(start, start + this.itemsPerPage);
  }

  getTotalPages(): number {
    return Math.ceil(this.filteredItems.length / this.itemsPerPage);
  }

  previousPage(): void {
    if (this.currentPage > 1) this.currentPage--;
  }

  nextPage(): void {
    if (this.currentPage < this.getTotalPages()) this.currentPage++;
  }

  isLowStock(item: Item): boolean {
    return item.quantity > 0 && item.quantity <= item.minimum_stock_level;
  }

  isOutOfStock(item: Item): boolean {
    return item.quantity === 0;
  }

  getItemStatus(item: Item): 'In Stock' | 'Low Stock' | 'Out of Stock' {
    if (item.quantity === 0) return 'Out of Stock';
    if (item.quantity <= item.minimum_stock_level) return 'Low Stock';
    return 'In Stock';
  }

  getStatusColor(item: Item): string {
    const status = this.getItemStatus(item);
    switch (status) {
      case 'In Stock':
        return 'status-in-stock';
      case 'Low Stock':
        return 'status-low-stock';
      case 'Out of Stock':
        return 'status-out-of-stock';
      default:
        return '';
    }
  }

  getStockPercentage(item: Item): number {
    if (item.minimum_stock_level === 0) return 100;
    const percentage = Math.round((item.quantity / (item.minimum_stock_level * 3)) * 100);
    return Math.min(percentage, 100);
  }

  getTotalInventoryValue(): number {
    return this.items.reduce((sum, item) => sum + (item.quantity * Number(item.unit_cost)), 0);
  }

  getLowStockCount(): number {
    return this.items.filter(item => this.isLowStock(item)).length;
  }

  getOutOfStockCount(): number {
    return this.items.filter(item => this.isOutOfStock(item)).length;
  }

  getActiveItemsCount(): number {
    return this.items.filter(item => item.is_active).length;
  }
}
