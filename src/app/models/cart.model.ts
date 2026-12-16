import { Product } from './product.model';

export interface CartItem {
  id: string | number;
  productId: string | number;
  name: string;
  brand: string;
  category: Product['category'];
  image: string;
  price: number;
  salePrice: number;
  size: string;
  quantity: number;
  stockQuantity: number;
  trackingStatus?: string;
}
export interface AddCartItem {
  productId: string | number;
  size: string;
  quantity: number;
}
