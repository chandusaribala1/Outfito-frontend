import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { AdminService } from '../../core/services/admin.service';
import { Order } from '../../models/order.model';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `<section>
    <header class="admin-heading"><div><span class="eyebrow">Platform fulfilment</span><h1>Orders</h1></div></header>
    @if (error) { <p class="error-message">{{ error }}</p> }
    @if (notice) { <p class="success-message">{{ notice }}</p> }
    <section class="admin-panel">
      <div class="admin-table-wrap"><table class="admin-table">
        <thead><tr><th>Order</th><th>Items</th><th>Customer address</th><th>Payment</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          @for (order of orders; track order.id) {
            <tr><td>#{{ order.id }}<br />{{ order.createdAt | date: 'mediumDate' }}</td>
              <td>@for (item of order.items; track item.id) { <div>{{ item.brand }} · {{ item.name }} × {{ item.quantity }}<br /><small>{{ item.trackingStatus }} · {{ item.trackingStatus === 'DELIVERED' && item.deliveredAt ? 'delivered ' + (item.deliveredAt | date: 'dd MMM y' : 'UTC') : 'expected ' + (item.expectedDeliveryDate | date: 'dd MMM y' : 'UTC') }}</small></div> }</td>
              <td>{{ order.address.fullName }}, {{ order.address.city }} {{ order.address.postalCode }}</td>
              <td>{{ order.paymentStatus }}<br />{{ order.total | currency: 'INR' : 'symbol' : '1.2-2' }}</td>
              <td>{{ order.status }}</td><td>@if (nextStatus(order)) { <button type="button" (click)="advance(order)">Mark {{ nextStatus(order) }}</button> }</td>
            </tr>
          } @empty { @if (!loading) { <tr><td colspan="6">No orders found.</td></tr> } }
        </tbody>
      </table></div>
      @if (loading) { <p class="portal-loading">Loading orders…</p> }
      @if (totalPages > 1) { <div class="admin-actions admin-pagination"><button type="button" [disabled]="page === 0" (click)="load(page - 1)">Previous</button><span>Page {{ page + 1 }} of {{ totalPages }} · {{ totalElements }} orders</span><button type="button" [disabled]="page + 1 >= totalPages" (click)="load(page + 1)">Next</button></div> }
    </section>
  </section>`,
})
export class AdminOrdersComponent implements OnInit {
  private readonly admin = inject(AdminService);
  orders: Order[] = [];
  page = 0;
  totalPages = 0;
  totalElements = 0;
  loading = false;
  error = '';
  notice = '';
  ngOnInit(): void { this.load(); }
  load(page = 0): void {
    this.loading = true;
    this.error = '';
    this.admin.orders(page).subscribe({
      next: (result) => { this.orders = result.content; this.page = result.number; this.totalPages = result.totalPages; this.totalElements = result.totalElements; this.loading = false; },
      error: () => { this.error = 'Could not load platform orders.'; this.loading = false; },
    });
  }
  nextStatus(order: Order): string | null {
    if (order.status.toLowerCase() === 'confirmed') return 'SHIPPED';
    if (order.status.toLowerCase() === 'shipped') return 'DELIVERED';
    return null;
  }
  advance(order: Order): void {
    const status = this.nextStatus(order);
    if (!order.id || !status) return;
    this.admin.updateOrderStatus(Number(order.id), status).subscribe({
      next: () => { this.notice = `Order #${order.id} marked ${status.toLowerCase()}.`; this.load(this.page); },
      error: (error) => (this.error = error.error?.message || 'Could not update order status.'),
    });
  }
}
