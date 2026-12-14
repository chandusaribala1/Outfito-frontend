import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'discount',
  standalone: true,
})
export class DiscountPipe implements PipeTransform {
  transform(originalPrice: number, salePrice: number): string {
    if (!originalPrice || salePrice >= originalPrice) return '0% OFF';
    return `${Math.round(((originalPrice - salePrice) / originalPrice) * 100)}% OFF`;
  }
}
