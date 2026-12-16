import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Product } from '../../models/product.model';
import { CurrencyPipe } from '@angular/common';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { PromoCarouselComponent } from '../../shared/promo-carousel/promo-carousel.component';
import { catchError, map, merge, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CurrencyPipe, ProductCardComponent, PromoCarouselComponent, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  private readonly productsApi = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cartApi = inject(CartService);
  products: Product[] = [];
  message = '';
  loading = true;

  ngOnInit(): void {
    merge(of('initial' as const), this.productsApi.inventoryRefresh$)
      .pipe(
        switchMap((reason) =>
          this.productsApi.getProducts().pipe(
            map((products) => ({ products, reason })),
            catchError(() => of({ products: null, reason })),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(({ products, reason }) => {
        this.loading = false;
        if (products) {
          this.products = products;
          this.message = '';
        } else if (reason === 'initial') {
          this.message =
            'We could not load the collection. Check that the backend is running on port 8080.';
        }
      });
  }

  get trending(): Product[] {
    return this.products.filter((product) => product.featured).slice(0, 4);
  }
  get newArrivals(): Product[] {
    return this.products.filter((product) => product.isNew).slice(0, 4);
  }
  get featured(): Product[] {
    return this.products.filter((product) => product.featured).slice(0, 4);
  }
  get christmasOffers(): Product[] {
    return this.products.filter((product) => product.salePrice < product.price).slice(0, 3);
  }
  categoryImage(category: string): string {
    return (
      this.products.find((product) => product.category === category)?.image ||
      '/images/product-fallback.svg'
    );
  }
  imageError(event: Event): void {
    (event.target as HTMLImageElement).src = '/images/product-fallback.svg';
  }

  addToCart(selection: { product: Product; size: string }): void {
    const { product, size } = selection;
    if (!this.auth.isAuthenticated) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    this.cartApi.add({ productId: product.id, size, quantity: 1 }).subscribe({
      next: () => {
        this.message = `${product.name} added to your bag.`;
        setTimeout(() => (this.message = ''), 2600);
      },
      error: () =>
        (this.message =
          'Could not update your bag. Check that the backend is running on port 8080.'),
    });
  }
}
