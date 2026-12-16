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
  imports: [CommonModule, FormsModule, MetricCardComponent, VendorBarChartComponent],
  template: `<section>
    <header class="admin-heading">
      <div>
        <span class="eyebrow">Outfito administration</span>
        <h1>Daily reports</h1>
      </div>
    </header>
    <div class="admin-date">
      <label for="reportDate">Report date</label
      ><input id="reportDate" type="date" [(ngModel)]="date" (change)="load()" />
    </div>
    @if (error) {
      <p class="error-message">{{ error }}</p>
    }
    @if (report) {
      <div class="admin-grid">
        <app-metric-card label="Orders placed" [value]="report.ordersPlaced" tone="blue" />
        <app-metric-card
          label="Customers logged in"
          [value]="report.customersLoggedIn"
          tone="teal"
        />
        <app-metric-card label="Vendors joined" [value]="report.vendorsJoined" tone="coral" />
        <app-metric-card label="Returns" [value]="report.returns" tone="amber" />
        <app-metric-card label="Replacements" [value]="report.replacements" tone="violet" />
        <app-metric-card
          label="Payments received"
          [value]="report.paymentsReceived | currency: 'INR' : 'symbol' : '1.2-2'"
          tone="blue"
        />
      </div>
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
    } @else if (!error) {
      <p>Loading report…</p>
    }
  </section>`,
})
export class AdminReportsComponent implements OnInit {
  private readonly admin = inject(AdminService);
  date = businessDateToday();
  report: DailyReport | null = null;
  trendReports: DailyReport[] = [];
  error = '';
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
    this.error = '';
    this.report = null;
    this.trendReports = [];
    if (!this.date) { this.error = 'Select a report date.'; return; }
    const dates = businessDateSeries(7, this.date);
    forkJoin(dates.map((date) => this.admin.report(date))).subscribe({
      next: (data) => { if (id === this.requestId) { this.trendReports = data; this.report = data.at(-1) ?? null; } },
      error: () => { if (id === this.requestId) this.error = 'Could not load report trends.'; },
    });
  }
}
