
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Product,
  ProductRequest,
  ProductImageUploadResponse
} from '../models/product';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl = 'http://localhost:5168/api/Products';

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // Get all products
  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(
      this.apiUrl,
      { headers: this.getHeaders() }
    );
  }

  // Get product by ID
  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }

  // Create product
  createProduct(data: ProductRequest): Observable<Product> {
    return this.http.post<Product>(
      this.apiUrl,
      data,
      { headers: this.getHeaders() }
    );
  }

  // Update product
  updateProduct(id: number, data: ProductRequest): Observable<void> {
    return this.http.put<void>(
      `${this.apiUrl}/${id}`,
      data,
      { headers: this.getHeaders() }
    );
  }

  // Delete product
  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }

  // Upload product image
  uploadProductImage(
    file: File
  ): Observable<ProductImageUploadResponse> {

    const formData = new FormData();
    formData.append('image', file);

    return this.http.post<ProductImageUploadResponse>(
      'http://localhost:5168/api/ProductImages/Upload',
      formData,
      { headers: this.getHeaders() }
    );
  }
}
