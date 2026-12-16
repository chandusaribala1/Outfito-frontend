import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { Product } from '../../models/product.model';
import { DeliveryInformationComponent } from '../../shared/delivery-information.component';
import { StockStatusComponent } from '../../shared/stock-status.component';
import { StockNotificationService } from '../../core/services/stock-notification.service';
import { catchError, distinctUntilChanged, filter, map, merge, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CurrencyPipe, DecimalPipe, RouterLink, DeliveryInformationComponent, StockStatusComponent],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.css',
})
export class ProductDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly productsApi = inject(ProductService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cartApi = inject(CartService);
  private readonly stockNotifications = inject(StockNotificationService);
  product?: Product;
  loading = true;
  selectedSize = '';
  message = '';
  errorMessage = '';
  notificationMessage = '';

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map((params) => params.get('id')),
        filter((id): id is string => id !== null && id.length > 0),
        distinctUntilChanged(),
        switchMap((id) => {
          this.loading = true;
          this.product = undefined;
          this.selectedSize = '';
          this.message = '';
          this.errorMessage = '';
          this.notificationMessage = '';
          return merge(of('route' as const), this.productsApi.inventoryRefresh$).pipe(
            switchMap((reason) =>
              this.productsApi.getProduct(id).pipe(
                map((product) => ({ product, reason })),
                catchError(() => of({ product: null, reason })),
              ),
            ),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(({ product, reason }) => {
        this.loading = false;
        if (product) {
          this.product = product;
          this.errorMessage = '';
        } else if (reason === 'route' || !this.product) {
          this.product = undefined;
          this.errorMessage = 'Product details or inventory could not be loaded. Try browsing the collection.';
        }
      });
  }

  addToCart(): void {
    if (!this.auth.isAuthenticated) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    if (!this.product || !this.selectedSize || this.product.stockQuantity <= 0) {
      this.errorMessage = 'Please choose a size before adding this item.';
      return;
    }
    const product = this.product;
    this.cartApi.add({ productId: product.id, size: this.selectedSize, quantity: 1 }).subscribe({
      next: () => {
        this.message = 'Added to your bag.';
        this.errorMessage = '';
      },
      error: () =>
        (this.errorMessage =
          'Could not add this item. Check that the backend is running on port 8080.'),
    });
  }

  notifyMe(): void {
    if (!this.product) return;
    if (!this.auth.isAuthenticated) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    this.stockNotifications.subscribe(this.product.id).subscribe({
      next: ({ message }) => (this.notificationMessage = message),
      error: (error) => (this.notificationMessage = error.error?.message || 'Could not save notification.'),
    });
  }

  imageError(event: Event): void {
    (event.target as HTMLImageElement).src = '/images/product-fallback.svg';
  }
}
