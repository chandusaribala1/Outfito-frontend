import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { NotificationType, ToastNotification } from '../../models/notification.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly durationMs = 5000;
  private readonly active = signal<readonly ToastNotification[]>([]);
  readonly notifications = this.active.asReadonly();
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private nextId = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.timers.forEach(timer => clearTimeout(timer));
      this.timers.clear();
    });
  }

  success(message: string): void {
    this.show('success', message);
  }

  error(message: string): void {
    this.show('error', message);
  }

  warning(message: string): void {
    this.show('warning', message);
  }

  info(message: string): void {
    this.show('info', message);
  }

  dismiss(id: number): void {
    if (!this.timers.has(id)) return;
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    this.active.update(items => items.filter(item => item.id !== id));
  }

  private show(type: NotificationType, message: string): void {
    const text = message.trim();
    if (!text || this.active().some(item => item.type === type && item.message === text)) return;

    const id = ++this.nextId;
    this.active.update(items => [...items, { id, type, message: text }]);
    this.timers.set(id, setTimeout(() => this.dismiss(id), this.durationMs));
  }
}
