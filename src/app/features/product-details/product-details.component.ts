import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CurrencyPipe, DecimalPipe, RouterLink],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.css',
})
export class ProductDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productsApi = inject(ProductService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cartApi = inject(CartService);
  product?: Product;
  selectedSize = '';
  message = '';
  errorMessage = '';

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.productsApi.getProduct(id).subscribe({
      next: (product) => (this.product = product),
      error: () =>
        (this.errorMessage = 'This product could not be found. Try browsing the collection.'),
    });
  }

  addToCart(): void {
    if (!this.auth.isAuthenticated) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    if (!this.product || !this.selectedSize) {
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

  imageError(event: Event): void {
    (event.target as HTMLImageElement).src = '/images/product-fallback.svg';
  }
}
