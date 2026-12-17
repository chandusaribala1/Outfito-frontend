import { NotificationService } from '../../core/services/notification.service';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AsyncPipe, NgTemplateOutlet } from '@angular/common';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { StockAvailabilityNotification, StockNotificationService } from '../../core/services/stock-notification.service';
import { catchError, interval, of, startWith, switchMap } from 'rxjs';

interface CategoryColumn {
  title: string;
  items: string[];
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [AsyncPipe, NgTemplateOutlet, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent implements OnInit {
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly wishlist = inject(WishlistService);
  private readonly stockNotifications = inject(StockNotificationService);
  readonly cartCount$ = this.cart.count$;
  readonly currentUser$ = this.auth.currentUser$;
  private readonly announced = new Set<number>();
  stockAlerts: StockAvailabilityNotification[] = [];
  searchText = '';
  menuOpen = false;
  openCategory = 'Men';
  categoryMenuOpen = false;
  readonly categoryColumns: Record<string, CategoryColumn[]> = {
    Men: [
      { title: 'Clothing', items: ['Shirts', 'T-shirts', 'Jeans', 'Trousers', 'Jackets'] },
      { title: 'Footwear', items: ['Shoes'] },
      { title: 'Accessories', items: ['Accessories'] },
    ],
    Women: [
      { title: 'Ethnic wear', items: ['Kurtis', 'Sarees'] },
      { title: 'Western wear', items: ['Dresses', 'Tops', 'Jeans'] },
      { title: 'Footwear', items: ['Footwear'] },
      { title: 'Accessories', items: ['Handbags', 'Accessories'] },
    ],
    Kids: [
      { title: 'Clothing', items: ['Boys Clothing', 'Girls Clothing'] },
      { title: 'Footwear', items: ['Kids Footwear'] },
      { title: 'Accessories', items: ['Accessories'] },
    ],
  };

  ngOnInit(): void {
    this.auth.currentUser$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((user) => {
      if (user?.role === 'CUSTOMER') {
        this.cart.load();
        this.wishlist.load();
      } else {
        this.announced.clear();
        this.cart.clearLocal();
        this.wishlist.clearLocal();
      }
    });
    this.auth.currentUser$
      .pipe(
        switchMap((user) => user?.role === 'CUSTOMER'
          ? interval(30000).pipe(startWith(0), switchMap(() => this.stockNotifications.unread().pipe(catchError(() => of(this.stockAlerts)))))
          : of([])),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(alerts => {
        this.stockAlerts = alerts;
        const fresh = alerts.filter(alert => !this.announced.has(alert.id));
        fresh.forEach(alert => this.announced.add(alert.id));
        if (fresh.length === 1) this.notifications.info(fresh[0].productName + ' is back in stock.');
        if (fresh.length > 1) this.notifications.info(fresh.length + ' products are back in stock.');
      });
  }

  search(): void {
    const search = this.searchText.trim();
    this.router.navigate(['/products'], { queryParams: search ? { search } : {} });
    this.closeMenu();
  }

  closeMenu(): void {
    this.menuOpen = false;
    this.categoryMenuOpen = false;
  }
  toggleNavigation(): void {
    this.menuOpen = !this.menuOpen;
    if (!this.menuOpen) this.categoryMenuOpen = false;
  }
  logout(): void {
    this.auth.logout().subscribe(() => this.router.navigate(['/login']));
  }
  toggleCategory(category: string): void {
    if (this.categoryMenuOpen && this.openCategory === category) {
      this.categoryMenuOpen = false;
      return;
    }
    this.openCategory = category;
    this.categoryMenuOpen = true;
  }
  openCategoryMenu(category: string): void {
    this.openCategory = category;
    this.categoryMenuOpen = true;
  }

  closeCategoryMenu(event?: FocusEvent): void {
    if (event) {
      const current = event.currentTarget as HTMLElement;
      const next = event.relatedTarget as Node | null;
      if (next && current.contains(next)) return;
    }
    this.categoryMenuOpen = false;
  }

  dismissStockAlert(alert: StockAvailabilityNotification): void {
    this.stockNotifications.markRead(alert.id).subscribe({
      next: () => {
        this.stockAlerts = this.stockAlerts.filter((item) => item.id !== alert.id);
      },
      error: () => this.notifications.error('Could not mark this notification as read.'),
    });
  }
}
