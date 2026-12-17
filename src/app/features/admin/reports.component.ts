import { NotificationService } from '../../core/services/notification.service';
import { AdminSearchComponent } from './admin-search.component';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService, DailyReport } from '../../core/services/admin.service';
import { MetricCardComponent } from '../../shared/metric-card.component';
import { businessDateToday } from '../../core/utils/business-date';
import { businessDateSeries } from '../../core/utils/business-date';
import { forkJoin } from 'rxjs';
import { VendorBarChartComponent, VendorBarPoint } from '../../shared/vendor-bar-chart.component';

@Component({
  standalone: true,
  imports: [AdminSearchComponent, CommonModule, FormsModule, MetricCardComponent, VendorBarChartComponent],
  template: `<section class="admin-view">
    <header class="admin-heading">
      <div>
        <span class="eyebrow">Outfito administration</span>
        <h1>Daily reports</h1>
      </div>
      <app-admin-search hint="Search: Metric or value" (search)="term = $event" />
    <div class="admin-date">
      <label for="reportDate">Report date</label
      ><input id="reportDate" type="date" [(ngModel)]="date" (change)="load()" />
    </div>
    </header>
    <div class="admin-scroll">
    @if (report) {
      <div class="admin-grid">
        @for (metric of metrics; track metric.label) {
          <app-metric-card [label]="metric.label" [value]="metric.value" [tone]="metric.tone" />
        } @empty {
          <p>No metrics match this search for {{ date }}.</p>
        }
      </div>
      @if (!term) {
      <section class="admin-panel activity-report" aria-label="Daily activity comparison">
        <h2>Activity overview</h2>
        <div class="activity-viz">
          <div
            class="activity-pie"
            [style.background]="activityPie"
            role="img"
            aria-label="Daily activity composition"
          >
            <strong>{{ activityTotal }}</strong
            ><span>tracked events</span>
          </div>
          <div class="activity-legend">
            @for (activity of activities; track activity.label; let i = $index) {
              <div>
                <i [class]="'activity-swatch activity-swatch-' + i"></i
                ><span>{{ activity.label }}</span
                ><strong>{{ activity.value }}</strong>
              </div>
            }
          </div>
        </div>
        <div class="activity-bars">
          @for (activity of activities; track activity.label) {
            <div class="activity-row">
              <span>{{ activity.label }}</span>
              <div class="activity-track">
                <i [style.width.%]="(100 * activity.value) / maxActivity"></i>
              </div>
              <strong>{{ activity.value }}</strong>
            </div>
          }
        </div>
      </section>
      <div class="dashboard-chart-grid admin-report-trends">
        <app-vendor-bar-chart title="Orders · last 7 days" [points]="orderBars" [maxValue]="maxOrders" />
        <app-vendor-bar-chart title="Paid sales · last 7 days" [points]="salesBars" [maxValue]="maxSales" [currency]="true" />
      </div>
      }
    } @else if (!loadFailed) {
      <p>Loading report…</p>
    }
    </div>
  </section>`,
})
export class AdminReportsComponent implements OnInit {
  private readonly notifications = inject(NotificationService);
  private readonly admin = inject(AdminService);
  private readonly currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
  term = '';
  date = businessDateToday();

  get metrics() {
    if (!this.report) return [];
    const tones = ['blue', 'teal', 'coral', 'amber', 'violet'] as const;
    const payments = this.report.paymentsReceived;
    const metrics = [
      ...this.activities.map((item, i) => ({ ...item, tone: tones[i] })),
      { label: 'Payments received', tone: 'blue' as const,
        value: this.currency.format(payments) },
    ];
    return metrics.filter(item =>
      [this.date, item.label, item.value, String(item.value).replace(/,/g, '')]
        .some(field => String(field).toLowerCase().includes(this.term)));
  }
  report: DailyReport | null = null;
  trendReports: DailyReport[] = [];
  loadFailed = false;
  private requestId = 0;
  get orderBars(): VendorBarPoint[] { return this.trendReports.map((row) => ({ date: row.date, value: row.ordersPlaced })); }
  get salesBars(): VendorBarPoint[] { return this.trendReports.map((row) => ({ date: row.date, value: row.paymentsReceived })); }
  get maxOrders(): number { return Math.max(1, ...this.trendReports.map((row) => row.ordersPlaced)); }
  get maxSales(): number { return Math.max(1, ...this.trendReports.map((row) => row.paymentsReceived)); }
  get activities(): { label: string; value: number }[] {
    if (!this.report) return [];
    return [
      { label: 'Orders placed', value: this.report.ordersPlaced },
      { label: 'Customers logged in', value: this.report.customersLoggedIn },
      { label: 'Vendors joined', value: this.report.vendorsJoined },
      { label: 'Returns', value: this.report.returns },
      { label: 'Replacements', value: this.report.replacements },
    ];
  }
  get maxActivity(): number {
    return Math.max(1, ...this.activities.map((activity) => activity.value));
  }
  get activityTotal(): number {
    return this.activities.reduce((total, activity) => total + activity.value, 0);
  }
  get activityPie(): string {
    if (!this.activityTotal) return 'conic-gradient(#e8edf4 0 100%)';
    const colors = ['#3286d1', '#36b9ae', '#ed8a9d', '#f2b94b', '#8a65d6'];
    let position = 0;
    const stops = this.activities.map((activity, index) => {
      const start = position;
      position += (100 * activity.value) / this.activityTotal;
      return `${colors[index]} ${start}% ${position}%`;
    });
    return `conic-gradient(${stops.join(',')})`;
  }
  ngOnInit(): void {
    this.load();
  }
  load(): void {
    const id = ++this.requestId;
    this.loadFailed = false;
    this.report = null;
    this.trendReports = [];
    if (!this.date) {
      this.loadFailed = true;
      this.notifications.warning('Select a report date.');
      return;
    }
    const dates = businessDateSeries(7, this.date);
    forkJoin(dates.map((date) => this.admin.report(date))).subscribe({
      next: (data) => { if (id === this.requestId) { this.trendReports = data; this.report = data.at(-1) ?? null; } },
      error: () => {
        if (id !== this.requestId) return;
        this.loadFailed = true;
        this.notifications.error('Could not load report trends.');
      },
    });
  }
}
