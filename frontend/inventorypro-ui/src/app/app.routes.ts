
import { Routes } from '@angular/router';

import { Login } from './pages/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { Categories } from './pages/categories/categories';
import { Products } from './pages/products/products';
import { Suppliers } from './pages/suppliers/suppliers';
import { PurchaseOrders } from './pages/purchase-orders/purchase-orders';
import { MainLayout } from './layout/main-layout/main-layout';
import { StockTransactions } from './pages/stock-transactions/stock-transactions';
import { Users } from './pages/users/users';
import { Reports } from './pages/reports/reports';
export const routes: Routes = [
  {
    path: 'login',
    component: Login
  },
  {
    path: 'stock-transactions',
    component: StockTransactions
  },
  {
    path: '',
    component: MainLayout,
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'categories', component: Categories },
      { path: 'products', component: Products },
      { path: 'suppliers', component: Suppliers },
      { path: 'purchase-orders', component: PurchaseOrders },
      { path: 'stock-transactions', component: StockTransactions },
      { path: 'users', component: Users },
      { path: 'reports', component: Reports }
    ]
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
