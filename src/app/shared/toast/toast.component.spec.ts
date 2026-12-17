import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { NotificationService } from '../../core/services/notification.service';
import { ToastComponent } from './toast.component';

describe('Toast notifications', () => {
  it('deduplicates active messages and expires independent timers after five seconds', fakeAsync(() => {
    const service = TestBed.inject(NotificationService);
    service.success('Saved');
    service.success(' Saved ');
    service.info(' ');
    expect(service.notifications().length).toBe(1);
    tick(1000);
    service.warning('Low stock');
    tick(3999);
    expect(service.notifications().length).toBe(2);
    tick(1);
    expect(service.notifications().map(item => item.type)).toEqual(['warning']);
    tick(1000);
    expect(service.notifications()).toEqual([]);
  }));

  it('cancels a dismissed timer without clearing a later identical message', fakeAsync(() => {
    const service = TestBed.inject(NotificationService);
    service.info('Updated');
    tick(1000);
    const id = service.notifications()[0].id;
    service.dismiss(id);
    service.info('Updated');
    service.dismiss(id);
    tick(4000);
    expect(service.notifications().length).toBe(1);
    tick(1000);
    expect(service.notifications().length).toBe(0);
  }));

  it('renders four visible, stacked variants and exposes an accessible close button', () => {
    const fixture = TestBed.createComponent(ToastComponent);
    const service = TestBed.inject(NotificationService);
    service.success('Saved');
    service.error('Request failed');
    service.info('Updated');
    service.warning('Low stock');
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const cards = Array.from(host.querySelectorAll('article'));
    expect(getComputedStyle(host).position).toBe('fixed');
    expect(cards.length).toBe(4);
    expect(cards[0].offsetHeight).toBeGreaterThan(0);
    expect(cards[1].offsetTop).toBeGreaterThanOrEqual(cards[0].offsetTop + cards[0].offsetHeight);
    expect(host.querySelector('[role="alert"]')?.textContent).toContain('Request failed');
    expect(host.querySelectorAll('[role="status"]').length).toBe(3);
    expect(getComputedStyle(host.querySelector('.countdown')!).animationDuration).toBe('5s');
    host.querySelector<HTMLButtonElement>('button[aria-label="Dismiss notification"]')!.click();
    expect(service.notifications().map(item => item.type)).toEqual(['error', 'info', 'warning']);
  });
});
