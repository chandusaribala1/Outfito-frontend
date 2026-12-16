import { Component, DestroyRef, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { catchError, combineLatest, debounceTime, map, merge, of, switchMap } from 'rxjs';
import { CartService } from '../../core/services/cart.service';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../models/product.model';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [FormsModule, ProductCardComponent, RouterLink],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css',
})
export class ProductsComponent implements OnInit {
  @ViewChild('productGridScroll') private productGridScroll?: ElementRef<HTMLElement>;
  @ViewChild('filterScroll') private filterScroll?: ElementRef<HTMLElement>;
  private readonly route = inject(ActivatedRoute);
  private readonly productsApi = inject(ProductService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cartApi = inject(CartService);
  private readonly destroyRef = inject(DestroyRef);
  allProducts: Product[] = [];
  category = '';
  subcategory = '';
  searchText = '';
  selectedSize = '';
  maxPrice: number | null = null;
  sortMode = '';
  loading = true;
  errorMessage = '';
  cartMessage = '';
  readonly categories = [
    'Shirts',
    'T-shirts',
    'Jeans',
    'Trousers',
    'Jackets',
    'Shoes',
    'Accessories',
    'Kurtis',
    'Dresses',
    'Tops',
    'Sarees',
    'Footwear',
    'Handbags',
    'Boys Clothing',
    'Girls Clothing',
    'Kids Footwear',
  ];

  get filteredProducts(): Product[] {
    return this.allProducts.filter(
      (product) =>
        (!this.selectedSize || product.sizes.includes(this.selectedSize)) &&
        (this.maxPrice === null || product.salePrice <= this.maxPrice),
    );
  }

  ngOnInit(): void {
    combineLatest([this.route.paramMap, this.route.queryParamMap])
      .pipe(
        debounceTime(120),
        switchMap(([params, query]) => {
          const nextCategory = params.get('name') ?? '';
          const nextSubcategory = query.get('subcategory') ?? '';
          const nextSearchText = query.get('search') ?? '';
          const resetScroll =
            nextCategory !== this.category ||
            nextSubcategory !== this.subcategory ||
            nextSearchText !== this.searchText;
          const scrollPosition = {
            products: this.productGridScroll?.nativeElement.scrollTop ?? 0,
            filters: this.filterScroll?.nativeElement.scrollTop ?? 0,
          };
          if (resetScroll) this.resetListingScroll();
          this.category = nextCategory;
          this.subcategory = nextSubcategory;
          this.searchText = nextSearchText;
          this.sortMode = query.get('sort') ?? '';
          this.loading = true;
          return merge(of('route' as const), this.productsApi.inventoryRefresh$).pipe(
            switchMap((reason) =>
              this.productsApi
                .getProducts({
                  category: this.category || undefined,
                  subcategory: this.subcategory || undefined,
                  search: this.searchText || undefined,
                  sort: this.sortMode || undefined,
                })
                .pipe(
                  map((products) => ({ products, reason, resetScroll, scrollPosition })),
                  catchError(() => of({ products: null, reason, resetScroll, scrollPosition })),
                ),
            ),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ products, reason, resetScroll, scrollPosition }) => {
          this.loading = false;
          if (!products) {
            if (reason === 'route')
              this.errorMessage =
                'Products could not be loaded. Check that the backend is running on port 8080.';
            return;
          }
          this.errorMessage = '';
          this.allProducts = products;
          requestAnimationFrame(() => {
            if (resetScroll) this.resetListingScroll();
            else this.restoreListingScroll(scrollPosition);
          });
        },
        error: () => {
          this.errorMessage =
            'Products could not be loaded. Check that the backend is running on port 8080.';
          this.loading = false;
        },
      });
  }

  private resetListingScroll(): void {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    const container = this.productGridScroll?.nativeElement;
    if (container) container.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    const filters = this.filterScroll?.nativeElement;
    if (filters) filters.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }

  private restoreListingScroll(position: { products: number; filters: number }): void {
    const products = this.productGridScroll?.nativeElement;
    if (products) products.scrollTop = position.products;
    const filters = this.filterScroll?.nativeElement;
    if (filters) filters.scrollTop = position.filters;
  }

  sortProducts(sort: string): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { sort: sort || null },
      queryParamsHandling: 'merge',
    });
  }

  clearFilters(): void {
    this.selectedSize = '';
    this.maxPrice = null;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { subcategory: null },
      queryParamsHandling: 'merge',
    });
  }

  addToCart(selection: { product: Product; size: string }): void {
    const { product, size } = selection;
    if (!this.auth.isAuthenticated) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    this.cartApi.add({ productId: product.id, size, quantity: 1 }).subscribe({
      next: () => {
        this.cartMessage = `${product.name} added to your bag.`;
        setTimeout(() => (this.cartMessage = ''), 2600);
      },
      error: () =>
        (this.cartMessage =
          'Could not add this item. Check that the backend is running on port 8080.'),
    });
  }
}
