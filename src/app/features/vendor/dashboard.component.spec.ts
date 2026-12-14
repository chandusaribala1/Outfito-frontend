import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { VendorService } from '../../core/services/vendor.service';
import { VendorDashboardComponent } from './dashboard.component';

describe('VendorDashboardComponent', () => {
  it('renders vendor metrics and real seven-day order and sales trends', async () => {
    const vendors = jasmine.createSpyObj<VendorService>('VendorService', ['dashboard', 'report']);
    vendors.dashboard.and.returnValue(
      of({ totalProducts: 12, ordersReceived: 8, salesAmount: 4800 }),
    );
    vendors.report.and.callFake((date: string) => of({ date, dailyOrders: 2, dailySales: 1200 }));

    await TestBed.configureTestingModule({
      imports: [VendorDashboardComponent],
      providers: [{ provide: VendorService, useValue: vendors }],
    }).compileComponents();

    const fixture = TestBed.createComponent(VendorDashboardComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('app-metric-card').length).toBe(3);
    expect(root.querySelectorAll('app-dashboard-line-chart').length).toBe(2);
    expect(root.querySelectorAll('.dashboard-line-chart circle').length).toBe(14);
    expect(vendors.report).toHaveBeenCalledTimes(7);
    expect(root.textContent).toContain('Orders received');
    expect(root.textContent).toContain('Paid sales');
  });
});
