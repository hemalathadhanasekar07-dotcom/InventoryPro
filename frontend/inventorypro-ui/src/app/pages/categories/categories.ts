import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { NgIf, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CategoryService } from '../../services/category';

interface Category {
  id: number;
  name: string;
  description: string | null;
}

interface CategoryRequest {
  name: string;
  description: string | null;
}

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule],
  templateUrl: './categories.html',
  styleUrl: './categories.css'
})
export class Categories implements OnInit {

  private categoryService = inject(CategoryService);
  private cdr = inject(ChangeDetectorRef);

  categories: Category[] = [];

  isLoading = true;
  isSaving = false;
  isFormOpen = false;

  errorMessage = '';
  successMessage = '';

  searchTerm = '';
  editingCategoryId: number | null = null;

  formData: CategoryRequest = this.emptyForm();

  private emptyForm(): CategoryRequest {
    return {
      name: '',
      description: ''
    };
  }

  get filteredCategories(): Category[] {
    const search = this.searchTerm.trim().toLowerCase();

    return this.categories.filter(category =>
      category.name.toLowerCase().includes(search) ||
      (category.description || '').toLowerCase().includes(search)
    );
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.categoryService.getCategories().subscribe({
      next: (data: Category[]) => {
        this.categories = data;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Categories error:', error);
        this.errorMessage =
          error?.error?.message || 'Unable to load categories.';
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  openAddForm(): void {
    this.editingCategoryId = null;
    this.formData = this.emptyForm();
    this.errorMessage = '';
    this.successMessage = '';
    this.isFormOpen = true;
  }

  openEditForm(category: Category): void {
    this.editingCategoryId = category.id;

    this.formData = {
      name: category.name,
      description: category.description || ''
    };

    this.errorMessage = '';
    this.successMessage = '';
    this.isFormOpen = true;
  }

  closeForm(): void {
    this.isFormOpen = false;
    this.editingCategoryId = null;
    this.formData = this.emptyForm();
  }

  saveCategory(): void {
    if (this.isSaving) {
      return;
    }

    const request: CategoryRequest = {
      name: this.formData.name.trim(),
      description: this.formData.description?.trim() || null
    };

    if (!request.name) {
      this.errorMessage = 'Please enter a category name.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const isEditing = this.editingCategoryId !== null;

    const request$ = isEditing
      ? this.categoryService.updateCategory(
        this.editingCategoryId!,
        request
      )
      : this.categoryService.createCategory(request);

    request$.subscribe({
      next: () => {
        this.isSaving = false;
        this.closeForm();

        this.successMessage = isEditing
          ? 'Category updated successfully.'
          : 'Category added successfully.';

        this.loadCategories();
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Save category error:', error);

        this.errorMessage =
          error?.error?.message || 'Unable to save category.';

        this.isSaving = false;
        this.cdr.markForCheck();
      }
    });
  }

  deleteCategory(category: Category): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.categoryService.deleteCategory(category.id).subscribe({
      next: () => {
        this.categories = this.categories.filter(
          item => item.id !== category.id
        );

        this.successMessage = 'Category deleted successfully.';
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Delete category error:', error);

        this.errorMessage =
          error?.error?.message ||
          'Unable to delete category. It may be linked to existing products.';

        this.cdr.markForCheck();
      }
    });
  }

  clearSearch(): void {
    this.searchTerm = '';
  }
}
