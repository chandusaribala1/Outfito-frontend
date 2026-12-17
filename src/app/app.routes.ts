import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import {
  customerGuard,
  vendorApprovedGuard,
  vendorStatusGuard,
} from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/home/home.component').then((module) => module.HomeComponent),
    title: 'Outfito · Everyday style',
  },
  {
    path: 'products',
    loadComponent: () =>
      import('./features/products/products.component').then((module) => module.ProductsComponent),
    title: 'Shop all styles · Outfito',
  },
  {
    path: 'category/:name',
    loadComponent: () =>
      import('./features/products/products.component').then((module) => module.ProductsComponent),
    title: 'Shop the edit · Outfito',
  },
  {
    path: 'product/:id',
    loadComponent: () =>
      import('./features/product-details/product-details.component').then(
        (module) => module.ProductDetailsComponent,
      ),
    title: 'Product details · Outfito',
  },
  {
    path: 'cart',
    canActivate: [customerGuard],
    loadComponent: () =>
      import('./features/cart/cart.component').then((module) => module.CartComponent),
    title: 'Shopping bag · Outfito',
  },
  {
    path: 'profile',
    canActivate: [customerGuard],
    loadComponent: () =>
      import('./features/profile/profile.component').then((module) => module.ProfileComponent),
    title: 'My profile · Outfito',
  },
  {
    path: 'login',
    data: { authPage: true },
    loadComponent: () =>
      import('./features/login/login.component').then((module) => module.LoginComponent),
    title: 'Login · Outfito',
  },
  {
    path: 'register',
    data: { authPage: true },
    loadComponent: () =>
      import('./features/register/register.component').then((module) => module.RegisterComponent),
    title: 'Create account · Outfito',
  },
  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/checkout/checkout.component').then((module) => module.CheckoutComponent),
    title: 'Checkout · Outfito',
  },
  {
    path: 'order-confirmation/:id',
    canActivate: [customerGuard],
    loadComponent: () =>
      import('./features/order-confirmation/order-confirmation.component').then(
        (module) => module.OrderConfirmationComponent,
      ),
    title: 'Order confirmed · Outfito',
  },
  {
    path: 'orders',
    canActivate: [customerGuard],
    loadComponent: () =>
      import('./features/orders/orders.component').then((module) => module.OrdersComponent),
    title: 'My orders · Outfito',
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/admin/admin-layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/dashboard.component').then((m) => m.AdminDashboardComponent),
        title: 'Admin dashboard · Outfito',
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./features/admin/reports.component').then((m) => m.AdminReportsComponent),
        title: 'Daily reports · Outfito',
      },
      {
        path: 'orders',
        loadComponent: () => import('./features/admin/orders.component').then((m) => m.AdminOrdersComponent),
        title: 'Platform orders · Outfito',
      },
      {
        path: 'products',
        loadComponent: () => import('./features/admin/products.component').then((m) => m.AdminProductsComponent),
        title: 'Product inventory · Outfito',
      },
      {
        path: 'vendors',
        loadComponent: () =>
          import('./features/admin/vendors.component').then((m) => m.AdminVendorsComponent),
        title: 'Vendor management · Outfito',
      },
      {
        path: 'vendors/new',
        loadComponent: () =>
          import('./features/admin/vendor-form.component').then((m) => m.AdminVendorFormComponent),
        title: 'Add vendor · Outfito',
      },
      {
        path: 'vendors/:id/edit',
        loadComponent: () =>
          import('./features/admin/vendor-form.component').then((m) => m.AdminVendorFormComponent),
        title: 'Edit vendor · Outfito',
      },
    ],
  },
  {
    path: 'vendor/status',
    canActivate: [vendorStatusGuard],
    loadComponent: () =>
      import('./features/vendor/status.component').then((m) => m.VendorStatusComponent),
    title: 'Vendor application · Outfito',
  },
  {
    path: 'vendor',
    canActivate: [vendorApprovedGuard],
    loadComponent: () =>
      import('./features/vendor/vendor-layout.component').then((m) => m.VendorLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/vendor/dashboard.component').then((m) => m.VendorDashboardComponent),
        title: 'Vendor dashboard · Outfito',
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./features/vendor/reports.component').then((m) => m.VendorReportsComponent),
        title: 'Vendor reports · Outfito',
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./features/vendor/orders.component').then((m) => m.VendorOrdersComponent),
        title: 'Vendor orders · Outfito',
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./features/vendor/products.component').then((m) => m.VendorProductsComponent),
        title: 'My products · Outfito',
      },
      {
        path: 'products/new',
        loadComponent: () =>
          import('./features/vendor/product-form.component').then(
            (m) => m.VendorProductFormComponent,
          ),
        title: 'Add product · Outfito',
      },
      {
        path: 'products/:id/edit',
        loadComponent: () =>
          import('./features/vendor/product-form.component').then(
            (m) => m.VendorProductFormComponent,
          ),
        title: 'Edit product · Outfito',
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
