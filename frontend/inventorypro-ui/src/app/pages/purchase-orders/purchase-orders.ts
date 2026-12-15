
import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { PurchaseOrderService } from '../../services/purchase-order';
import { SupplierService } from '../../services/supplier';
import { ProductService } from '../../services/product';

import {
  PurchaseOrder,
  CreatePurchaseOrderRequest
} from '../../models/purchase-order';

import { Supplier } from '../../models/supplier';
import { Product } from '../../models/product';

interface OrderItemForm {
  productId: number;
  quantity: number;
  unitPrice: number;
}

@Component({
  selector: 'app-purchase-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, CurrencyPipe],
  templateUrl: './purchase-orders.html',
  styleUrl: './purchase-orders.css'
})
export class PurchaseOrders implements OnInit {

  orders: PurchaseOrder[] = [];
  suppliers: Supplier[] = [];
  products: Product[] = [];

  isFormOpen = false;
  isLoading = false;
  isSaving = false;

  errorMessage = '';
  successMessage = '';

  selectedOrder: PurchaseOrder | null = null;

  searchTerm = '';

  supplierId = 0;
  expectedDeliveryDate = '';
  notes = '';

  items: OrderItemForm[] = [
    { productId: 0, quantity: 1, unitPrice: 0 }
  ];

  constructor(
    private purchaseOrderService: PurchaseOrderService,
    private supplierService: SupplierService,
    private productService: ProductService
  ) { }

  ngOnInit(): void {
    console.log('PURCHASE ORDERS COMPONENT LOADED');

    this.loadSuppliers();
    this.loadProducts();
    this.loadOrders();
  }

  loadSuppliers(): void {
    this.supplierService.getSuppliers().subscribe({
      next: (data) => {
        this.suppliers = data.filter(s => s.isActive);
      },
      error: (error) => {
        console.error('Supplier loading error:', error);
        this.errorMessage = 'Unable to load suppliers.';
      }
    });
  }

  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
      },
      error: (error) => {
        console.error('Product loading error:', error);
        this.errorMessage = 'Unable to load products.';
      }
    });
  }

  loadOrders(): void {
    this.isLoading = true;

    this.purchaseOrderService.getPurchaseOrders().subscribe({
      next: (data) => {
        this.orders = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Purchase orders loading error:', error);
        this.errorMessage = 'Unable to load purchase orders.';
        this.isLoading = false;
      }
    });
  }

  openForm(): void {
    this.resetForm();
    this.isFormOpen = true;
    this.selectedOrder = null;
    this.errorMessage = '';
    this.successMessage = '';
  }

  closeForm(): void {
    this.isFormOpen = false;
    this.resetForm();
  }

  resetForm(): void {
    this.supplierId = 0;
    this.expectedDeliveryDate = '';
    this.notes = '';

    this.items = [
      { productId: 0, quantity: 1, unitPrice: 0 }
    ];
  }

  addItem(): void {
    this.items.push({
      productId: 0,
      quantity: 1,
      unitPrice: 0
    });
  }

  removeItem(index: number): void {
    if (this.items.length > 1) {
      this.items.splice(index, 1);
    }
  }

  onProductChange(index: number): void {
    const item = this.items[index];

    const product = this.products.find(
      p => p.id === Number(item.productId)
    );

    item.unitPrice = product ? product.unitPrice : 0;
  }

  getItemTotal(item: OrderItemForm): number {
    return Number(item.quantity || 0) *
      Number(item.unitPrice || 0);
  }

  get grandTotal(): number {
    return this.items.reduce(
      (total, item) => total + this.getItemTotal(item),
      0
    );
  }

  get filteredOrders(): PurchaseOrder[] {
    const term = this.searchTerm.toLowerCase().trim();

    if (!term) {
      return this.orders;
    }

    return this.orders.filter(order =>
      order.orderNumber.toLowerCase().includes(term) ||
      order.supplierName.toLowerCase().includes(term) ||
      order.status.toLowerCase().includes(term)
    );
  }

  savePurchaseOrder(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.supplierId || this.supplierId <= 0) {
      this.errorMessage = 'Please select a supplier.';
      return;
    }

    if (this.items.length === 0) {
      this.errorMessage = 'Add at least one product.';
      return;
    }

    const invalidItem = this.items.some(item =>
      !item.productId ||
      item.quantity < 1 ||
      item.unitPrice <= 0
    );

    if (invalidItem) {
      this.errorMessage =
        'Please select valid products, quantities and prices.';
      return;
    }

    const request: CreatePurchaseOrderRequest = {
      supplierId: Number(this.supplierId),
      expectedDeliveryDate: this.expectedDeliveryDate || null,
      notes: this.notes.trim() || null,
      items: this.items.map(item => ({
        productId: Number(item.productId),
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice)
      }))
    };

    this.isSaving = true;

    this.purchaseOrderService.createPurchaseOrder(request).subscribe({
      next: (response) => {
        this.isSaving = false;
        this.isFormOpen = false;
        this.resetForm();

        this.successMessage =
          `Purchase order ${response.orderNumber} created successfully.`;

        this.loadOrders();
      },
      error: (error) => {
        console.error('Create purchase order error:', error);

        this.isSaving = false;
        this.errorMessage =
          error.error?.message ||
          'Unable to create purchase order.';
      }
    });
  }

  viewOrder(id: number): void {
    this.errorMessage = '';

    this.purchaseOrderService.getPurchaseOrderById(id).subscribe({
      next: (data) => {
        this.selectedOrder = data;
        this.isFormOpen = false;
      },
      error: (error) => {
        console.error('View purchase order error:', error);
        this.errorMessage =
          'Unable to load purchase order details.';
      }
    });
  }

  closeDetails(): void {
    this.selectedOrder = null;
  }

  getStatusClass(status: string): string {
    return status.toLowerCase().replace(/\s+/g, '-');
  }

  getTotalOrderValue(): number {
    return this.orders.reduce(
      (total, order) => total + order.totalAmount,
      0
    );
  }

  getPendingOrders(): number {
    return this.orders.filter(
      order => order.status.toLowerCase() === 'pending'
    ).length;
  }
}
