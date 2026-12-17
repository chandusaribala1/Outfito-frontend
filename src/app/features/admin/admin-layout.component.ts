import { Component, ViewEncapsulation } from '@angular/core';
import {
  DashboardLayoutComponent,
  DashboardNavigationItem,
} from '../../shared/dashboard-layout.component';

@Component({
  standalone: true,
  styleUrl: './admin-layout.component.scss',
  encapsulation: ViewEncapsulation.None,
  host: { class: 'admin-portal' },
  imports: [DashboardLayoutComponent],
  template: ` <app-dashboard-layout portalLabel="Admin portal" [navigation]="navigation" /> `,
})
export class AdminLayoutComponent {
  readonly navigation: DashboardNavigationItem[] = [
    { label: 'Dashboard', route: '/admin/dashboard' },
    { label: 'Daily reports', route: '/admin/reports' },
    { label: 'Orders', route: '/admin/orders' },
    { label: 'Products & stock', route: '/admin/products' },
    { label: 'Vendors', route: '/admin/vendors' },
  ];
}
