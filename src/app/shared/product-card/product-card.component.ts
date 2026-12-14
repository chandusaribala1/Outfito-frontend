import {
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Product } from '../../models/product.model';
import { DiscountPipe } from '../pipes/discount.pipe';
import { WishlistService } from '../../core/services/wishlist.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CurrencyPipe, DiscountPipe, FormsModule, RouterLink],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.css',
})
export class ProductCardComponent implements OnChanges, OnInit {
  private readonly wishlist = inject(WishlistService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  @Input({ required: true }) product!: Product;
  @Output() addToCart = new EventEmitter<{ product: Product; size: string }>();
  selectedSize = '';
  wishlisted = false;

  ngOnInit(): void {
    this.wishlist.savedProducts$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((products) => {
      if (this.product) this.wishlisted = products.some((item) => item.id === this.product.id);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['product']) {
      this.selectedSize = '';
      this.wishlisted = this.wishlist.hasProduct(this.product.id);
    }
  }

  add(): void {
    if (this.selectedSize) this.addToCart.emit({ product: this.product, size: this.selectedSize });
  }

  toggleWishlist(): void {
    if (!this.auth.isAuthenticated) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    this.wishlist.toggle(this.product).subscribe({
      next: () => (this.wishlisted = this.wishlist.hasProduct(this.product.id)),
    });
  }

  imageError(event: Event): void {
    (event.target as HTMLImageElement).src = '/images/product-fallback.svg';
  }
}
