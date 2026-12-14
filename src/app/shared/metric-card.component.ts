import { Component, Input } from '@angular/core';

type MetricTone = 'violet' | 'teal' | 'coral' | 'amber' | 'blue';

@Component({
  selector: 'app-metric-card',
  standalone: true,
  template: `<article [class]="'metric-card metric-card--' + tone">
    <span>{{ label }}</span>
    <strong>{{ prefix }}{{ value }}</strong>
  </article>`,
})
export class MetricCardComponent {
  @Input({ required: true }) label = '';
  @Input({ required: true }) value: string | number | null = '';
  @Input() prefix = '';
  @Input() tone: MetricTone = 'violet';
}
