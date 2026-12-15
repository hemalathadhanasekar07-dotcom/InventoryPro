
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import {
  NgIf,
  NgFor,
  NgClass,
  DatePipe
} from '@angular/common';

import { FormsModule } from '@angular/forms';
import { SupplierService } from '../../services/supplier';

import {
  Supplier,
  CreateSupplierRequest,
  UpdateSupplierRequest
} from '../../models/supplier';

@Component({
  selector: 'app-suppliers',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, DatePipe, FormsModule],
  templateUrl: './suppliers.html',
  styleUrl: './suppliers.css'
})
export class Suppliers implements OnInit {

  private supplierService = inject(SupplierService);
  private cdr = inject(ChangeDetectorRef);

  suppliers: Supplier[] = [];

  isLoading = false;
  isSaving = false;
  isFormOpen = false;

  editingSupplierId: number | null = null;

  searchTerm = '';
  selectedStatus = 'all';

  errorMessage = '';
  successMessage = '';

  formData = this.emptyForm();

  private emptyForm() {
    return {
      name: '',
      contactPerson: '',
      email: '',
      phone: '',
      address: '',
      isActive: true
    };
  }

  ngOnInit(): void {
    this.loadSuppliers();
  }

  get filteredSuppliers(): Supplier[] {
    const search = this.searchTerm.trim().toLowerCase();

    return this.suppliers.filter(supplier => {
      const matchesSearch =
        supplier.name.toLowerCase().includes(search) ||
        supplier.email.toLowerCase().includes(search) ||
        supplier.phone.toLowerCase().includes(search) ||
        (supplier.contactPerson || '').toLowerCase().includes(search);

      const matchesStatus =
        this.selectedStatus === 'all' ||
        (this.selectedStatus === 'active' && supplier.isActive) ||
        (this.selectedStatus === 'inactive' && !supplier.isActive);

      return matchesSearch && matchesStatus;
    });
  }

  get activeCount(): number {
    return this.suppliers.filter(s => s.isActive).length;
  }

  get inactiveCount(): number {
    return this.suppliers.filter(s => !s.isActive).length;
  }

  loadSuppliers(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.supplierService.getSuppliers().subscribe({
      next: data => {
        this.suppliers = data;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: error => {
        console.error('Load suppliers error:', error);
        this.errorMessage =
          error?.error?.message || 'Unable to load suppliers.';
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  openAddForm(): void {
    this.editingSupplierId = null;
    this.formData = this.emptyForm();
    this.errorMessage = '';
    this.successMessage = '';
    this.isFormOpen = true;
  }

  openEditForm(supplier: Supplier): void {
    this.editingSupplierId = supplier.id;

    this.formData = {
      name: supplier.name,
      contactPerson: supplier.contactPerson || '',
      email: supplier.email,
      phone: supplier.phone,
      address: supplier.address || '',
      isActive: supplier.isActive
    };

    this.errorMessage = '';
    this.successMessage = '';
    this.isFormOpen = true;

    setTimeout(() => {
      document.querySelector('.form-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  }

  closeForm(): void {
    this.isFormOpen = false;
    this.editingSupplierId = null;
    this.formData = this.emptyForm();
  }

  saveSupplier(): void {
    if (this.isSaving) return;

    if (
      !this.formData.name.trim() ||
      !this.formData.email.trim() ||
      !this.formData.phone.trim()
    ) {
      this.errorMessage = 'Please fill all required fields.';
      return;
    }

    const commonData = {
      name: this.formData.name.trim(),
      contactPerson: this.formData.contactPerson.trim() || null,
      email: this.formData.email.trim(),
      phone: this.formData.phone.trim(),
      address: this.formData.address.trim() || null
    };

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.editingSupplierId !== null) {

      const request: UpdateSupplierRequest = {
        ...commonData,
        isActive: this.formData.isActive
      };

      this.supplierService.updateSupplier(
        this.editingSupplierId,
        request
      ).subscribe({
        next: () => {
          this.finishSave('Supplier updated successfully.');
        },
        error: error => {
          this.handleSaveError(error);
        }
      });

    } else {

      const request: CreateSupplierRequest = commonData;

      this.supplierService.createSupplier(request).subscribe({
        next: () => {
          this.finishSave('Supplier added successfully.');
        },
        error: error => {
          this.handleSaveError(error);
        }
      });
    }
  }

  private finishSave(message: string): void {
    this.isSaving = false;
    this.closeForm();
    this.successMessage = message;
    this.loadSuppliers();
    this.cdr.markForCheck();
  }

  private handleSaveError(error: any): void {
    console.error('Save supplier error:', error);

    this.errorMessage =
      error?.error?.message ||
      'Unable to save supplier. Please check the entered details.';

    this.isSaving = false;
    this.cdr.markForCheck();
  }

  deleteSupplier(supplierId: number): void {
    const supplier = this.suppliers.find(
      s => s.id === supplierId
    );

    if (!supplier) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${supplier.name}"?`
    );

    if (!confirmed) return;

    this.supplierService.deleteSupplier(supplierId).subscribe({
      next: () => {
        this.suppliers = this.suppliers.filter(
          s => s.id !== supplierId
        );

        this.successMessage = 'Supplier deleted successfully.';
        this.errorMessage = '';
        this.cdr.markForCheck();
      },
      error: error => {
        console.error('Delete supplier error:', error);

        this.errorMessage =
          error?.error?.message || 'Unable to delete supplier.';

        this.cdr.markForCheck();
      }
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = 'all';
  }
}
