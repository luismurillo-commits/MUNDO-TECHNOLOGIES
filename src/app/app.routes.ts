import { Routes } from '@angular/router';
import { CatalogComponent } from './pages/catalog.component';
import { NewOrderComponent } from './pages/new-order.component';
import { OrderHistoryComponent } from './pages/order-history.component';
import { OrderDetailComponent } from './pages/order-detail.component';
import { ProductDetailComponent } from './pages/product-detail.component';

export const routes: Routes = [
  { path: '', component: CatalogComponent },
  { path: 'comprar', component: NewOrderComponent },
  { path: 'producto/:id', component: ProductDetailComponent },
  { path: 'historial', component: OrderHistoryComponent },
  { path: 'pedidos/:id', component: OrderDetailComponent },
  { path: '**', redirectTo: '' }
];
