import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AdminService } from '../../core/services/admin.service';
import { AdminDashboardComponent } from './dashboard.component';

describe('AdminDashboardComponent', () => {
  it('renders admin metrics and real seven-day order and sales trends', async () => {
    const admin = jasmine.createSpyObj<AdminService>('AdminService', ['dashboard', 'report']);
    admin.dashboard.and.returnValue(
      of({ totalVendors: 4, totalProducts: 21, paymentsReceivedToday: 1250 }),
    );
    admin.report.and.callFake((date: string) =>
      of({
        date,
        ordersPlaced: 2,
        customersLoggedIn: 3,
        vendorsJoined: 1,
        returns: 0,
        replacements: 0,
        paymentsReceived: 1250,
      }),
    );

    await TestBed.configureTestingModule({
      imports: [AdminDashboardComponent],
      providers: [{ provide: AdminService, useValue: admin }],
    }).compileComponents();

    const fixture = TestBed.createComponent(AdminDashboardComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('app-metric-card').length).toBe(3);
    expect(root.querySelectorAll('app-dashboard-line-chart').length).toBe(2);
    expect(root.querySelectorAll('.dashboard-line-chart circle').length).toBe(14);
    expect(admin.report).toHaveBeenCalledTimes(7);
    expect(root.textContent).toContain('Payments received');
    expect(root.textContent).toContain('Orders placed');
  });
});
