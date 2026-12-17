import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';
import { AdminService, Vendor } from '../../core/services/admin.service';
import { AdminVendorsComponent } from './vendors.component';

describe('Admin vendor decisions', () => {
  it('blocks duplicate requests and updates both buttons from each saved status', () => {
    const vendor: Vendor = {
      id: 1, fullName: 'Test vendor', mobile: '1234567890', email: 'test@example.com',
      sellingProducts: ['Shoes'], status: 'PENDING', createdAt: '2026-01-01',
    };
    const pending = new Subject<Vendor>();
    const api = jasmine.createSpyObj<AdminService>('AdminService', ['vendors', 'setStatus']);
    api.vendors.and.returnValue(of([vendor]));
    api.setStatus.and.returnValues(pending, of({ ...vendor, status: 'REJECTED' }));
    TestBed.configureTestingModule({
      imports: [AdminVendorsComponent],
      providers: [provideRouter([]), { provide: AdminService, useValue: api }],
    });
    const fixture = TestBed.createComponent(AdminVendorsComponent);
    const root: HTMLElement = fixture.nativeElement;
    const button = (label: string) =>
      Array.from(root.querySelectorAll('button')).find(b => b.textContent?.trim() === label)!;
    fixture.detectChanges();
    button('Approve').click();
    button('Approve').click();
    fixture.detectChanges();
    expect(api.setStatus).toHaveBeenCalledTimes(1);
    expect(button('Reject').disabled).toBeTrue();
    pending.next({ ...vendor, status: 'APPROVED' });
    pending.complete();
    fixture.detectChanges();
    expect(button('Approved').disabled).toBeTrue();
    expect(root.querySelector('.approved')?.textContent).toContain('APPROVED');
    button('Reject').click();
    fixture.detectChanges();
    expect(button('Rejected').disabled).toBeTrue();
    expect(button('Approve').disabled).toBeFalse();
    expect(api.vendors).toHaveBeenCalledTimes(1);
  });
});
