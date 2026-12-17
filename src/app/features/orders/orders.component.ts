import { NotificationService } from '../../core/services/notification.service';
import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../models/order.model';
import { businessDateToday } from '../../core/utils/business-date';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css',
})
export class OrdersComponent implements OnInit {
  private readonly notifications = inject(NotificationService);
  private readonly auth = inject(AuthService);
  private readonly orderApi = inject(OrderService);
  orders: Order[] = [];
  loading = false;
  selectedItemId: number | null = null;

  ngOnInit(): void {
    this.auth.restoreSession().subscribe((user) => {
      if (!user) return;
      this.loading = true;
      this.orderApi.getOrders().subscribe({
        next: (orders) => {
          this.orders = orders;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.notifications.error('Your orders could not be loaded.');
        },
      });
    });
  }

  get signedIn(): boolean {
    return this.auth.isAuthenticated;
  }

  canCancel(order: Order): boolean {
    return (
      order.status.toLowerCase() === 'confirmed' &&
      order.items.length > 0 &&
      order.items.every((item) => item.trackingStatus === 'CONFIRMED')
    );
  }

  cancel(order: Order): void {
    this.orderApi.cancelOrder(order.id!).subscribe({
      next: (updated) => {
        this.orders = this.orders.map((item) => (item.id === updated.id ? updated : item));
        this.notifications.success('Order #' + updated.id + ' cancelled.');
      },
      error: error =>
        this.notifications.error(error.error?.message || 'Could not cancel this order.'),
    });
  }

  toggleItem(itemId: number): void {
    this.selectedItemId = this.selectedItemId === itemId ? null : itemId;
  }

  canRequestService(item: Order['items'][number]): boolean {
    if (item.trackingStatus !== 'DELIVERED' || !item.deliveredAt
      || item.returnRequestStatus || item.replacementRequestStatus) return false;
    const delivered = new Date(`${item.deliveredAt}T00:00:00.000Z`);
    const today = new Date(`${businessDateToday()}T00:00:00.000Z`);
    const days = (today.getTime() - delivered.getTime()) / 86_400_000;
    return days >= 0 && days <= 7;
  }

  requestService(order: Order, item: Order['items'][number], type: 'return' | 'replacement'): void {
    if (!this.canRequestService(item)) return;
    const request = type === 'return'
      ? this.orderApi.requestReturn(order.id!, item.id)
      : this.orderApi.requestReplacement(order.id!, item.id);
    request.subscribe({
      next: ({ status }) => {
        if (type === 'return') item.returnRequestStatus = status;
        else item.replacementRequestStatus = status;
        this.notifications.success(`${type === 'return' ? 'Return' : 'Replacement'} requested.`);
      },
      error: (error) => { this.notifications.error(error.error?.message || 'Could not submit this request.'); },
    });
  }
}
