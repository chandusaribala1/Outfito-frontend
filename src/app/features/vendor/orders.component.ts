import { NotificationService } from '../../core/services/notification.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProductService } from '../../core/services/product.service';
import { VendorOrder, VendorOrderItem, VendorOrderPage, VendorService } from '../../core/services/vendor.service';
import { TableAction, TableActionsComponent } from '../../shared/table-actions.component';
import { StockStatusComponent } from '../../shared/stock-status.component';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, TableActionsComponent, StockStatusComponent],
  template: `<section>
    <header class="vendor-heading">
      <div>
        <span class="eyebrow">Fulfilment</span>
        <h1>Orders</h1>
      </div>
      <div class="vendor-actions"><button type="button" (click)="load(page)">Refresh orders &amp; stock</button></div>
    </header>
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
                <th>Current stock</th>
                <th>Tracking / service requests</th>
                <th>Expected delivery</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              @for (item of order.items; track item.id) {
                <tr>
                  <td>{{ item.brand }} · {{ item.name }}</td>
                  <td>{{ item.size }} / {{ item.quantity }}</td>
                  <td>@if (item.currentStock !== null) { {{ item.currentStock }}<br /><app-stock-status [availableQuantity]="item.currentStock" /> } @else { — }</td>
                  <td>{{ item.trackingStatus }}<br />Return: {{ item.returnRequestStatus || '—' }}<br />Replacement: {{ item.replacementRequestStatus || '—' }}</td>
                  <td>@if (item.trackingStatus === 'DELIVERED' && item.deliveredAt) { Delivered {{ item.deliveredAt | date: 'dd MMM y' : 'UTC' }} } @else { <input type="date" [(ngModel)]="item.expectedDeliveryDate" /><button type="button" (click)="saveDeliveryDate(order, item)">Save</button> }</td>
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
      @if (!loadFailed) {
        <div class="vendor-panel"><p>No orders received yet.</p></div>
      }
    }
    @if (totalPages > 1) {
      <div class="vendor-actions"><button type="button" [disabled]="page === 0" (click)="load(page - 1)">Previous</button><span>Page {{ page + 1 }} of {{ totalPages }}</span><button type="button" [disabled]="page + 1 >= totalPages" (click)="load(page + 1)">Next</button></div>
    }
  </section>`,
})
export class VendorOrdersComponent implements OnInit {
  private readonly notifications = inject(NotificationService);
  private readonly api = inject(VendorService);
  private readonly products = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);
  orders: VendorOrder[] = [];
  loadFailed = false;
  page = 0;
  totalPages = 0;
  ngOnInit(): void {
    this.load();
    this.products.inventoryRefresh$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.load(this.page));
  }
  load(page = 0): void {
    this.api.orders(page).subscribe({
      next: (data: VendorOrderPage) => {
        this.orders = data.content;
        this.page = data.number;
        this.totalPages = data.totalPages;
        this.loadFailed = false;
      },
      error: () => {
        if (!this.loadFailed) this.notifications.error('Could not load your orders.');
        this.loadFailed = true;
      },
    });
  }
  trackingActions(item: VendorOrderItem): TableAction[] {
    if (item.trackingStatus === 'CONFIRMED') return [{ key: 'SHIPPED', label: 'Mark Shipped' }];
    if (item.trackingStatus === 'SHIPPED') return [{ key: 'DELIVERED', label: 'Mark Delivered' }];
    return [];
  }
  track(order: VendorOrder, item: VendorOrderItem, status: string): void {
    this.api.updateTracking(order.id, item.id, status).subscribe({
      next: () => {
        this.notifications.success(`Item marked ${status.toLowerCase()}.`);
        this.load(this.page);
      },
      error: (error) => this.notifications.error(error.error?.message || 'Could not update tracking status.'),
    });
  }
  saveDeliveryDate(order: VendorOrder, item: VendorOrderItem): void {
    if (!item.expectedDeliveryDate) return;
    this.api.updateExpectedDelivery(order.id, item.id, item.expectedDeliveryDate).subscribe({
      next: () => { this.notifications.success('Expected delivery date updated.'); this.load(this.page); },
      error: (error) => this.notifications.error(error.error?.message || 'Could not update delivery date.'),
    });
  }
}
