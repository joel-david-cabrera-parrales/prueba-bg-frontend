import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ApiRequestError } from '../../../../shared/models/api-request-error.model';
import { ShopTopBarComponent } from '../../../../shared/components/shop-top-bar/shop-top-bar.component';
import { OrderSummaryComponent } from '../../../../shared/components/order-summary/order-summary.component';
import { ToastService } from '../../../../shared/services/toast.service';
import { Cart, CartItem } from '../../../cart/models/cart.entity';
import { CartService } from '../../../cart/services/cart.service';
import { CreatedOrder } from '../../models/order.entity';
import { OrdersService } from '../../services/orders.service';

type PaymentOption = 'card' | 'transfer';

const PRICE_FORMATTER = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
});

@Component({
  selector: 'app-orders-checkout-page',
  imports: [RouterLink, ShopTopBarComponent, OrderSummaryComponent],
  templateUrl: './checkout-page.component.html',
  host: { '[style.display]': '"block"' },
})
export class CheckoutPageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly cartService = inject(CartService);
  private readonly ordersService = inject(OrdersService);
  private readonly toastService = inject(ToastService);

  readonly cart = signal<Cart | null>(null);
  readonly isLoading = signal(true);
  readonly loadError = signal('');
  readonly isSubmitting = signal(false);
  readonly paymentOption = signal<PaymentOption>('card');
  readonly createdOrder = signal<CreatedOrder | null>(null);

  readonly items = computed<CartItem[]>(() => this.cart()?.items ?? []);
  readonly itemCount = computed(() => this.items().reduce((count, item) => count + item.quantity, 0));
  readonly subtotal = computed(() => this.items().reduce((total, item) => total + item.subtotal, 0));
  readonly estimatedDiscount = computed(() => (this.subtotal() > 100 ? this.subtotal() * 0.1 : 0));
  readonly estimatedTotal = computed(() => this.subtotal() - this.estimatedDiscount());

  constructor() {
    this.loadCart();
  }

  loadCart(): void {
    this.isLoading.set(true);
    this.loadError.set('');

    this.cartService
      .getCart()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (cart) => this.cart.set(cart),
        error: (error: unknown) => {
          if (isApiRequestError(error) && error.status === 404) {
            this.cart.set(null);
            return;
          }

          this.loadError.set('No pudimos cargar el resumen de compra. Inténtalo de nuevo.');
        },
      });
  }

  setPaymentOption(option: PaymentOption): void {
    this.paymentOption.set(option);
  }

  confirmPurchase(): void {
    if (this.isSubmitting() || this.items().length === 0) {
      return;
    }

    this.isSubmitting.set(true);

    // El método elegido es solo visual: el API crea la orden, pero no procesa pagos.
    this.ordersService
      .createOrder()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSubmitting.set(false)),
      )
      .subscribe({
        next: (order) => {
          this.createdOrder.set(order);
          this.toastService.success('Orden creada', `La orden ${order.serialId} quedó registrada. No se realizó ningún cobro.`);
        },
        error: (error: unknown) =>
          this.toastService.error('No se pudo confirmar la compra', this.resolveSubmitError(error)),
      });
  }

  formatPrice(amount: number): string {
    return PRICE_FORMATTER.format(amount);
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('es-MX', { dateStyle: 'long', timeStyle: 'short' }).format(date);
  }

  private resolveSubmitError(error: unknown): string {
    if (isApiRequestError(error)) {
      if (error.status === 409) {
        return 'El stock de uno o más productos cambió. Vuelve al carrito y revisa las cantidades.';
      }

      if (error.status === 400) {
        return 'El carrito está vacío o ya no se puede confirmar. Revisa los productos e inténtalo de nuevo.';
      }

      if (error.status === 0) {
        return 'No pudimos conectar con la tienda. Inténtalo de nuevo.';
      }

      return error.message || 'No pudimos crear la orden. Inténtalo de nuevo.';
    }

    return 'No pudimos crear la orden. Inténtalo de nuevo.';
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
