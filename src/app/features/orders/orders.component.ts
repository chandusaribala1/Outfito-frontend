import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../models/order.model';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css',
})
export class OrdersComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly orderApi = inject(OrderService);
  orders: Order[] = [];
  loading = false;
  errorMessage = '';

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
          this.errorMessage = 'Your orders could not be loaded.';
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
      next: (updated) =>
        (this.orders = this.orders.map((item) => (item.id === updated.id ? updated : item))),
      error: () =>
        (this.errorMessage = 'This order cannot be cancelled after an item has shipped.'),
    });
  }
}
