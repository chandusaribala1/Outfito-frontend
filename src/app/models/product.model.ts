export interface Product {
  id: string | number;
  name: string;
  brand: string;
  category: 'Men' | 'Women' | 'Kids';
  subcategory: string;
  description: string;
  price: number;
  salePrice: number;
  rating: number;
  sizes: string[];
  image: string;
  isNew?: boolean;
  featured?: boolean;
  deliveryDays?: number;
  stockQuantity: number;
}
