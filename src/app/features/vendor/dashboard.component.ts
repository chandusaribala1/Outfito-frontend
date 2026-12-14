import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { VendorDashboard, VendorReport, VendorService } from '../../core/services/vendor.service';
import { businessDateSeries } from '../../core/utils/business-date';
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
          <span class="eyebrow">Your shop at a glance</span>
          <h1>Dashboard</h1>
        </div>
      </header>

      @if (error) {
        <p class="error-message">{{ error }}</p>
      }

      @if (stats) {
        <div class="portal-grid">
          <app-metric-card label="Total products" [value]="stats.totalProducts" tone="blue" />
          <app-metric-card label="Orders received" [value]="stats.ordersReceived" tone="teal" />
          <app-metric-card
            label="Sales amount"
            [value]="stats.salesAmount | currency: 'INR' : 'symbol' : '1.2-2'"
            tone="coral"
          />
        </div>
      } @else if (!error) {
        <p class="portal-loading">Loading your dashboard…</p>
      }

      <section class="dashboard-trends" aria-label="Seven day shop trends">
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
              title="Orders received"
              caption="Orders containing your products"
              [points]="orderPoints"
              tone="blue"
            />
            <app-dashboard-line-chart
              title="Paid sales"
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
export class VendorDashboardComponent implements OnInit {
  private readonly vendors = inject(VendorService);
  stats: VendorDashboard | null = null;
  dailyReports: VendorReport[] = [];
  error = '';
  trendError = '';

  get orderPoints(): DashboardChartPoint[] {
    return this.dailyReports.map(({ date, dailyOrders }) => ({ label: date, value: dailyOrders }));
  }

  get salesPoints(): DashboardChartPoint[] {
    return this.dailyReports.map(({ date, dailySales }) => ({ label: date, value: dailySales }));
  }

  ngOnInit(): void {
    this.loadStats();
    this.loadTrends();
  }

  private loadStats(): void {
    this.vendors.dashboard().subscribe({
      next: (data) => (this.stats = data),
      error: () => (this.error = 'Could not load your dashboard.'),
    });
  }

  private loadTrends(): void {
    const dates = businessDateSeries();
    forkJoin(dates.map((date) => this.vendors.report(date))).subscribe({
      next: (reports) => (this.dailyReports = reports),
      error: () => (this.trendError = 'Could not load sales and order trends.'),
    });
  }
}
