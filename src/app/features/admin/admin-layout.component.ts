import { Component } from '@angular/core';
import {
  DashboardLayoutComponent,
  DashboardNavigationItem,
} from '../../shared/dashboard-layout.component';

@Component({
  standalone: true,
  imports: [DashboardLayoutComponent],
  template: ` <app-dashboard-layout portalLabel="Admin portal" [navigation]="navigation" /> `,
})
export class AdminLayoutComponent {
  readonly navigation: DashboardNavigationItem[] = [
    { label: 'Dashboard', route: '/admin/dashboard' },
    { label: 'Daily reports', route: '/admin/reports' },
    { label: 'Vendors', route: '/admin/vendors' },
  ];
}
