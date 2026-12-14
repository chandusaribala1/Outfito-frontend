import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Product } from '../../models/product.model';
import { API_URL } from '../config/api.config';

export interface ProductFilters {
  category?: string;
  subcategory?: string;
  search?: string;
  sort?: string;
}
@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${API_URL}/products`;
  getProducts(filters?: ProductFilters | string): Observable<Product[]> {
    const values = typeof filters === 'string' ? { category: filters } : filters || {};
    let params = new HttpParams();
    Object.entries(values).forEach(([key, value]) => {
      if (value) params = params.set(key, value);
    });
    return this.http.get<Product[]>(this.apiUrl, { params });
  }
  getProduct(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${encodeURIComponent(id)}`);
  }
}
