import { NotificationService } from '../../core/services/notification.service';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { CartItem } from '../../models/cart.model';
import { StockStatusComponent } from '../../shared/stock-status.component';
import { ProductService } from '../../core/services/product.service';
import { catchError, map, merge, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, StockStatusComponent],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css',
})
export class CartComponent implements OnInit {
  private readonly notifications = inject(NotificationService);
  private readonly cartApi = inject(CartService);
  private readonly productsApi = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly auth = inject(AuthService);
  items: CartItem[] = [];
  loading = true;

  get authenticated(): boolean {
    return this.auth.isAuthenticated;
  }

  ngOnInit(): void {
    if (!this.authenticated) {
      this.loading = false;
      return;
    }
    merge(of('initial' as const), this.productsApi.inventoryRefresh$)
      .pipe(
        switchMap((reason) =>
          this.cartApi.getItems().pipe(
            map((items) => ({ items, reason })),
            catchError(() => of({ items: null, reason })),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(({ items, reason }) => {
        this.loading = false;
        if (items) {
          this.items = items;
        } else if (reason === 'initial') {
          this.notifications.error('Could not load your bag.');
        }
      });
  }

  get itemCount(): number {
    return this.items.reduce((count, item) => count + item.quantity, 0);
  }
  get subtotal(): number {
    return this.items.reduce((total, item) => total + item.salePrice * item.quantity, 0);
  }
  get shipping(): number {
    return this.subtotal === 0 || this.subtotal >= 1999 ? 0 : 99;
  }
  get total(): number {
    return this.subtotal + this.shipping;
  }
  get hasUnavailableQuantity(): boolean {
    return this.items.some((item) => item.quantity > item.stockQuantity || item.stockQuantity <= 0);
  }

  changeQuantity(item: CartItem, amount: number): void {
    const quantity = item.quantity + amount;
    if (quantity < 1) return;
    if (quantity > item.stockQuantity) {
      this.notifications.warning(`Only ${item.stockQuantity} item(s) are currently available.`);
      return;
    }
    this.cartApi.updateQuantity(item, quantity).subscribe({
      next: (updated) => {
        this.items = this.items.map((entry) => (entry.id === updated.id ? updated : entry));
        this.notifications.info('Bag quantity updated.');
      },
      error: () => this.notifications.error('Could not update quantity.'),
    });
  }

  remove(item: CartItem): void {
    this.cartApi.remove(item).subscribe({
      next: () => {
        this.items = this.items.filter((entry) => entry.id !== item.id);
        this.notifications.success(item.name + ' removed from your bag.');
      },
      error: () => this.notifications.error('Could not remove this item.'),
    });
  }

  imageError(event: Event): void {
    (event.target as HTMLImageElement).src = '/images/product-fallback.svg';
  }
}
