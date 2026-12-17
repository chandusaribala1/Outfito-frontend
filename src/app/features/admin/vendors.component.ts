import { NotificationService } from '../../core/services/notification.service';
import { AdminSearchComponent } from './admin-search.component';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AdminService, Vendor } from '../../core/services/admin.service';
import { ActionButtonComponent } from '../../shared/action-button.component';
import { TableAction, TableActionsComponent } from '../../shared/table-actions.component';

@Component({
  standalone: true,
  imports: [AdminSearchComponent, CommonModule, ActionButtonComponent, TableActionsComponent],
  template: `<section class="admin-view">
    <header class="admin-heading">
      <div>
        <span class="eyebrow">Outfito administration</span>
        <h1>Vendors</h1>
      </div>
      <app-action-button label="Add Vendor" variant="primary-button" (clicked)="addVendor()" />
      <app-admin-search hint="Search: Name, email, phone, category or status" (search)="term = $event" />
    </header>
    <div class="admin-scroll">
    @if (selectedVendor) {
      <section class="admin-panel vendor-details">
        <header>
          <h2>Vendor details</h2>
          <app-action-button label="Close" (clicked)="selectedVendor = null" />
        </header>
        <p>
          <strong>{{ selectedVendor.fullName }}</strong> · <span [class.approved]="selectedVendor.status === 'APPROVED'">{{ selectedVendor.status }}</span>
        </p>
        <p>{{ selectedVendor.email }} · {{ selectedVendor.mobile }}</p>
        <p>Products sold: {{ selectedVendor.sellingProducts.join(', ') }}</p>
        <p>Joined {{ selectedVendor.createdAt | date: 'mediumDate' }}</p>
      </section>
    }
    <section class="admin-panel">
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Vendor</th>
              <th>Products sold</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (vendor of matchingVendors; track vendor.id) {
              <tr>
                <td data-label="Vendor"><div>
                  <strong>{{ vendor.fullName }}</strong
                  ><br />{{ vendor.email }}<br />{{ vendor.mobile }}
                </div></td>
                <td data-label="Products sold"><div>{{ vendor.sellingProducts.join(', ') }}</div></td>
                <td data-label="Status" [class.approved]="vendor.status === 'APPROVED'"><div>{{ vendor.status }}</div></td>
                <td data-label="Joined"><div>{{ vendor.createdAt | date: 'mediumDate' }}</div></td>
                <td data-label="Actions"><div>
                  <app-table-actions
                    [actions]="actionsFor(vendor)"
                    (selected)="vendorAction(vendor, $event)"
                  />
                </div></td>
              </tr>
            } @empty {
              @if (!loadFailed) {
                <tr>
                  <td colspan="5">No vendors found.</td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>
    </section>
    </div>
  </section>`,
})
export class AdminVendorsComponent implements OnInit {
  private readonly notifications = inject(NotificationService);
  private readonly admin = inject(AdminService);
  private readonly router = inject(Router);
  term = '';
  readonly pending = new Set<number>();

  get matchingVendors(): Vendor[] {
    return this.vendors.filter(v =>
      [v.fullName, v.email, v.mobile, v.status, ...v.sellingProducts]
        .some(value => value?.toLowerCase().includes(this.term)));
  }

  vendors: Vendor[] = [];
  selectedVendor: Vendor | null = null;
  loadFailed = false;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.admin.vendors().subscribe({
      next: (data) => {
        this.vendors = data;
        this.loadFailed = false;
      },
      error: () => {
        if (!this.loadFailed) this.notifications.error('Could not load vendors.');
        this.loadFailed = true;
      },
    });
  }

  addVendor(): void {
    this.router.navigate(['/admin/vendors/new']);
  }

  actionsFor(vendor: Vendor): TableAction[] {
    const busy = this.pending.has(vendor.id);
    const approved = vendor.status === 'APPROVED';
    const rejected = vendor.status === 'REJECTED';
    return [
      { key: 'view', label: 'View' },
      { key: 'edit', label: 'Edit' },
      { key: 'delete', label: 'Delete' },
      { key: 'approve', label: approved ? 'Approved' : 'Approve', disabled: busy || approved },
      { key: 'reject', label: rejected ? 'Rejected' : 'Reject', disabled: busy || rejected },
    ];
  }

  vendorAction(vendor: Vendor, action: string): void {
    if (action === 'view') this.view(vendor);
    if (action === 'edit') this.router.navigate(['/admin/vendors', vendor.id, 'edit']);
    if (action === 'delete') this.remove(vendor);
    if (action === 'approve') this.setStatus(vendor, 'APPROVED');
    if (action === 'reject') this.setStatus(vendor, 'REJECTED');
  }

  private view(vendor: Vendor): void {
    this.selectedVendor = vendor;
  }

  private setStatus(vendor: Vendor, status: string): void {
    if (this.pending.has(vendor.id) || vendor.status === status) return;
    this.pending.add(vendor.id);
    this.admin.setStatus(vendor.id, status).subscribe({
      next: updated => {
        this.pending.delete(vendor.id);
        this.vendors = this.vendors.map(row => row.id === updated.id ? updated : row);
        if (this.selectedVendor?.id === updated.id) this.selectedVendor = updated;
        const message = updated.fullName + ' was ' + updated.status.toLowerCase() + '.';
        if (updated.status === 'REJECTED') this.notifications.warning(message);
        else this.notifications.success(message);
      },
      error: error => {
        this.pending.delete(vendor.id);
        this.notifications.error(error.error?.message || 'Could not update vendor status.');
      },
    });
  }

  private remove(vendor: Vendor): void {
    if (!window.confirm(`Delete vendor ${vendor.fullName}?`)) return;
    this.admin.deleteVendor(vendor.id).subscribe({
      next: () => {
        this.selectedVendor = null;
        this.notifications.success('Vendor deleted.');
        this.vendors = this.vendors.filter(row => row.id !== vendor.id);
      },
      error: (error) => this.notifications.error(error.error?.message || 'Could not delete vendor.'),
    });
  }
}
