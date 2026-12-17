import { NotificationService } from './notification.service';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, map, Observable, tap } from 'rxjs';
import { AddCartItem, CartItem } from '../../models/cart.model';
import { API_URL } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly notifications = inject(NotificationService);
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${API_URL}/cart`;
  private readonly itemsSubject = new BehaviorSubject<CartItem[]>([]);
  readonly items$ = this.itemsSubject.asObservable();
  readonly count$ = this.items$.pipe(
    map((items) => items.reduce((total, item) => total + item.quantity, 0)),
  );
  getItems(): Observable<CartItem[]> {
    return this.http
      .get<CartItem[]>(this.apiUrl)
      .pipe(tap((items) => this.itemsSubject.next(items)));
  }
  load(): void {
    this.getItems().subscribe({
      error: () => {
        this.clearLocal();
        this.notifications.error('Could not load your bag.');
      },
    });
  }
  clearLocal(): void {
    this.itemsSubject.next([]);
  }
  addToBag(item: AddCartItem): void {
    this.add(item).subscribe({
      next: saved => this.notifications.success(saved.name + ' added to your bag.'),
      error: error => this.notifications.error(error.error?.message || 'Could not add this item to your bag.'),
    });
  }

  add(item: AddCartItem): Observable<CartItem> {
    return this.http
      .post<CartItem>(this.apiUrl, item)
      .pipe(
        tap((saved) =>
          this.itemsSubject.next([
            ...this.itemsSubject.value.filter((row) => row.id !== saved.id),
            saved,
          ]),
        ),
      );
  }
  updateQuantity(item: CartItem, quantity: number): Observable<CartItem> {
    return this.http
      .patch<CartItem>(`${this.apiUrl}/${item.id}`, { quantity })
      .pipe(
        tap((updated) =>
          this.itemsSubject.next(
            this.itemsSubject.value.map((row) => (row.id === updated.id ? updated : row)),
          ),
        ),
      );
  }
  remove(item: CartItem): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/${item.id}`)
      .pipe(
        tap(() =>
          this.itemsSubject.next(this.itemsSubject.value.filter((row) => row.id !== item.id)),
        ),
      );
  }
  clear(): Observable<void> {
    return this.http.delete<void>(this.apiUrl).pipe(tap(() => this.clearLocal()));
  }
}
