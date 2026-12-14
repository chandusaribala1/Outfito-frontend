import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminService, Vendor } from '../../core/services/admin.service';
import { ActionButtonComponent } from '../../shared/action-button.component';
import { TableAction, TableActionsComponent } from '../../shared/table-actions.component';

@Component({
  standalone: true,
  imports: [CommonModule, ActionButtonComponent, TableActionsComponent],
  template: `<section>
    <header class="admin-heading">
      <div>
        <span class="eyebrow">Outfito administration</span>
        <h1>Vendors</h1>
      </div>
      <app-action-button label="Add Vendor" variant="primary-button" (clicked)="addVendor()" />
    </header>
    @if (notice) {
      <p class="success-message">{{ notice }}</p>
    }
    @if (error) {
      <p class="error-message">{{ error }}</p>
    }
    @if (selectedVendor) {
      <section class="admin-panel vendor-details">
        <header>
          <h2>Vendor details</h2>
          <app-action-button label="Close" (clicked)="selectedVendor = null" />
        </header>
        <p>
          <strong>{{ selectedVendor.fullName }}</strong> · {{ selectedVendor.status }}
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
            @for (vendor of vendors; track vendor.id) {
              <tr>
                <td>
                  <strong>{{ vendor.fullName }}</strong
                  ><br />{{ vendor.email }}<br />{{ vendor.mobile }}
                </td>
                <td>{{ vendor.sellingProducts.join(', ') }}</td>
                <td>{{ vendor.status }}</td>
                <td>{{ vendor.createdAt | date: 'mediumDate' }}</td>
                <td>
                  <app-table-actions
                    [actions]="actionsFor(vendor)"
                    (selected)="vendorAction(vendor, $event)"
                  />
                </td>
              </tr>
            } @empty {
              @if (!error) {
                <tr>
                  <td colspan="5">No vendors found.</td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>
    </section>
  </section>`,
})
export class AdminVendorsComponent implements OnInit {
  private readonly admin = inject(AdminService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  vendors: Vendor[] = [];
  selectedVendor: Vendor | null = null;
  error = '';
  notice = '';

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.notice = params.get('message') || '';
      this.load();
    });
  }

  load(): void {
    this.admin.vendors().subscribe({
      next: (data) => {
        this.vendors = data;
        this.error = '';
      },
      error: () => (this.error = 'Could not load vendors.'),
    });
  }

  addVendor(): void {
    this.router.navigate(['/admin/vendors/new']);
  }

  actionsFor(vendor: Vendor): TableAction[] {
    return [
      { key: 'view', label: 'View' },
      { key: 'edit', label: 'Edit' },
      { key: 'delete', label: 'Delete' },
      { key: 'approve', label: 'Approve', disabled: vendor.status === 'APPROVED' },
      { key: 'reject', label: 'Reject', disabled: vendor.status === 'REJECTED' },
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
    this.error = '';
    this.admin.getVendor(vendor.id).subscribe({
      next: (data) => (this.selectedVendor = data),
      error: (error) => (this.error = error.error?.message || 'Could not load vendor details.'),
    });
  }

  private setStatus(vendor: Vendor, status: string): void {
    this.error = '';
    this.notice = '';
    this.admin.setStatus(vendor.id, status).subscribe({
      next: () => {
        this.notice = `Vendor ${status.toLowerCase()}.`;
        this.load();
      },
      error: (error) => (this.error = error.error?.message || 'Could not update vendor status.'),
    });
  }

  private remove(vendor: Vendor): void {
    if (!window.confirm(`Delete vendor ${vendor.fullName}?`)) return;
    this.error = '';
    this.notice = '';
    this.admin.deleteVendor(vendor.id).subscribe({
      next: () => {
        this.selectedVendor = null;
        this.notice = 'Vendor deleted.';
        this.load();
      },
      error: (error) => (this.error = error.error?.message || 'Could not delete vendor.'),
    });
  }
}
