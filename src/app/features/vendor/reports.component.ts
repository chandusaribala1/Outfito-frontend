import { NotificationService } from '../../core/services/notification.service';
import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { VendorReport, VendorService } from '../../core/services/vendor.service';
import { businessDateToday } from '../../core/utils/business-date';
import { MetricCardComponent } from '../../shared/metric-card.component';
import { VendorBarChartComponent, VendorBarPoint } from '../../shared/vendor-bar-chart.component';

@Component({
  standalone: true,
  imports: [CurrencyPipe, FormsModule, MetricCardComponent, VendorBarChartComponent],
  template: `<section class="vendor-report-page">
    <header class="vendor-heading vendor-report-heading">
      <div><span class="eyebrow">Sales activity</span><h1>Reports</h1></div>
      <div class="report-kpis">
        <app-metric-card label="Selected day · orders" [value]="selectedReport?.dailyOrders ?? 0" tone="blue" />
        <app-metric-card label="Selected day · paid sales" [value]="(selectedReport?.dailySales ?? 0) | currency: 'INR' : 'symbol' : '1.2-2'" tone="teal" />
      </div>
    </header>
    <div class="vendor-date"><label for="vendorReportDate">Report date</label><input id="vendorReportDate" type="date" [(ngModel)]="date" (change)="load()" /></div>
    @if (rows.length) {
      <div class="report-charts">
        <app-vendor-bar-chart title="Orders · last 7 days" [points]="orderBars" [maxValue]="maxOrders" />
        <app-vendor-bar-chart title="Paid sales · last 7 days" [points]="salesBars" [maxValue]="maxSales" [currency]="true" />
      </div>
    } @else if (!loadFailed) { <p>Loading report…</p> }
  </section>`,
})
export class VendorReportsComponent implements OnInit {
  private readonly notifications = inject(NotificationService);
  private readonly vendors = inject(VendorService);
  date = businessDateToday();
  rows: VendorReport[] = [];
  loadFailed = false;
  private requestId = 0;
  get selectedReport(): VendorReport | undefined { return this.rows.find((row) => row.date === this.date); }
  get orderBars(): VendorBarPoint[] { return this.rows.map((row) => ({ date: row.date, value: row.dailyOrders })); }
  get salesBars(): VendorBarPoint[] { return this.rows.map((row) => ({ date: row.date, value: row.dailySales })); }
  get maxOrders(): number { return Math.max(1, ...this.rows.map((row) => row.dailyOrders)); }
  get maxSales(): number { return Math.max(1, ...this.rows.map((row) => row.dailySales)); }
  ngOnInit(): void { this.load(); }
  load(): void {
    const id = ++this.requestId;
    this.rows = [];
    this.loadFailed = false;
    if (!this.date) {
      this.loadFailed = true;
      this.notifications.warning('Select a report date.');
      return;
    }
    const end = new Date(this.date + 'T00:00:00Z');
    const dates = Array.from({ length: 7 }, (_, i) => new Date(end.getTime() - (6 - i) * 86400000).toISOString().slice(0, 10));
    forkJoin(dates.map((day) => this.vendors.report(day))).subscribe({
      next: (data) => { if (id === this.requestId) this.rows = data; },
      error: () => {
        if (id !== this.requestId) return;
        this.loadFailed = true;
        this.notifications.error('Could not load this report.');
      },
    });
  }
}
