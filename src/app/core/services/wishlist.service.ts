import { NotificationService } from './notification.service';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, Observable, switchMap, tap } from 'rxjs';
import { Product } from '../../models/product.model';
import { API_URL } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly notifications = inject(NotificationService);
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${API_URL}/wishlist`;
  private readonly savedSubject = new BehaviorSubject<Product[]>([]);
  readonly savedProducts$ = this.savedSubject.asObservable();
  hasProduct(id: string | number): boolean {
    return this.savedSubject.value.some((product) => product.id === id);
  }
  load(): void {
    this.getSavedProducts().subscribe({
      error: () => {
        this.clearLocal();
        this.notifications.error('Could not load your wishlist.');
      },
    });
  }
  clearLocal(): void {
    this.savedSubject.next([]);
  }
  toggle(product: Product): Observable<Product[]> {
    if (this.hasProduct(product.id)) {
      return this.http
        .delete<void>(`${this.apiUrl}/${product.id}`)
        .pipe(switchMap(() => this.getSavedProducts()));
    }
    return this.http
      .post<Product>(`${this.apiUrl}/${product.id}`, {})
      .pipe(switchMap(() => this.getSavedProducts()));
  }
  private getSavedProducts(): Observable<Product[]> {
    return this.http
      .get<Product[]>(this.apiUrl)
      .pipe(tap((products) => this.savedSubject.next(products)));
  }
}
