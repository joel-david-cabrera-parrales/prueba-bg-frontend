import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  {
    path: 'auth',
    canMatch: [guestGuard],
    loadChildren: () => import('./features/auth/auth.routes'),
  },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      {
        path: 'products',
        loadChildren: () => import('./features/products/products.routes'),
      },
      {
        path: 'cart',
        loadChildren: () => import('./features/cart/cart.routes'),
      },
      {
        path: 'orders',
        loadChildren: () => import('./features/orders/orders.routes'),
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'products',
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
