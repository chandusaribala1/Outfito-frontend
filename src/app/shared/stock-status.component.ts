import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-stock-status',
  standalone: true,
  template: `@if (availableQuantity <= 0) {
    <span class="stock-status stock-status--out">Out of Stock</span>
  } @else if (availableQuantity <= 5) {
    <span class="stock-status stock-status--low">Few Items Left{{ showQuantity ? ' · ' + availableQuantity + ' available' : '' }}</span>
  } @else {
    <span class="stock-status stock-status--in">In Stock</span>
  }`,
  styles: [`.stock-status{display:inline-flex;align-items:center;width:max-content;max-width:100%;padding:4px 9px;border-radius:999px;font-size:10px;font-weight:700;line-height:1.35}.stock-status--in{color:#176b45;background:#e1f7eb;border:1px solid #a9dfbf}.stock-status--low{color:#9a4d00;background:#fff0c2;border:1px solid #ffd875}.stock-status--out{color:#a52348;background:#ffe5ec;border:1px solid #f7afc0}`],
})
export class StockStatusComponent {
  @Input({ required: true }) availableQuantity!: number;
  @Input() showQuantity = false;
}
