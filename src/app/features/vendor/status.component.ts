import { NotificationService } from '../../core/services/notification.service';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { VendorService, VendorStatus } from '../../core/services/vendor.service';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `<main class="vendor-status-page">
    <span class="eyebrow">Vendor application</span>
    <h1 class="section-heading">Your seller status</h1>
    @if (vendor) {
      @if (vendor.vendorStatus === 'APPROVED') {
        <div class="vendor-panel">
          <h2>Your shop is approved</h2>
          <p>You can manage your products and orders now.</p>
          <a class="primary-button" routerLink="/vendor">Open dashboard</a>
        </div>
      } @else if (vendor.vendorStatus === 'REJECTED') {
        <div class="vendor-panel">
          <h2>Application not approved</h2>
          <p>
            Your vendor application was rejected. Contact the platform administrator for more
            information.
          </p>
        </div>
      } @else {
        <div class="vendor-panel">
          <h2>Waiting for approval</h2>
          <p>
            Your vendor application is pending review. The vendor dashboard will be available after
            approval.
          </p>
        </div>
      }
    } @else if (!loadFailed) {
      <p>Loading status…</p>
    }
  </main>`,
})
export class VendorStatusComponent implements OnInit {
  private readonly notifications = inject(NotificationService);
  private readonly vendors = inject(VendorService);
  vendor: VendorStatus | null = null;
  loadFailed = false;
  ngOnInit(): void {
    this.vendors.status().subscribe({
      next: (user) => (this.vendor = user),
      error: () => {
        if (!this.loadFailed) this.notifications.error('Could not load your application status.');
        this.loadFailed = true;
      },
    });
  }
}
