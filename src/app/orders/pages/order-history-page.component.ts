import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ApiRequestError } from '../../shared/models/api-request-error.model';
import { ShopTopBarComponent } from '../../shared/components/shop-top-bar.component';
import { CartService } from '../../cart/services/cart.service';
import { OrderSummary } from '../models/order.entity';
import { OrdersService } from '../services/orders.service';

const PRICE_FORMATTER = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
});

const DATE_FORMATTER = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

@Component({
  selector: 'app-orders-history-page',
  imports: [RouterLink, ShopTopBarComponent],
  templateUrl: './order-history-page.component.html',
  host: { '[style.display]': '"block"' },
})
export class OrderHistoryPageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly ordersService = inject(OrdersService);
  private readonly cartService = inject(CartService);

  readonly orders = signal<OrderSummary[]>([]);
  readonly cartCount = signal(0);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  readonly sortedOrders = computed(() =>
    [...this.orders()].sort((a, b) => b.orderDate.getTime() - a.orderDate.getTime()),
  );

  constructor() {
    this.loadOrders();
    this.loadCartCount();
  }

  loadOrders(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.ordersService
      .getOrders()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (orders) => this.orders.set(orders),
        error: (error: unknown) => {
          this.errorMessage.set(this.resolveError(error));
        },
      });
  }

  formatPrice(amount: number): string {
    return PRICE_FORMATTER.format(amount);
  }

  formatDate(date: Date): string {
    return Number.isNaN(date.getTime()) ? 'Fecha no disponible' : DATE_FORMATTER.format(date);
  }

  statusLabel(status: string): string {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'Completada';
      case 'cancelled':
        return 'Cancelada';
      case 'pending':
        return 'Pendiente';
      default:
        return status;
    }
  }

  statusTone(status: string): 'success' | 'danger' | 'pending' {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'danger';
      default:
        return 'pending';
    }
  }

  private loadCartCount(): void {
    this.cartService
      .getCart()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (cart) => this.cartCount.set(cart.items.reduce((count, item) => count + item.quantity, 0)),
        error: () => this.cartCount.set(0),
      });
  }

  private resolveError(error: unknown): string {
    if (isApiRequestError(error) && error.status === 0) {
      return 'No pudimos conectar con la tienda. Revisa tu conexión e inténtalo de nuevo.';
    }

    return 'No pudimos cargar tus órdenes. Inténtalo de nuevo.';
  }
}

function isApiRequestError(error: unknown): error is ApiRequestError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof error.status === 'number' &&
    'message' in error &&
    typeof error.message === 'string'
  );
}
