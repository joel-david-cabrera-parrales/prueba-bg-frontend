import { Routes } from '@angular/router';
import { ProductCatalogPageComponent } from './pages/product-list/product-catalog-page.component';

export const productsRoutes: Routes = [
  {
    path: '',
    component: ProductCatalogPageComponent,
  },
];

export default productsRoutes;
