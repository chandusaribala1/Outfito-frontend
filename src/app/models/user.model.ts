export interface User {
  id: string | number;
  fullName: string;
  email: string;
  mobile: string;
  role?: 'CUSTOMER' | 'VENDOR' | 'ADMIN';
  vendorStatus?: string | null;
}
export interface RegisterUser {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  role?: 'CUSTOMER' | 'VENDOR';
  sellingProducts?: string[];
}
