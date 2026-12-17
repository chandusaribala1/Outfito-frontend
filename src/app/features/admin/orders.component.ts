import { NotificationService } from '../../core/services/notification.service';
import { AdminPage } from './admin-page';
import { AdminSearchComponent } from './admin-search.component';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { AdminService } from '../../core/services/admin.service';
import { Order } from '../../models/order.model';

@Component({
  standalone: true,
  imports: [AdminSearchComponent, CommonModule],
  template: `<section class="admin-view">
    <header class="admin-heading"><div><span class="eyebrow">Platform fulfilment</span><h1>Orders</h1></div>  <app-admin-search hint="Search: ID, customer, email, product or status" (search)="list.search($event)" />
    </header>
    <div class="admin-scroll">
    <section class="admin-panel">
      <div class="admin-table-wrap"><table class="admin-table">
        <thead><tr><th>Order</th><th>Items</th><th>Customer address</th><th>Payment</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          @for (order of list.rows; track order.id) {
            <tr><td data-label="Order"><div>#{{ order.id }}<br />{{ order.createdAt | date: 'mediumDate' }}</div></td>
              <td data-label="Items"><div>@for (item of order.items; track item.id) { <div>{{ item.brand }} · {{ item.name }} × {{ item.quantity }}<br /><small>{{ item.trackingStatus }} · {{ item.trackingStatus === 'DELIVERED' && item.deliveredAt ? 'delivered ' + (item.deliveredAt | date: 'dd MMM y' : 'UTC') : 'expected ' + (item.expectedDeliveryDate | date: 'dd MMM y' : 'UTC') }}</small></div> }</div></td>
              <td data-label="Customer address"><div>{{ order.address.fullName }}, {{ order.address.city }} {{ order.address.postalCode }}</div></td>
              <td data-label="Payment"><div>{{ order.paymentStatus }}<br />{{ order.total | currency: 'INR' : 'symbol' : '1.2-2' }}</div></td>
              <td data-label="Status"><div>{{ order.status }}</div></td><td data-label="Action"><div>@if (nextStatus(order)) { <button type="button" (click)="advance(order)">Mark {{ nextStatus(order) }}</button> }</div></td>
            </tr>
          } @empty { @if (!list.loading && !list.loadFailed) { <tr><td colspan="6">No orders found.</td></tr> } }
        </tbody>
      </table></div>
      @if (list.loading) { <p class="portal-loading">Loading orders…</p> }
      @if (list.totalPages > 1) { <div class="admin-actions admin-pagination"><button type="button" [disabled]="list.page === 0" (click)="list.load(list.page - 1)">Previous</button><span>Page {{ list.page + 1 }} of {{ list.totalPages }} · {{ list.totalElements }} orders</span><button type="button" [disabled]="list.page + 1 >= list.totalPages" (click)="list.load(list.page + 1)">Next</button></div> }
    </section>
    </div>
  </section>`,
})
export class AdminOrdersComponent implements OnInit {
  private readonly notifications = inject(NotificationService);
  private readonly admin = inject(AdminService);
  readonly list = new AdminPage<Order>((page, term) => this.admin.orders(page, 10, term));
  ngOnInit(): void { this.list.load(); }
  nextStatus(order: Order): string | null {
    if (order.status.toLowerCase() === 'confirmed') return 'SHIPPED';
    if (order.status.toLowerCase() === 'shipped') return 'DELIVERED';
    return null;
  }
  advance(order: Order): void {
    const status = this.nextStatus(order);
    if (!order.id || !status) return;
    this.admin.updateOrderStatus(Number(order.id), status).subscribe({
      next: () => { this.notifications.success(`Order #${order.id} marked ${status.toLowerCase()}.`); this.list.load(); },
      error: (error) => this.notifications.error(error.error?.message || 'Could not update order status.'),
    });
  }
}
