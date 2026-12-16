import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

export interface VendorBarPoint { date: string; value: number; }

@Component({
  selector: 'app-vendor-bar-chart',
  standalone: true,
  imports: [CommonModule],
  template: `<article class="vendor-panel">
    <h2>{{ title }}</h2>
    <div class="bar-chart" role="img" [attr.aria-label]="title">
      @for (point of points; track point.date) {
        <div class="bar-column">
          <strong>{{ currency ? (point.value | currency: 'INR' : 'symbol' : '1.0-0') : (point.value | number: '1.0-0') }}</strong>
          <div class="bar-track"><div class="bar-fill" [class.bar-fill-sales]="currency" [style.height.%]="maxValue ? 100 * point.value / maxValue : 0"></div></div>
          <small>{{ point.date | date: 'dd MMM' : 'UTC' }}</small>
        </div>
      }
    </div>
  </article>`,
})
export class VendorBarChartComponent {
  @Input({ required: true }) title = '';
  @Input() points: VendorBarPoint[] = [];
  @Input() currency = false;
  @Input() maxValue = 1;
}
