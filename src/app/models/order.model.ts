
export interface DeliveryAddress {
  fullName: string;
  mobile: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
}
export interface Order {
  id?: string | number;
  userId: string | number;
  createdAt: string;
  status: string;
  address: DeliveryAddress;
  items: OrderItem[];
  total: number;
  subtotal?: number;
  shippingFee?: number;
  paymentStatus?: string;
}
export interface OrderItem {
  id: number;
  productId: string;
  name: string;
  brand: string;
  image: string;
  price: number;
  salePrice: number;
  size: string;
  quantity: number;
  trackingStatus: string;
  expectedDeliveryDate?: string | null;
  deliveredAt?: string | null;
  returnRequestStatus?: string | null;
  replacementRequestStatus?: string | null;
}
