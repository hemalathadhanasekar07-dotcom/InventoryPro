
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Supplier,
  CreateSupplierRequest,
  UpdateSupplierRequest
} from '../models/supplier';

@Injectable({
  providedIn: 'root'
})
export class SupplierService {

  private apiUrl = 'http://localhost:5168/api/Suppliers';

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  getSuppliers(): Observable<Supplier[]> {
    return this.http.get<Supplier[]>(
      this.apiUrl,
      { headers: this.getHeaders() }
    );
  }

  getSupplierById(id: number): Observable<Supplier> {
    return this.http.get<Supplier>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }

  createSupplier(data: CreateSupplierRequest): Observable<Supplier> {
    return this.http.post<Supplier>(
      this.apiUrl,
      data,
      { headers: this.getHeaders() }
    );
  }

  updateSupplier(
    id: number,
    data: UpdateSupplierRequest
  ): Observable<void> {
    return this.http.put<void>(
      `${this.apiUrl}/${id}`,
      data,
      { headers: this.getHeaders() }
    );
  }

  deleteSupplier(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }
}
