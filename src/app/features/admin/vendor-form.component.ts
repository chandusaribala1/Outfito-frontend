import { NotificationService } from '../../core/services/notification.service';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminService, VendorData } from '../../core/services/admin.service';
import { ActionButtonComponent } from '../../shared/action-button.component';

@Component({
  standalone: true,
  imports: [FormsModule, ActionButtonComponent],
  template: `<section>
    <header class="admin-heading">
      <div>
        <span class="eyebrow">Outfito administration</span>
        <h1>{{ editingId ? 'Edit vendor' : 'Add vendor' }}</h1>
      </div>
    </header>
    @if (loading) {
      <p>Loading vendor…</p>
    } @else {
      <form class="admin-panel admin-form" #vendorForm="ngForm" (ngSubmit)="save()">
        <label>Full name<input name="fullName" [(ngModel)]="form.fullName" required /></label>
        <label>Email<input name="email" type="email" [(ngModel)]="form.email" required /></label>
        <label>Mobile<input name="mobile" [(ngModel)]="form.mobile" required /></label>
        <label
          >{{ editingId ? 'New password (optional)' : 'Password'
          }}<input
            name="password"
            type="password"
            [(ngModel)]="form.password"
            [required]="!editingId"
        /></label>
        <label
          >Products sold<input
            name="sellingProducts"
            [(ngModel)]="productsText"
            placeholder="Clothing, Footwear"
            required
        /></label>
        <label
          >Status<select name="status" [(ngModel)]="form.status">
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select></label
        >
        <div class="admin-actions">
          <app-action-button
            [label]="editingId ? 'Save Changes' : 'Add Vendor'"
            type="submit"
            variant="primary-button"
            [disabled]="vendorForm.invalid || saving"
          />
          <app-action-button label="Cancel" (clicked)="cancel()" />
        </div>
      </form>
    }
  </section>`,
})
export class AdminVendorFormComponent implements OnInit {
  private readonly notifications = inject(NotificationService);
  private readonly admin = inject(AdminService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  editingId: number | null = null;
  productsText = '';
  loading = false;
  saving = false;
  form = { fullName: '', email: '', mobile: '', password: '', status: 'PENDING' };

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.editingId = Number(id);
    this.loading = true;
    this.admin.getVendor(this.editingId).subscribe({
      next: (vendor) => {
        this.form = {
          fullName: vendor.fullName,
          email: vendor.email,
          mobile: vendor.mobile,
          password: '',
          status: vendor.status,
        };
        this.productsText = vendor.sellingProducts.join(', ');
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.notifications.error(error.error?.message || 'Could not load this vendor.');
      },
    });
  }

  save(): void {
    const data: VendorData = {
      ...this.form,
      sellingProducts: this.productsText
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    };
    this.saving = true;
    const request = this.editingId
      ? this.admin.updateVendor(this.editingId, data)
      : this.admin.createVendor(data);
    request.subscribe({
      next: () => {
        this.notifications.success(this.editingId ? 'Vendor updated.' : 'Vendor created.');
        this.router.navigate(['/admin/vendors']);
      },
      error: (error) => {
        this.saving = false;
        this.notifications.error(error.error?.message || 'Could not save vendor.');
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/vendors']);
  }
}
