
import { Component, inject } from '@angular/core';

import {
  Router,
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css'
})
export class MainLayout {

  private router = inject(Router);

  fullName = localStorage.getItem('fullName') || 'User';
  role = localStorage.getItem('role') || 'Staff';

  getPageTitle(): string {

    if (this.router.url.includes('/categories')) {
      return 'Categories';
    }

    if (this.router.url.includes('/products')) {
      return 'Products';
    }

    if (this.router.url.includes('/suppliers')) {
      return 'Suppliers';
    }

    if (this.router.url.includes('/purchase-orders')) {
      return 'Purchase Orders';
    }

    if (this.router.url.includes('/stock-transactions')) {
      return 'Stock Transactions';
    }

    if (this.router.url.includes('/users')) {
      return 'Users Management';
    }

    if (this.router.url.includes('/reports')) {
      return 'Reports & Analytics';
    }

    return 'Dashboard';
  }

  logout(): void {

    localStorage.removeItem('token');
    localStorage.removeItem('email');
    localStorage.removeItem('fullName');
    localStorage.removeItem('role');

    this.router.navigate(['/login']);
  }
}
