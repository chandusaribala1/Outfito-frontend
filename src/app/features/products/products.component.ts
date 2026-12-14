import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { combineLatest, switchMap } from 'rxjs';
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
        switchMap(([params, query]) => {
          this.category = params.get('name') ?? '';
          this.subcategory = query.get('subcategory') ?? '';
          this.searchText = query.get('search') ?? '';
          this.sortMode = query.get('sort') ?? '';
          this.loading = true;
          return this.productsApi.getProducts({
            category: this.category || undefined,
            subcategory: this.subcategory || undefined,
            search: this.searchText || undefined,
            sort: this.sortMode || undefined,
          });
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (products) => {
          this.allProducts = products;
          this.loading = false;
        },
        error: () => {
          this.errorMessage =
            'Products could not be loaded. Check that the backend is running on port 8080.';
          this.loading = false;
        },
      });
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
