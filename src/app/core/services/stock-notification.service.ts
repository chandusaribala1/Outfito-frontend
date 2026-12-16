import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class StockNotificationService {
  private readonly http = inject(HttpClient);
  subscribe(productId: string | number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${API_URL}/products/${encodeURIComponent(productId)}/stock-notifications`, {},
    );
  }
  unread(): Observable<StockAvailabilityNotification[]> {
    return this.http.get<StockAvailabilityNotification[]>(`${API_URL}/stock-notifications`);
  }
  markRead(id: number): Observable<void> {
    return this.http.patch<void>(`${API_URL}/stock-notifications/${id}/read`, {});
  }
}

export interface StockAvailabilityNotification {
  id: number;
  productId: string;
  productName: string;
  notifiedAt: string;
}
