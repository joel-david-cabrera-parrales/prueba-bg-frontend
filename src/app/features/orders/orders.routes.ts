import { Routes } from '@angular/router';
import { OrderDetailPageComponent } from './pages/order-detail/order-detail-page.component';
import { OrderHistoryPageComponent } from './pages/order-history/order-history-page.component';
import { CheckoutPageComponent } from './pages/checkout/checkout-page.component';

export const ordersRoutes: Routes = [
  {
    path: 'checkout',
    component: CheckoutPageComponent,
  },
  {
    path: ':serialId',
    component: OrderDetailPageComponent,
  },
  {
    path: '',
    pathMatch: 'full',
    component: OrderHistoryPageComponent,
  },
];

export default ordersRoutes;
