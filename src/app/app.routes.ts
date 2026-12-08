import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  {
    path: 'auth',
    canMatch: [guestGuard],
    loadChildren: () => import('./auth/auth.routes'),
  },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      {
        path: 'products',
        loadChildren: () => import('./products/products.routes'),
      },
      {
        path: 'cart',
        loadChildren: () => import('./cart/cart.routes'),
      },
      {
        path: 'orders',
        loadChildren: () => import('./orders/orders.routes'),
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
