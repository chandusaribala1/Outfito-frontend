import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DeliveryAddress, Order } from '../../models/order.model';
import { API_URL } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${API_URL}/orders`;
  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.apiUrl);
  }
  getOrder(id: string | number): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/${id}`);
  }
  placeOrder(address: DeliveryAddress): Observable<Order> {
    return this.http.post<Order>(this.apiUrl, { address });
  }
  cancelOrder(id: string | number): Observable<Order> {
    return this.http.put<Order>(`${this.apiUrl}/${id}/cancel`, {});
  }
  requestReturn(orderId: string | number, itemId: number) {
    return this.http.post<{ status: string }>(`${this.apiUrl}/${orderId}/items/${itemId}/return`, {});
  }
  requestReplacement(orderId: string | number, itemId: number) {
    return this.http.post<{ status: string }>(`${this.apiUrl}/${orderId}/items/${itemId}/replacement`, {});
  }
}
