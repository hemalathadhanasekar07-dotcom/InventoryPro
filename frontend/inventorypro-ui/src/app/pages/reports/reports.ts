
import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';

interface Product {
  id: number;
  name: string;
  sku: string;
  unitPrice: number;
  quantityInStock: number;
  minimumStockLevel: number;
  categoryName: string | null;
}

interface StockTransaction {
  id: number;
  productName: string;
  transactionType: string;
  quantity: number;
  previousStock: number;
  newStock: number;
  createdAt: string;
}

interface StockSummary {
  totalProducts: number;
  totalStockUnits: number;
  lowStockProducts: number;
  outOfStockProducts: number;
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './reports.html',
  styleUrl: './reports.css'
})
export class Reports implements OnInit {

  private apiUrl = 'http://localhost:5168/api';

  products: Product[] = [];
  transactions: StockTransaction[] = [];

  summary: StockSummary = {
    totalProducts: 0,
    totalStockUnits: 0,
    lowStockProducts: 0,
    outOfStockProducts: 0
  };

  searchText = '';
  startDate = '';
  endDate = '';

  loading = false;
  errorMessage = '';

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.loadReports();
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  loadReports(): void {
    this.loading = true;
    this.errorMessage = '';

    let completed = 0;

    const finish = () => {
      completed++;
      if (completed === 3) {
        this.loading = false;
      }
    };

    this.http.get<Product[]>(`${this.apiUrl}/Products`, {
      headers: this.getHeaders()
    }).subscribe({
      next: data => {
        this.products = data;
        finish();
      },
      error: error => {
        console.error('Products report error:', error);
        this.errorMessage = 'Unable to load product report.';
        finish();
      }
    });

    this.http.get<StockTransaction[]>(
      `${this.apiUrl}/StockTransactions`,
      { headers: this.getHeaders() }
    ).subscribe({
      next: data => {
        this.transactions = data;
        finish();
      },
      error: error => {
        console.error('Transaction report error:', error);
        this.errorMessage = 'Unable to load transaction report.';
        finish();
      }
    });

    this.http.get<StockSummary>(
      `${this.apiUrl}/StockTransactions/Summary`,
      { headers: this.getHeaders() }
    ).subscribe({
      next: data => {
        this.summary = data;
        finish();
      },
      error: error => {
        console.error('Stock summary error:', error);
        this.errorMessage = 'Unable to load stock summary.';
        finish();
      }
    });
  }

  get totalStockValue(): number {
    return this.products.reduce(
      (total, p) => total + p.unitPrice * p.quantityInStock, 0
    );
  }

  get totalStockIn(): number {
    return this.filteredTransactions
      .filter(t => t.transactionType.toLowerCase() === 'stockin')
      .reduce((total, t) => total + t.quantity, 0);
  }

  get totalStockOut(): number {
    return this.filteredTransactions
      .filter(t => t.transactionType.toLowerCase() === 'stockout')
      .reduce((total, t) => total + t.quantity, 0);
  }

  get filteredTransactions(): StockTransaction[] {
    return this.transactions.filter(t => {
      const date = new Date(t.createdAt);
      const searchMatch =
        t.productName.toLowerCase().includes(this.searchText.toLowerCase());

      const startMatch =
        !this.startDate || date >= new Date(this.startDate + 'T00:00:00');

      const endMatch =
        !this.endDate || date <= new Date(this.endDate + 'T23:59:59');

      return searchMatch && startMatch && endMatch;
    });
  }

  get filteredProducts(): Product[] {
    const search = this.searchText.toLowerCase().trim();

    return this.products.filter(p =>
      p.name.toLowerCase().includes(search) ||
      p.sku.toLowerCase().includes(search) ||
      (p.categoryName || '').toLowerCase().includes(search)
    );
  }

  get lowStockProducts(): Product[] {
    return this.products.filter(p =>
      p.quantityInStock > 0 &&
      p.quantityInStock <= p.minimumStockLevel
    );
  }

  get outOfStockProducts(): Product[] {
    return this.products.filter(p => p.quantityInStock === 0);
  }

  getStatus(product: Product): string {
    if (product.quantityInStock === 0) return 'Out of Stock';
    if (product.quantityInStock <= product.minimumStockLevel) return 'Low Stock';
    return 'In Stock';
  }

  exportTransactions(): void {
    const headers = [
      'Product',
      'Transaction Type',
      'Quantity',
      'Previous Stock',
      'New Stock',
      'Date'
    ];

    const rows = this.filteredTransactions.map(t => [
      t.productName,
      t.transactionType,
      t.quantity,
      t.previousStock,
      t.newStock,
      t.createdAt
    ]);

    const csv = [headers, ...rows]
      .map(row => row.map(value =>
        `"${String(value ?? '').replace(/"/g, '""')}"`
      ).join(','))
      .join('\n');

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'InventoryPro-Stock-Transactions.csv';
    link.click();

    URL.revokeObjectURL(url);
  }
}
