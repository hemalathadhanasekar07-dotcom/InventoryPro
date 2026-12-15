
import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import {
  NgIf,
  NgFor,
  NgClass,
  CurrencyPipe
} from '@angular/common';

import { FormsModule } from '@angular/forms';
import { map } from 'rxjs';

import { ProductService } from '../../services/product';
import { CategoryService } from '../../services/category';

import {
  Product,
  ProductRequest
} from '../../models/product';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    NgIf,
    NgFor,
    NgClass,
    CurrencyPipe,
    FormsModule
  ],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products implements OnInit {

  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private cdr = inject(ChangeDetectorRef);

  products: Product[] = [];
  categories: any[] = [];

  isLoading = true;
  isSaving = false;
  isFormOpen = false;

  errorMessage = '';
  successMessage = '';
  categoryError = '';

  searchTerm = '';
  selectedCategoryId: number | null = null;

  editingProductId: number | null = null;

  formData: ProductRequest = this.emptyForm();

  // Image properties
  selectedImage: File | null = null;
  imagePreview: string | null = null;
  existingImageUrl: string | null = null;

  private readonly imageBaseUrl = 'http://localhost:5168';

  // Empty form
  private emptyForm(): ProductRequest {
    return {
      name: '',
      description: '',
      sku: '',
      unitPrice: 0,
      quantityInStock: 0,
      minimumStockLevel: 0,
      categoryId: 0,
      imageUrl: null
    };
  }

  // Low stock count
  get lowStockProducts(): number {
    return this.products.filter(
      p =>
        p.quantityInStock > 0 &&
        p.quantityInStock <= p.minimumStockLevel
    ).length;
  }

  // Out of stock count
  get outOfStockProducts(): number {
    return this.products.filter(
      p => p.quantityInStock === 0
    ).length;
  }

  // HTML aliases
  get lowStockCount(): number {
    return this.lowStockProducts;
  }

  get outOfStockCount(): number {
    return this.outOfStockProducts;
  }

  // Search and category filtering
  get filteredProducts(): Product[] {

    const search = this.searchTerm.trim().toLowerCase();

    return this.products.filter(product => {

      const matchesSearch =
        product.name.toLowerCase().includes(search) ||
        product.sku.toLowerCase().includes(search) ||
        (product.categoryName || '').toLowerCase().includes(search);

      const matchesCategory =
        this.selectedCategoryId === null ||
        this.selectedCategoryId === 0 ||
        product.categoryId === this.selectedCategoryId;

      return matchesSearch && matchesCategory;
    });
  }

  // Initial loading
  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
  }

  // Load products
  loadProducts(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.productService.getProducts().subscribe({

      next: (data: Product[]) => {
        this.products = data;
        this.isLoading = false;
        this.cdr.markForCheck();
      },

      error: (error: any) => {
        console.error('Products error:', error);

        this.errorMessage =
          error?.error?.message || 'Unable to load products.';

        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Load categories
  loadCategories(): void {

    this.categoryService.getCategories().subscribe({

      next: (data: any[]) => {
        this.categories = data;
        this.cdr.markForCheck();
      },

      error: (error: any) => {
        console.error('Categories error:', error);
        this.categoryError = 'Unable to load categories.';
      }
    });
  }

  // Open Add form
  openAddForm(): void {

    this.editingProductId = null;
    this.formData = this.emptyForm();

    this.resetImageSelection();

    this.errorMessage = '';
    this.successMessage = '';

    this.isFormOpen = true;
  }

  // Open Edit form
  openEditForm(product: Product): void {

    this.editingProductId = product.id;

    this.formData = {
      name: product.name,
      description: product.description || '',
      sku: product.sku,
      unitPrice: product.unitPrice,
      quantityInStock: product.quantityInStock,
      minimumStockLevel: product.minimumStockLevel,
      categoryId: product.categoryId,
      imageUrl: product.imageUrl || null
    };

    this.selectedImage = null;
    this.existingImageUrl = product.imageUrl || null;

    this.imagePreview = product.imageUrl
      ? this.getImageUrl(product.imageUrl)
      : null;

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

  // Select image
  onImageSelected(event: Event): void {

    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      this.errorMessage =
        'Only JPG, JPEG, PNG and WEBP images are allowed.';

      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage = 'Image size must not exceed 5 MB.';
      input.value = '';
      return;
    }

    this.errorMessage = '';
    this.selectedImage = file;

    const reader = new FileReader();

    reader.onload = () => {
      this.imagePreview = reader.result as string;
      this.cdr.markForCheck();
    };

    reader.readAsDataURL(file);
  }

  // Remove selected image
  removeSelectedImage(): void {

    this.selectedImage = null;

    this.imagePreview = this.existingImageUrl
      ? this.getImageUrl(this.existingImageUrl)
      : null;

    const input = document.getElementById(
      'productImage'
    ) as HTMLInputElement | null;

    if (input) {
      input.value = '';
    }
  }

  // Convert image URL
  getImageUrl(imageUrl: string | null): string {

    if (!imageUrl) return '';

    if (
      imageUrl.startsWith('http://') ||
      imageUrl.startsWith('https://') ||
      imageUrl.startsWith('data:')
    ) {
      return imageUrl;
    }

    return `${this.imageBaseUrl}/${imageUrl.replace(/^\/+/, '')}`;
  }

  // Handle broken table image
  onTableImageError(event: Event): void {

    const image = event.target as HTMLImageElement;

    console.error('Product image failed:', image.src);

    image.style.display = 'none';
  }

  // Reset image selection
  private resetImageSelection(): void {

    this.selectedImage = null;
    this.imagePreview = null;
    this.existingImageUrl = null;
  }

  // Close form
  closeForm(): void {

    this.isFormOpen = false;
    this.editingProductId = null;

    this.formData = this.emptyForm();

    this.resetImageSelection();
  }

  // Add or update product
  saveProduct(): void {

    if (this.isSaving) return;

    if (
      !this.formData.name.trim() ||
      !this.formData.sku.trim() ||
      !this.formData.categoryId
    ) {
      this.errorMessage = 'Please complete all required fields.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.selectedImage) {

      this.productService.uploadProductImage(
        this.selectedImage
      ).subscribe({

        next: response => {
          this.formData.imageUrl = response.imageUrl;
          this.submitProduct();
        },

        error: (error: any) => {

          console.error('Image upload error:', error);

          this.errorMessage =
            error?.error?.message || 'Unable to upload product image.';

          this.isSaving = false;
          this.cdr.markForCheck();
        }
      });

    } else {

      this.formData.imageUrl = this.existingImageUrl;
      this.submitProduct();
    }
  }

  // Submit product
  private submitProduct(): void {

    const request: ProductRequest = {
      ...this.formData,
      name: this.formData.name.trim(),
      sku: this.formData.sku.trim(),
      description: this.formData.description?.trim() || null
    };

    const isEditing = this.editingProductId !== null;

    const request$ = isEditing

      ? this.productService.updateProduct(
        this.editingProductId!,
        request
      ).pipe(map(() => null))

      : this.productService.createProduct(request)
        .pipe(map(() => null));

    request$.subscribe({

      next: () => {

        this.isSaving = false;
        this.closeForm();

        this.successMessage = isEditing
          ? 'Product updated successfully.'
          : 'Product added successfully.';

        this.loadProducts();
        this.cdr.markForCheck();
      },

      error: (error: any) => {

        console.error('Save product error:', error);

        this.errorMessage =
          error?.error?.message ||
          'Unable to save product. Please check your details.';

        this.isSaving = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Delete product - accepts product ID
  deleteProduct(productId: number): void {

    const product = this.products.find(
      p => p.id === productId
    );

    if (!product) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    this.errorMessage = '';
    this.successMessage = '';

    this.productService.deleteProduct(productId).subscribe({

      next: () => {

        this.successMessage = 'Product deleted successfully.';

        this.products = this.products.filter(
          p => p.id !== productId
        );

        this.cdr.markForCheck();
      },

      error: (error: any) => {

        console.error('Delete product error:', error);

        this.errorMessage =
          error?.error?.message || 'Unable to delete product.';

        this.cdr.markForCheck();
      }
    });
  }

  // Stock status
  getStockStatus(product: Product): string {

    if (product.quantityInStock === 0) {
      return 'Out of Stock';
    }

    if (product.quantityInStock <= product.minimumStockLevel) {
      return 'Low Stock';
    }

    return 'In Stock';
  }

  // Stock status CSS class
  getStockStatusClass(product: Product): string {

    if (product.quantityInStock === 0) {
      return 'out-of-stock';
    }

    if (product.quantityInStock <= product.minimumStockLevel) {
      return 'low-stock';
    }

    return 'in-stock';
  }

  // Clear filters
  clearFilters(): void {

    this.searchTerm = '';
    this.selectedCategoryId = null;
  }
}
