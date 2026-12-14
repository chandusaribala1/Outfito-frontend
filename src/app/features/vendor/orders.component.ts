import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { VendorOrder, VendorOrderItem, VendorService } from '../../core/services/vendor.service';
import { TableAction, TableActionsComponent } from '../../shared/table-actions.component';

@Component({
  standalone: true,
  imports: [CommonModule, TableActionsComponent],
  template: `<section>
    <header class="vendor-heading">
      <div>
        <span class="eyebrow">Fulfilment</span>
        <h1>Orders</h1>
      </div>
    </header>
    @if (error) {
      <p class="error-message">{{ error }}</p>
    }
    @if (notice) {
      <p class="success-message">{{ notice }}</p>
    }
    @for (order of orders; track order.id) {
      <article class="vendor-panel vendor-order">
        <header>
          <strong>Order #{{ order.id }}</strong
          ><span>{{ order.createdAt | date: 'mediumDate' }} · {{ order.status }}</span>
        </header>
        <p>
          Deliver to {{ order.address.fullName }}, {{ order.address.addressLine }},
          {{ order.address.city }} {{ order.address.postalCode }} · {{ order.address.mobile }}
        </p>
        <div class="vendor-table-wrap">
          <table class="vendor-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Size / Qty</th>
                <th>Tracking</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              @for (item of order.items; track item.id) {
                <tr>
                  <td>{{ item.brand }} · {{ item.name }}</td>
                  <td>{{ item.size }} / {{ item.quantity }}</td>
                  <td>{{ item.trackingStatus }}</td>
                  <td>
                    <app-table-actions
                      [actions]="trackingActions(item)"
                      (selected)="track(order, item, $event)"
                    />
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <strong>Items sales: {{ order.salesAmount | currency: 'INR' : 'symbol' : '1.2-2' }}</strong>
      </article>
    } @empty {
      @if (!error) {
        <div class="vendor-panel"><p>No orders received yet.</p></div>
      }
    }
  </section>`,
})
export class VendorOrdersComponent implements OnInit {
  private readonly api = inject(VendorService);
  orders: VendorOrder[] = [];
  error = '';
  notice = '';
  ngOnInit(): void {
    this.load();
  }
  load(): void {
    this.api.orders().subscribe({
      next: (data) => {
        this.orders = data;
        this.error = '';
      },
      error: () => (this.error = 'Could not load your orders.'),
    });
  }
  trackingActions(item: VendorOrderItem): TableAction[] {
    if (item.trackingStatus === 'CONFIRMED') return [{ key: 'SHIPPED', label: 'Mark Shipped' }];
    if (item.trackingStatus === 'SHIPPED') return [{ key: 'DELIVERED', label: 'Mark Delivered' }];
    return [];
  }
  track(order: VendorOrder, item: VendorOrderItem, status: string): void {
    this.error = '';
    this.notice = '';
    this.api.updateTracking(order.id, item.id, status).subscribe({
      next: () => {
        this.notice = `Item marked ${status.toLowerCase()}.`;
        this.load();
      },
      error: (error) => (this.error = error.error?.message || 'Could not update tracking status.'),
    });
  }
}
