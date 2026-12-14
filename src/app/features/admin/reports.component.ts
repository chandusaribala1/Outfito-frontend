import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService, DailyReport } from '../../core/services/admin.service';
import { MetricCardComponent } from '../../shared/metric-card.component';
import { businessDateToday } from '../../core/utils/business-date';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, MetricCardComponent],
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
          [value]="report.paymentsReceived | number: '1.2-2'"
          prefix="₹"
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
    } @else if (!error) {
      <p>Loading report…</p>
    }
  </section>`,
})
export class AdminReportsComponent implements OnInit {
  private readonly admin = inject(AdminService);
  date = businessDateToday();
  report: DailyReport | null = null;
  error = '';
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
    this.error = '';
    this.report = null;
    this.admin.report(this.date).subscribe({
      next: (data) => (this.report = data),
      error: () => (this.error = 'Could not load this daily report.'),
    });
  }
}
