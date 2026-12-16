import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { auditTime, filter, fromEvent, interval, map, merge, Observable, share } from 'rxjs';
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
  readonly inventoryRefresh$ = merge(
    interval(30_000).pipe(map(() => 'poll' as const)),
    fromEvent(window, 'focus').pipe(map(() => 'focus' as const)),
    fromEvent(document, 'visibilitychange').pipe(
      filter(() => document.visibilityState === 'visible'),
      map(() => 'focus' as const),
    ),
  ).pipe(auditTime(250), share());
  getProducts(filters?: ProductFilters | string): Observable<Product[]> {
    const values = typeof filters === 'string' ? { category: filters } : filters || {};
    let params = new HttpParams();
    Object.entries(values).forEach(([key, value]) => {
      if (value) params = params.set(key, value);
    });
    return this.http.get<Product[]>(this.apiUrl, { params }).pipe(
      map((products) => products.map((product) => this.assertInventory(product))),
    );
  }
  getProduct(id: string): Observable<Product> {
    return this.http
      .get<Product>(`${this.apiUrl}/${encodeURIComponent(id)}`)
      .pipe(map((product) => this.assertInventory(product)));
  }

  private assertInventory(product: Product): Product {
    if (!Number.isSafeInteger(product.stockQuantity) || product.stockQuantity < 0)
      throw new Error(`The inventory response for product ${product.id} is invalid.`);
    return product;
  }
}
