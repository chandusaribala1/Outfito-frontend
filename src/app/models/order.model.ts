import { CartItem } from './cart.model';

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
  items: CartItem[];
  total: number;
  subtotal?: number;
  shippingFee?: number;
  paymentStatus?: string;
}
