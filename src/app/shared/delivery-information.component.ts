import { DatePipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { businessDateToday } from '../core/utils/business-date';

@Component({
  selector: 'app-delivery-information',
  standalone: true,
  imports: [DatePipe],
  template: `<section class="delivery-info">
    <strong>Delivery information</strong>
    <p>Expected delivery: {{ expectedDeliveryDate | date: 'dd-MMM-yyyy' : 'UTC' }}</p>
    <small>7-day return or replacement available</small>
  </section>`,
  styles: [`.delivery-info{margin:16px 0;padding:14px;border:1px solid #dce8f4;border-radius:12px;background:linear-gradient(110deg,#eff8ff,#f3fcf7)}.delivery-info p{margin:6px 0;color:#36556d;font-weight:700}.delivery-info small{color:#647b8f}`],
})
export class DeliveryInformationComponent {
  @Input() deliveryDays = 5;
  get expectedDeliveryDate(): string {
    const estimate = new Date(`${businessDateToday()}T00:00:00.000Z`);
    estimate.setUTCDate(estimate.getUTCDate() + Math.max(1, this.deliveryDays) - 1);
    return estimate.toISOString();
  }
}
