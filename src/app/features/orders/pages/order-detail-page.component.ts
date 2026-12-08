import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ApiRequestError } from '../../shared/models/api-request-error.model';
import { ShopTopBarComponent } from '../../shared/components/shop-top-bar.component';
import { CartService } from '../../cart/services/cart.service';
import { OrderDetail } from '../models/order.entity';
import { OrdersService } from '../services/orders.service';

const PRICE_FORMATTER = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
});

const DATE_FORMATTER = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'long',
  timeStyle: 'short',
});

@Component({
  selector: 'app-orders-order-detail-page',
  imports: [RouterLink, ShopTopBarComponent],
  templateUrl: './order-detail-page.component.html',
  host: { '[style.display]': '"block"' },
})
export class OrderDetailPageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly ordersService = inject(OrdersService);
  private readonly cartService = inject(CartService);

  readonly order = signal<OrderDetail | null>(null);
  readonly cartCount = signal(0);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  constructor() {
    this.loadOrder();
    this.loadCartCount();
  }

  loadOrder(): void {
    const rawSerialId = this.route.snapshot.paramMap.get('serialId');
    const serialId = Number(rawSerialId);

    if (!rawSerialId || !Number.isSafeInteger(serialId) || serialId < 1) {
      this.isLoading.set(false);
      this.errorMessage.set('El identificador de la orden no es válido.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.ordersService
      .getOrderById(serialId)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (order) => this.order.set(order),
        error: (error: unknown) => {
          this.errorMessage.set(
            isApiRequestError(error) && error.status === 404
              ? 'No encontramos esa orden en tu cuenta.'
              : 'No pudimos cargar el detalle de la orden. Inténtalo de nuevo.',
          );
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

  private loadCartCount(): void {
    this.cartService
      .getCart()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (cart) => this.cartCount.set(cart.items.reduce((count, item) => count + item.quantity, 0)),
        error: () => this.cartCount.set(0),
      });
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
