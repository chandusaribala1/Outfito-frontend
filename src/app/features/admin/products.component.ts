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
  imports: [CommonModule, CurrencyPipe, FormsModule, StockStatusComponent],
  template: `<section>
    <header class="admin-heading"><div><span class="eyebrow">Catalogue inventory</span><h1>Products & stock</h1></div></header>
    @if (error) { <p class="error-message">{{ error }}</p> }
    @if (notice) { <p class="success-message">{{ notice }}</p> }
    <section class="admin-panel"><div class="admin-table-wrap"><table class="admin-table">
      <thead><tr><th>Product</th><th>Department</th><th>Price</th><th>Stock</th><th>Update</th></tr></thead><tbody>
        @for (product of visibleProducts; track product.id) {
          <tr><td><strong>{{ product.name }}</strong><br />{{ product.brand }} · {{ product.id }}</td><td>{{ product.category }} · {{ product.subcategory }}</td><td>{{ product.salePrice | currency: 'INR' : 'symbol' : '1.0-0' }}</td><td><app-stock-status [availableQuantity]="product.stockQuantity" [showQuantity]="true" /></td><td><input class="admin-stock-input" type="number" min="0" [(ngModel)]="product.stockQuantity" (ngModelChange)="markStockDirty(product.id)" [attr.aria-label]="'Available stock for ' + product.name" /><button type="button" [disabled]="savingId === product.id" (click)="save(product)">Save stock</button></td></tr>
        } @empty { @if (!loading) { <tr><td colspan="5">No products found.</td></tr> } }
      </tbody></table></div>
      @if (loading) { <p class="portal-loading">Loading inventory…</p> }
      @if (totalPages > 1) { <div class="admin-actions admin-pagination"><button type="button" [disabled]="page === 0" (click)="page = page - 1">Previous</button><span>Page {{ page + 1 }} of {{ totalPages }} · {{ products.length }} products</span><button type="button" [disabled]="page + 1 >= totalPages" (click)="page = page + 1">Next</button></div> }
    </section>
  </section>`,
})
export class AdminProductsComponent implements OnInit {
  private readonly admin = inject(AdminService);
  private readonly productsApi = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);
  products: Product[] = [];
  private readonly dirtyStockIds = new Set<string | number>();
  page = 0;
  readonly pageSize = 10;
  loading = false;
  savingId: string | number | null = null;
  error = '';
  notice = '';
  get totalPages(): number { return Math.ceil(this.products.length / this.pageSize); }
  get visibleProducts(): Product[] { return this.products.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize); }
  ngOnInit(): void {
    this.load();
    this.productsApi.inventoryRefresh$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.load());
  }
  load(): void {
    this.loading = true;
    this.admin.products().subscribe({
      next: (products) => {
        const pendingValues = new Map(
          this.products
            .filter((product) => this.dirtyStockIds.has(product.id))
            .map((product) => [product.id, product.stockQuantity]),
        );
        this.products = products.map((product) =>
          pendingValues.has(product.id)
            ? { ...product, stockQuantity: pendingValues.get(product.id)! }
            : product,
        );
        this.page = Math.min(this.page, Math.max(0, this.totalPages - 1));
        this.loading = false;
        this.error = '';
      },
      error: () => { this.error = 'Could not load catalogue inventory.'; this.loading = false; },
    });
  }
  markStockDirty(id: string | number): void { this.dirtyStockIds.add(id); }
  save(product: Product): void {
    if (!Number.isInteger(product.stockQuantity) || product.stockQuantity < 0) { this.error = 'Stock must be a whole number of zero or more.'; return; }
    this.savingId = product.id;
    this.error = '';
    this.admin.updateProduct(product).subscribe({
      next: (updated) => {
        this.dirtyStockIds.delete(updated.id);
        this.products = this.products.map((item) => item.id === updated.id ? updated : item);
        this.notice = `${updated.name} inventory updated.`;
        this.savingId = null;
      },
      error: (error) => { this.error = error.error?.message || 'Could not update stock.'; this.savingId = null; },
    });
  }
}
