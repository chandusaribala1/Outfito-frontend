import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

export interface DashboardChartPoint {
  label: string;
  value: number;
}

type ChartTone = 'blue' | 'teal';

@Component({
  selector: 'app-dashboard-line-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <article class="portal-panel dashboard-chart-card">
      <header class="dashboard-chart-heading">
        <div>
          <h2>{{ title }}</h2>
          <p>{{ caption }}</p>
        </div>
        <span class="chart-period">Last 7 days</span>
      </header>

      @if (points.length) {
        <svg
          class="dashboard-line-chart"
          [class.dashboard-line-chart--teal]="tone === 'teal'"
          viewBox="0 0 400 230"
          role="img"
          [attr.aria-label]="title + ' over the last seven days'"
        >
          @for (tick of ticks; track tick) {
            <line x1="48" x2="370" [attr.y1]="25 + tick * 36" [attr.y2]="25 + tick * 36" />
            <text x="40" [attr.y]="29 + tick * 36" text-anchor="end">
              {{ (maxValue * (4 - tick)) / 4 | number: '1.0-0' }}
            </text>
          }

          <polyline class="chart-line" [attr.points]="linePoints" />

          @for (point of points; track point.label; let index = $index) {
            <circle [attr.cx]="xPosition(index)" [attr.cy]="yPosition(point.value)" r="4">
              <title>{{ point.label }}: {{ point.value | number: '1.0-2' }}</title>
            </circle>
            <text class="chart-date" [attr.x]="xPosition(index)" y="207" text-anchor="middle">
              {{ point.label | date: 'dd MMM' : 'UTC' }}
            </text>
          }
        </svg>
      } @else {
        <p class="chart-empty">No daily activity is available yet.</p>
      }
    </article>
  `,
})
export class DashboardLineChartComponent {
  @Input({ required: true }) title = '';
  @Input() caption = '';
  @Input() points: DashboardChartPoint[] = [];
  @Input() tone: ChartTone = 'blue';

  readonly ticks = [0, 1, 2, 3, 4];

  get maxValue(): number {
    return Math.max(1, ...this.points.map((point) => point.value));
  }

  get linePoints(): string {
    if (this.points.length < 2) return '';
    return this.points
      .map((point, index) => `${this.xPosition(index)},${this.yPosition(point.value)}`)
      .join(' ');
  }

  xPosition(index: number): number {
    const lastIndex = Math.max(1, this.points.length - 1);
    return 48 + (index * 322) / lastIndex;
  }

  yPosition(value: number): number {
    return 169 - (value / this.maxValue) * 135;
  }
}
