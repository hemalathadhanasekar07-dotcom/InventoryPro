
import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';

interface Product {
  id: number;
  name?: string;
  productName?: string;
  currentStock?: number;
  stockQuantity?: number;
}

interface StockTransaction {
  id: number;
  productId: number;
  productName: string;
  transactionType: string;
  quantity: number;
  previousStock: number;
  newStock: number;
  notes: string | null;
  createdAt: string;
}

interface StockSummary {
  totalProducts: number;
  totalStockUnits: number;
  lowStockProducts: number;
  outOfStockProducts: number;
}

@Component({
  selector: 'app-stock-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './stock-transactions.html',
  styleUrl: './stock-transactions.css'
})
export class StockTransactions implements OnInit {

  private apiUrl = 'http://localhost:5168/api';

  products: Product[] = [];
  transactions: StockTransaction[] = [];

  summary: StockSummary = {
    totalProducts: 0,
    totalStockUnits: 0,
    lowStockProducts: 0,
    outOfStockProducts: 0
  };

  transactionType = 'StockIn';
  productId: number | null = null;
  quantity: number | null = null;
  notes = '';

  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.loadProducts();
    this.loadTransactions();
    this.loadSummary();
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  loadProducts(): void {
    this.http.get<Product[]>(`${this.apiUrl}/Products`, {
      headers: this.getHeaders()
    }).subscribe({
      next: (data) => {
        this.products = data;
      },
      error: (error) => {
        console.error('Products loading error:', error);
        this.errorMessage = 'Unable to load products.';
      }
    });
  }

  loadTransactions(): void {
    this.loading = true;

    this.http.get<StockTransaction[]>(
      `${this.apiUrl}/StockTransactions`,
      { headers: this.getHeaders() }
    ).subscribe({
      next: (data) => {
        this.transactions = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Transaction loading error:', error);
        this.errorMessage = 'Unable to load stock transactions.';
        this.loading = false;
      }
    });
  }

  loadSummary(): void {
    this.http.get<StockSummary>(
      `${this.apiUrl}/StockTransactions/Summary`,
      { headers: this.getHeaders() }
    ).subscribe({
      next: (data) => {
        this.summary = data;
      },
      error: (error) => {
        console.error('Summary loading error:', error);
      }
    });
  }

  submitTransaction(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.productId || !this.quantity || this.quantity <= 0) {
      this.errorMessage = 'Please select a product and enter a valid quantity.';
      return;
    }

    const request = {
      productId: this.productId,
      quantity: this.quantity,
      notes: this.notes.trim() || null
    };

    const endpoint = this.transactionType === 'StockIn'
      ? 'StockIn'
      : 'StockOut';

    this.saving = true;

    this.http.post(
      `${this.apiUrl}/StockTransactions/${endpoint}`,
      request,
      { headers: this.getHeaders() }
    ).subscribe({
      next: () => {
        this.successMessage =
          this.transactionType === 'StockIn'
            ? 'Stock added successfully!'
            : 'Stock removed successfully!';

        this.productId = null;
        this.quantity = null;
        this.notes = '';
        this.saving = false;

        this.loadTransactions();
        this.loadSummary();
        this.loadProducts();
      },
      error: (error) => {
        console.error('Stock transaction error:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to complete the stock transaction. Please check the entered details.';

        this.saving = false;
      }
    });
  }

  getProductName(product: Product): string {
    return product.name || product.productName || `Product #${product.id}`;
  }

  getProductStock(product: Product): number | undefined {
    return product.currentStock ?? product.stockQuantity;
  }
}
