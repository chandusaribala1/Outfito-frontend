import { NotificationService } from '../../core/services/notification.service';
import { DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subscription } from 'rxjs';
import { PageResult } from '../../models/page.model';

export class AdminPage<T> {
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);
  private request?: Subscription;
  rows: T[] = [];
  page = 0;
  totalPages = 0;
  totalElements = 0;
  loading = false;
  loadFailed = false;
  private term = '';

  constructor(private fetchPage: (page: number, term: string) => Observable<PageResult<T>>) {}

  search(term: string): void {
    this.term = term;
    this.load(0);
  }

  load(page = this.page): void {
    this.request?.unsubscribe();
    this.loading = true;
    this.request = this.fetchPage(page, this.term).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: result => {
        if (page > 0 && page >= result.totalPages) {
          this.load(Math.max(0, result.totalPages - 1));
          return;
        }
        this.loadFailed = false;
        this.rows = result.content;
        this.page = result.number;
        this.totalPages = result.totalPages;
        this.totalElements = result.totalElements;
        this.loading = false;
      },
      error: () => {
        if (!this.loadFailed) this.notifications.error('Could not load results. Please try again.');
        this.loadFailed = true;
        this.rows = [];
        this.totalPages = 0;
        this.loading = false;
      },
    });
  }
}
