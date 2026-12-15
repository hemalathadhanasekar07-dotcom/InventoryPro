
import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { NgIf, NgFor, DatePipe } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { DashboardService } from '../../services/dashboard';
import { DashboardSummary } from '../../models/dashboard-summary';
import { RecentStockTransaction } from '../../models/recent-stock-transaction';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    NgIf,
    NgFor,
    DatePipe,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  private dashboardService = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);

  fullName = localStorage.getItem('fullName') || 'User';
  role = localStorage.getItem('role') || 'Staff';

  summary?: DashboardSummary;
  recentTransactions: RecentStockTransaction[] = [];
  errorMessage = '';

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {

    this.dashboardService.getSummary().subscribe({
      next: (data) => {
        this.summary = data;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Dashboard summary error:', error);
        this.errorMessage = 'Unable to load dashboard statistics.';
        this.cdr.markForCheck();
      }
    });

    this.dashboardService.getRecentTransactions().subscribe({
      next: (data) => {
        this.recentTransactions = data;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Recent transactions error:', error);
        this.cdr.markForCheck();
      }
    });

  }

}
