import { NotificationService } from '../../core/services/notification.service';
import { AdminPage } from './admin-page';
import { AdminSearchComponent } from './admin-search.component';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../core/services/admin.service';
import { Product } from '../../models/product.model';
import { StockStatusComponent } from '../../shared/stock-status.component';
import { ProductService } from '../../core/services/product.service';
import { DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  standalone: true,
  imports: [AdminSearchComponent, CommonModule, CurrencyPipe, FormsModule, StockStatusComponent],
  template: `<section class="admin-view">
    <header class="admin-heading"><div><span class="eyebrow">Catalogue inventory</span><h1>Products & stock</h1></div>  <app-admin-search hint="Search: ID, product, category, vendor or stock" (search)="list.search($event)" />
    </header>
    <div class="admin-scroll">
    <section class="admin-panel"><div class="admin-table-wrap"><table class="admin-table">
      <thead><tr><th>Product</th><th>Department</th><th>Price</th><th>Stock</th><th>Update</th></tr></thead><tbody>
        @for (product of list.rows; track product.id) {
          <tr><td data-label="Product"><div><strong>{{ product.name }}</strong><br />{{ product.brand }} · {{ product.id }}</div></td><td data-label="Department"><div>{{ product.category }} · {{ product.subcategory }}</div></td><td data-label="Price"><div>{{ product.salePrice | currency: 'INR' : 'symbol' : '1.0-0' }}</div></td><td data-label="Stock"><div><app-stock-status [availableQuantity]="product.stockQuantity" [showQuantity]="true" /></div></td><td data-label="Update"><div><input class="admin-stock-input" type="number" min="0" [ngModel]="drafts.has(product.id) ? drafts.get(product.id) : product.stockQuantity" (ngModelChange)="drafts.set(product.id, $event)" [attr.aria-label]="'Available stock for ' + product.name" /><button type="button" [disabled]="savingId === product.id" (click)="save(product)">Save stock</button></div></td></tr>
        } @empty { @if (!list.loading && !list.loadFailed) { <tr><td colspan="5">No products found.</td></tr> } }
      </tbody></table></div>
      @if (list.loading) { <p class="portal-loading">Loading inventory…</p> }
      @if (list.totalPages > 1) { <div class="admin-actions admin-pagination"><button type="button" [disabled]="list.page === 0" (click)="list.load(list.page - 1)">Previous</button><span>Page {{ list.page + 1 }} of {{ list.totalPages }} · {{ list.totalElements }} products</span><button type="button" [disabled]="list.page + 1 >= list.totalPages" (click)="list.load(list.page + 1)">Next</button></div> }
    </section>
    </div>
  </section>`,
})
export class AdminProductsComponent implements OnInit {
  private readonly notifications = inject(NotificationService);
  private readonly admin = inject(AdminService);
  private readonly productsApi = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);
  readonly list = new AdminPage<Product>((page, term) => this.admin.products(page, 10, term));
  readonly drafts = new Map<Product['id'], number>();
  savingId: Product['id'] | null = null;
  ngOnInit(): void {
    this.list.load();
    this.productsApi.inventoryRefresh$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.list.load());
  }
  save(product: Product): void {
    const stockQuantity = this.drafts.has(product.id) ? this.drafts.get(product.id)! : product.stockQuantity;
    if (!Number.isInteger(stockQuantity) || stockQuantity < 0) { this.notifications.warning('Stock must be a whole number of zero or more.'); return; }
    this.savingId = product.id;
    this.admin.updateProduct({ ...product, stockQuantity }).subscribe({
      next: (updated) => {
        if (this.drafts.get(updated.id) === stockQuantity) this.drafts.delete(updated.id);
        this.list.load();
        this.notifications.success(`${updated.name} inventory updated.`);
        this.savingId = null;
      },
      error: (error) => { this.notifications.error(error.error?.message || 'Could not update stock.'); this.savingId = null; },
    });
  }
}
