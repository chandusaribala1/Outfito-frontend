import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AsyncPipe, NgTemplateOutlet } from '@angular/common';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { WishlistService } from '../../core/services/wishlist.service';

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
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly wishlist = inject(WishlistService);
  readonly cartCount$ = this.cart.count$;
  readonly currentUser$ = this.auth.currentUser$;
  searchText = '';
  sessionChecked = false;
  menuOpen = false;
  openCategory = '';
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
        this.cart.clearLocal();
        this.wishlist.clearLocal();
      }
    });
    this.auth.restoreSession().subscribe(() => (this.sessionChecked = true));
  }

  search(): void {
    const search = this.searchText.trim();
    this.router.navigate(['/products'], { queryParams: search ? { search } : {} });
    this.menuOpen = false;
  }

  closeMenu(): void {
    this.menuOpen = false;
    this.openCategory = '';
  }
  logout(): void {
    this.auth.logout().subscribe(() => this.router.navigate(['/login']));
  }
  toggleCategory(category: string): void {
    this.openCategory = this.menuOpen && this.openCategory === category ? '' : category;
  }
  openCategoryMenu(category: string): void {
    this.openCategory = category;
  }

  closeCategoryMenu(event: FocusEvent, category: string): void {
    const current = event.currentTarget as HTMLElement;
    const next = event.relatedTarget as Node | null;
    if (next && current.contains(next)) return;
    if (this.openCategory === category) this.openCategory = '';
  }
}
