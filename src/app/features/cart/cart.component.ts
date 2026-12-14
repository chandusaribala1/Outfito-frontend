import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { CartItem } from '../../models/cart.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css',
})
export class CartComponent implements OnInit {
  private readonly cartApi = inject(CartService);
  private readonly auth = inject(AuthService);
  items: CartItem[] = [];
  loading = true;
  message = '';

  get authenticated(): boolean {
    return this.auth.isAuthenticated;
  }

  ngOnInit(): void {
    if (!this.authenticated) {
      this.loading = false;
      return;
    }
    this.cartApi.getItems().subscribe({
      next: (items) => {
        this.items = items;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.message =
          'Your bag could not be loaded. Check that the backend is running on port 8080.';
      },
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

  changeQuantity(item: CartItem, amount: number): void {
    const quantity = item.quantity + amount;
    if (quantity < 1) return;
    this.cartApi.updateQuantity(item, quantity).subscribe({
      next: (updated) =>
        (this.items = this.items.map((entry) => (entry.id === updated.id ? updated : entry))),
      error: () => (this.message = 'Could not update quantity.'),
    });
  }

  remove(item: CartItem): void {
    this.cartApi.remove(item).subscribe({
      next: () => (this.items = this.items.filter((entry) => entry.id !== item.id)),
      error: () => (this.message = 'Could not remove this item.'),
    });
  }

  imageError(event: Event): void {
    (event.target as HTMLImageElement).src = '/images/product-fallback.svg';
  }
}
