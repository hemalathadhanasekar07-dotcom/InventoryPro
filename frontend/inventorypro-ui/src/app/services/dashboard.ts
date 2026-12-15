
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

import { DashboardSummary } from '../models/dashboard-summary';
import { RecentStockTransaction } from '../models/recent-stock-transaction';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:5168/api/Dashboard';

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  getSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(
      `${this.apiUrl}/Summary`,
      { headers: this.getHeaders() }
    );
  }

  getRecentTransactions(): Observable<RecentStockTransaction[]> {
    return this.http.get<RecentStockTransaction[]>(
      `${this.apiUrl}/RecentTransactions`,
      { headers: this.getHeaders() }
    );
  }
}
