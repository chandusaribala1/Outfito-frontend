import { NotificationService } from '../../core/services/notification.service';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { CartItem } from '../../models/cart.model';
import { API_URL } from '../../core/config/api.config';
import { catchError, EMPTY, filter, map, merge, of, switchMap, tap } from 'rxjs';
import { ProductService } from '../../core/services/product.service';
import { StockStatusComponent } from '../../shared/stock-status.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink, StockStatusComponent],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent implements OnInit {
  private readonly notifications = inject(NotificationService);
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  private readonly auth = inject(AuthService);
  private readonly cartApi = inject(CartService);
  private readonly productsApi = inject(ProductService);
  private readonly orderApi = inject(OrderService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  items: CartItem[] = [];
  loading = true;
  placingOrder = false;
  readonly addressForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    mobile: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
    addressLine: ['', [Validators.required, Validators.minLength(8)]],
    city: ['', Validators.required],
    state: ['', Validators.required],
    postalCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });

  get authenticated(): boolean {
    return this.auth.isAuthenticated;
  }
  get subtotal(): number {
    return this.items.reduce((sum, item) => sum + item.salePrice * item.quantity, 0);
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

  ngOnInit(): void {
    const user = this.auth.currentUser;
    if (user) this.addressForm.patchValue({ fullName: user.fullName, mobile: user.mobile });
    this.addressForm.controls.postalCode.valueChanges
      .pipe(
        filter(
          (pin) =>
            /^\d{6}$/.test(pin) &&
            !this.addressForm.controls.city.value &&
            !this.addressForm.controls.state.value,
        ),
        switchMap((pin) =>
          this.http
            .get<{ postalCode: string; city: string; state: string }>(`${API_URL}/pincode/${pin}`)
            .pipe(catchError(() => EMPTY)),
        ),
        tap((address) =>
          this.addressForm.patchValue(
            { city: address.city, state: address.state },
            { emitEvent: false },
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
    if (this.authenticated) {
      merge(
        of('initial' as const),
        this.productsApi.inventoryRefresh$.pipe(filter(() => !this.placingOrder)),
      )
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
          if (items) this.items = items;
          else if (reason === 'initial') this.notifications.error('Could not load your bag.');
        });
    } else this.loading = false;
  }

  login(): void {
    this.router.navigate(['/login'], { queryParams: { returnUrl: '/checkout' } });
  }

  placeOrder(): void {
    this.addressForm.markAllAsTouched();
    if (!this.authenticated) {
      this.notifications.warning('Please login to place your order.');
      return;
    }
    if (!this.items.length) {
      this.notifications.warning('Your bag is empty.');
      return;
    }
    if (this.addressForm.invalid) return;
    this.placingOrder = true;
    this.orderApi.placeOrder(this.addressForm.getRawValue()).subscribe({
      next: (saved) => {
        const payment = saved.paymentStatus?.toUpperCase();
        if (payment === 'FAILED') {
          this.notifications.error('Payment failed for order #' + saved.id + '.');
        } else {
          const details = payment === 'PAID' ? ' Payment successful.' : '';
          this.notifications.success('Order #' + saved.id + ' placed.' + details);
        }
        this.cartApi.load();
        this.router.navigate(['/order-confirmation', saved.id]);
      },
      error: (error) => {
        this.placingOrder = false;
        const message = error.error?.message;
        this.notifications.error(
          error.status === 402
            ? 'Payment failed. ' + (message || 'Please try again.')
            : message || 'We could not place your order. Please try again.',
        );
      },
    });
  }
}
