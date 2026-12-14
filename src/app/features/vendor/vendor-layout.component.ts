import { Component } from '@angular/core';
import {
  DashboardLayoutComponent,
  DashboardNavigationItem,
} from '../../shared/dashboard-layout.component';

@Component({
  standalone: true,
  imports: [DashboardLayoutComponent],
  template: ` <app-dashboard-layout portalLabel="Vendor portal" [navigation]="navigation" /> `,
})
export class VendorLayoutComponent {
  readonly navigation: DashboardNavigationItem[] = [
    { label: 'Dashboard', route: '/vendor/dashboard' },
    { label: 'Reports', route: '/vendor/reports' },
    { label: 'Orders', route: '/vendor/orders' },
    { label: 'My products', route: '/vendor/products' },
  ];
}
