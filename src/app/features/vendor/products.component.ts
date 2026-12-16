import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { VendorProduct, VendorService } from '../../core/services/vendor.service';
import { ActionButtonComponent } from '../../shared/action-button.component';
import { TableAction, TableActionsComponent } from '../../shared/table-actions.component';
import { StockStatusComponent } from '../../shared/stock-status.component';
import { ProductService } from '../../core/services/product.service';

@Component({
  standalone: true,
  imports: [CommonModule, ActionButtonComponent, TableActionsComponent, StockStatusComponent],
  template: `<section>
    <header class="vendor-heading">
      <div>
        <span class="eyebrow">Your catalogue</span>
        <h1>My Products</h1>
      </div>
      <app-action-button label="Add Product" variant="primary-button" (clicked)="addProduct()" />
    </header>
    @if (notice) {
      <p class="success-message">{{ notice }}</p>
    }
    @if (error) {
      <p class="error-message">{{ error }}</p>
    }
    <section class="vendor-panel">
      <div class="vendor-table-wrap">
        <table class="vendor-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Sale price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (product of products; track product.id) {
              <tr>
                <td>
                  <strong>{{ product.name }}</strong
                  ><br />{{ product.brand }} · {{ product.category }} / {{ product.subcategory
                  }}<br />{{ product.id }}
                </td>
                <td>{{ product.price | currency: 'INR' : 'symbol' : '1.2-2' }}</td>
                <td>{{ product.salePrice | currency: 'INR' : 'symbol' : '1.2-2' }}</td>
                <td>{{ product.stockQuantity }}<br /><app-stock-status [availableQuantity]="product.stockQuantity" [showQuantity]="false" /></td>
                <td>
                  <app-table-actions
                    [actions]="productActions"
                    (selected)="productAction(product, $event)"
                  />
                </td>
              </tr>
            } @empty {
              @if (!error) {
                <tr>
                  <td colspan="5">You have not added any products.</td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>
    </section>
  </section>`,
})
export class VendorProductsComponent implements OnInit {
  private readonly api = inject(VendorService);
  private readonly productsApi = inject(ProductService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  products: VendorProduct[] = [];
  error = '';
  notice = '';
  readonly productActions: TableAction[] = [
    { key: 'edit', label: 'Edit' },
    { key: 'delete', label: 'Delete' },
  ];
  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => (this.notice = params.get('message') || ''));
    this.load();
    this.productsApi.inventoryRefresh$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.load());
  }
  load(): void {
    this.api.products().subscribe({
      next: (data) => {
        this.products = data;
        this.error = '';
      },
      error: () => (this.error = 'Could not load your products.'),
    });
  }
  addProduct(): void {
    this.router.navigate(['/vendor/products/new']);
  }
  productAction(product: VendorProduct, action: string): void {
    if (action === 'edit') this.router.navigate(['/vendor/products', product.id, 'edit']);
    if (action === 'delete') this.remove(product);
  }
  private remove(product: VendorProduct): void {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    this.error = '';
    this.notice = '';
    this.api.deleteProduct(product.id).subscribe({
      next: () => {
        this.notice = 'Product deleted.';
        this.load();
      },
      error: (error) => (this.error = error.error?.message || 'Could not delete this product.'),
    });
  }
}
