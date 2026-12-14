import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { VendorReport, VendorService } from '../../core/services/vendor.service';
import { businessDateToday } from '../../core/utils/business-date';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `<section>
    <header class="vendor-heading">
      <div>
        <span class="eyebrow">Sales activity</span>
        <h1>Reports</h1>
      </div>
    </header>
    <div class="vendor-date">
      <label for="vendorReportDate">Report date</label
      ><input id="vendorReportDate" type="date" [(ngModel)]="date" (change)="load()" />
    </div>
    @if (error) {
      <p class="error-message">{{ error }}</p>
    }
    @if (rows.length) {
      <p class="report-summary">
        Selected day: {{ rows[6].dailyOrders }} orders ·
        {{ rows[6].dailySales | currency: 'INR' }} paid sales
      </p>
      <div class="report-charts">
        <article class="vendor-panel">
          <h2>Orders · last 7 days</h2>
          <div class="bar-chart" role="img" aria-label="Daily order counts">
            @for (row of rows; track row.date) {
              <div class="bar-column">
                <strong>{{ row.dailyOrders }}</strong>
                <div class="bar-track">
                  <div
                    class="bar-fill"
                    [style.height.%]="(100 * row.dailyOrders) / maxOrders"
                  ></div>
                </div>
                <small>{{ row.date | date: 'dd MMM' : 'UTC' }}</small>
              </div>
            }
          </div>
        </article>
        <article class="vendor-panel">
          <h2>Paid sales · last 7 days</h2>
          <svg
            class="sales-chart"
            viewBox="0 0 340 210"
            role="img"
            aria-label="Daily paid sales trend"
          >
            @for (tick of [0, 1, 2, 3, 4]; track tick) {
              <line
                x1="55"
                x2="325"
                [attr.y1]="20 + tick * 35"
                [attr.y2]="20 + tick * 35"
                stroke="#e0e5ef"
              />
              <text x="49" [attr.y]="24 + tick * 35" text-anchor="end" font-size="9">
                {{ (maxSales * (4 - tick)) / 4 | number: '1.0-0' }}
              </text>
            }
            <polyline
              [attr.points]="salesPoints"
              fill="none"
              stroke="#7950dc"
              stroke-width="3"
              stroke-linejoin="round"
            />
            @for (row of rows; track row.date; let i = $index) {
              <circle
                [attr.cx]="55 + i * 45"
                [attr.cy]="160 - (140 * row.dailySales) / maxSales"
                r="4"
                fill="#ec4899"
              >
                <title>{{ row.date }}: {{ row.dailySales | currency: 'INR' }}</title>
              </circle>
              <text [attr.x]="55 + i * 45" y="180" text-anchor="middle" font-size="9">
                {{ row.date | date: 'dd MMM' : 'UTC' }}
              </text>
            }</svg
          ><small>Revenue in INR · paid orders only</small>
        </article>
      </div>
    } @else if (!error) {
      <p>Loading report…</p>
    }
  </section>`,
})
export class VendorReportsComponent implements OnInit {
  private readonly vendors = inject(VendorService);
  date = businessDateToday();
  rows: VendorReport[] = [];
  private requestId = 0;
  get maxOrders(): number {
    return Math.max(1, ...this.rows.map((r) => r.dailyOrders));
  }
  get maxSales(): number {
    return Math.max(1, ...this.rows.map((r) => r.dailySales));
  }
  get salesPoints(): string {
    return this.rows
      .map((r, i) => `${55 + i * 45},${160 - (140 * r.dailySales) / this.maxSales}`)
      .join(' ');
  }
  error = '';
  ngOnInit(): void {
    this.load();
  }
  load(): void {
    const id = ++this.requestId;
    this.rows = [];
    this.error = '';
    if (!this.date) {
      this.error = 'Select a report date.';
      return;
    }
    const end = new Date(this.date + 'T00:00:00Z');
    const dates = Array.from({ length: 7 }, (_, i) =>
      new Date(end.getTime() - (6 - i) * 86400000).toISOString().slice(0, 10),
    );
    forkJoin(dates.map((date) => this.vendors.report(date))).subscribe({
      next: (data) => {
        if (id === this.requestId) this.rows = data;
      },
      error: () => {
        if (id === this.requestId) this.error = 'Could not load this report.';
      },
    });
  }
}
