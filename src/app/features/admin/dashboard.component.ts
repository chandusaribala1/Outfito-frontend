import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { businessDateSeries } from '../../core/utils/business-date';
import { AdminService, AdminStats, DailyReport } from '../../core/services/admin.service';
import {
  DashboardChartPoint,
  DashboardLineChartComponent,
} from '../../shared/dashboard-line-chart.component';
import { MetricCardComponent } from '../../shared/metric-card.component';

@Component({
  standalone: true,
  imports: [CommonModule, MetricCardComponent, DashboardLineChartComponent],
  template: `
    <section class="portal-page">
      <header class="portal-heading">
        <div>
          <span class="eyebrow">Outfito administration</span>
          <h1>Dashboard</h1>
        </div>
      </header>

      @if (error) {
        <p class="error-message">{{ error }}</p>
      }

      @if (stats) {
        <div class="portal-grid">
          <app-metric-card label="Total vendors" [value]="stats.totalVendors" tone="blue" />
          <app-metric-card label="Total products" [value]="stats.totalProducts" tone="teal" />
          <app-metric-card
            label="Payments received today"
            [value]="stats.paymentsReceivedToday | number: '1.2-2'"
            prefix="₹"
            tone="coral"
          />
        </div>
      } @else if (!error) {
        <p class="portal-loading">Loading dashboard…</p>
      }

      <section class="dashboard-trends" aria-label="Seven day business trends">
        <header class="portal-section-heading">
          <div>
            <span class="eyebrow">Recent activity</span>
            <h2>Sales and orders</h2>
          </div>
        </header>

        @if (trendError) {
          <p class="error-message">{{ trendError }}</p>
        } @else if (dailyReports.length) {
          <div class="dashboard-chart-grid">
            <app-dashboard-line-chart
              title="Orders placed"
              caption="Orders across the platform"
              [points]="orderPoints"
              tone="blue"
            />
            <app-dashboard-line-chart
              title="Payments received"
              caption="Paid sales in INR"
              [points]="salesPoints"
              tone="teal"
            />
          </div>
        } @else {
          <p class="portal-loading">Loading sales and order trends…</p>
        }
      </section>
    </section>
  `,
})
export class AdminDashboardComponent implements OnInit {
  private readonly admin = inject(AdminService);
  stats: AdminStats | null = null;
  dailyReports: DailyReport[] = [];
  error = '';
  trendError = '';

  get orderPoints(): DashboardChartPoint[] {
    return this.dailyReports.map(({ date, ordersPlaced }) => ({
      label: date,
      value: ordersPlaced,
    }));
  }

  get salesPoints(): DashboardChartPoint[] {
    return this.dailyReports.map(({ date, paymentsReceived }) => ({
      label: date,
      value: paymentsReceived,
    }));
  }

  ngOnInit(): void {
    this.loadStats();
    this.loadTrends();
  }

  private loadStats(): void {
    this.admin.dashboard().subscribe({
      next: (data) => (this.stats = data),
      error: () => (this.error = 'Could not load the dashboard.'),
    });
  }

  private loadTrends(): void {
    const dates = businessDateSeries();
    forkJoin(dates.map((date) => this.admin.report(date))).subscribe({
      next: (reports) => (this.dailyReports = reports),
      error: () => (this.trendError = 'Could not load sales and order trends.'),
    });
  }
}
