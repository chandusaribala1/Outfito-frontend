import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_URL } from '../config/api.config';
import { PageResult } from '../../models/page.model';

export interface VendorStatus {
  id: number;
  fullName: string;
  role: string;
  vendorStatus: string;
}
export interface VendorDashboard {
  totalProducts: number;
  ordersReceived: number;
  salesAmount: number;
}
export interface VendorReport {
  date: string;
  dailyOrders: number;
  dailySales: number;
}
export interface VendorProduct {
  id: string;
  name: string;
  brand: string;
  category: 'Men' | 'Women' | 'Kids';
  subcategory: string;
  description: string;
  price: number;
  salePrice: number;
  sizes: string[];
  image: string;
  stockQuantity: number;
  deliveryDays: number;
}
export interface VendorProductData extends VendorProduct {}
export interface VendorOrderItem {
  id: number;
  productId: string;
  name: string;
  brand: string;
  image: string;
  salePrice: number;
  size: string;
  quantity: number;
  trackingStatus: string;
  expectedDeliveryDate: string | null;
  deliveredAt: string | null;
  returnRequestStatus: string | null;
  replacementRequestStatus: string | null;
  currentStock: number | null;
}
export interface VendorOrder {
  id: number;
  createdAt: string;
  status: string;
  address: {
    fullName: string;
    mobile: string;
    addressLine: string;
    city: string;
    state: string;
    postalCode: string;
  };
  items: VendorOrderItem[];
  salesAmount: number;
}
export type VendorOrderPage = PageResult<VendorOrder>;

@Injectable({ providedIn: 'root' })
export class VendorService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_URL}/vendor`;
  status() {
    return this.http.get<VendorStatus>(`${this.base}/status`);
  }
  dashboard() {
    return this.http.get<VendorDashboard>(`${this.base}/dashboard`);
  }
  report(date: string) {
    return this.http.get<VendorReport>(`${this.base}/reports/daily`, { params: { date } });
  }
  products() {
    return this.http.get<VendorProduct[]>(`${this.base}/products`);
  }
  createProduct(product: VendorProductData, image: File) {
    return this.http.post<VendorProduct>(`${this.base}/products`, this.multipart(product, image));
  }
  updateProduct(id: string, product: VendorProductData, image?: File) {
    return this.http.put<VendorProduct>(
      `${this.base}/products/${id}`,
      image ? this.multipart(product, image) : product,
    );
  }
  private multipart(product: VendorProductData, image: File): FormData {
    const data = new FormData();
    // Existing DTO requires a nonblank image; backend replaces this with the stored URL.
    data.append(
      'product',
      new Blob([JSON.stringify({ ...product, image: product.image || 'pending-upload' })], {
        type: 'application/json',
      }),
    );
    data.append('image', image);
    return data;
  }
  deleteProduct(id: string) {
    return this.http.delete<void>(`${this.base}/products/${id}`);
  }
  orders(page = 0, size = 10) {
    return this.http.get<VendorOrderPage>(`${this.base}/orders`, { params: { page, size } });
  }
  updateTracking(orderId: number, itemId: number, status: string) {
    return this.http.patch<VendorOrder>(`${this.base}/orders/${orderId}/items/${itemId}/tracking`, {
      status,
    });
  }
  updateExpectedDelivery(orderId: number, itemId: number, date: string) {
    return this.http.patch<VendorOrder>(
      `${this.base}/orders/${orderId}/items/${itemId}/delivery-date`, { date },
    );
  }
}
