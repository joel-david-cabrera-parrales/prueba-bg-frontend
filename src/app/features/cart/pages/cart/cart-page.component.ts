import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import { Product } from '../../../products/models/product.entity';
import { ProductsService } from '../../../products/services/products.service';
import { ApiRequestError } from '../../../../shared/models/api-request-error.model';
import { ShopTopBarComponent } from '../../../../shared/components/shop-top-bar/shop-top-bar.component';
import { OrderSummaryComponent } from '../../../../shared/components/order-summary/order-summary.component';
import { ToastService } from '../../../../shared/services/toast.service';
import { CartItemRowComponent } from '../../components/cart-item-row/cart-item-row.component';
import { CartService } from '../../services/cart.service';
import { Cart, CartItem } from '../../models/cart.entity';

type CartItemView = CartItem & { product: Product | undefined };

@Component({
  selector: 'app-cart-page',
  imports: [RouterLink, ShopTopBarComponent, OrderSummaryComponent, CartItemRowComponent],
  templateUrl: './cart-page.component.html',
  host: { '[style.display]': '"block"' },
})
export class CartPageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly cartService = inject(CartService);
  private readonly productsService = inject(ProductsService);
  private readonly toastService = inject(ToastService);

  readonly cart = signal<Cart | null>(null);
  readonly products = signal<Product[]>([]);
  readonly isLoading = signal(true);
  readonly loadError = signal('');
  readonly isMutating = signal(false);
  readonly pendingProductId = signal<string | null>(null);
  readonly isClearing = signal(false);

  readonly cartItems = computed<CartItemView[]>(() => {
    const productsById = new Map<string, Product>(
      this.products().map((product): [string, Product] => [product.id, product]),
    );
    return (this.cart()?.items ?? []).map((item) => ({
      ...item,
      product: productsById.get(item.productId),
    }));
  });

  readonly itemCount = computed(() => this.cartItems().reduce((count, item) => count + item.quantity, 0));
  readonly subtotal = computed(() => this.cartItems().reduce((total, item) => total + item.subtotal, 0));
  readonly discountAmount = computed(() => (this.subtotal() > 100 ? this.subtotal() * 0.1 : 0));
  readonly total = computed(() => this.subtotal() - this.discountAmount());

  constructor() {
    this.loadCart();
    this.loadProducts();
  }

  updateQuantity(item: CartItem, quantity: number): void {
    if (this.isMutating() || quantity < 1) {
      return;
    }

    this.mutateCart(this.cartService.updateItem(item.productId, quantity), 'Cantidad actualizada', 'La cantidad del producto se actualizó.', item.productId);
  }

  removeItem(item: CartItem): void {
    if (this.isMutating()) {
      return;
    }

    this.mutateCart(this.cartService.removeItem(item.productId), 'Producto quitado', 'El producto se quitó del carrito.', item.productId);
  }

  clearCart(): void {
    if (this.isMutating() || this.cartItems().length === 0) {
      return;
    }

    this.mutateCart(this.cartService.clearCart(), 'Carrito vacío', 'Se quitaron todos los productos del carrito.', undefined, true);
  }

  canIncrease(item: CartItemView): boolean {
    return !this.isMutating() && (!item.product || item.quantity < item.product.stock);
  }

  private loadProducts(): void {
    this.productsService
      .getProducts({ page: 1, pageSize: 50 })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => this.products.set(response.items),
        error: () => this.products.set([]),
      });
  }

  private mutateCart<T>(request: Observable<T>, successTitle: string, successMessage: string, productId?: string, clearing = false): void {
    this.isMutating.set(true);
    this.pendingProductId.set(productId ?? null);
    this.isClearing.set(clearing);

    request
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.isMutating.set(false);
          this.pendingProductId.set(null);
          this.isClearing.set(false);
        }),
      )
      .subscribe({
        next: () => {
          this.toastService.success(successTitle, successMessage);
          this.loadCart(false);
        },
        error: (error: unknown) =>
          this.toastService.error('No se pudo actualizar el carrito', this.resolveMutationError(error)),
      });
  }

  loadCart(showLoading = true): void {
    if (showLoading) {
      this.isLoading.set(true);
      this.loadError.set('');
    }

    this.cartService
      .getCart()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          if (showLoading) {
            this.isLoading.set(false);
          }
        }),
      )
      .subscribe({
        next: (cart) => this.cart.set(cart),
        error: (error: unknown) => {
          if (isApiRequestError(error) && error.status === 404) {
            this.cart.set(null);
            this.loadError.set('');
            return;
          }

          this.loadError.set(
            showLoading
              ? 'No pudimos cargar tu carrito. Revisa tu conexión e inténtalo de nuevo.'
              : 'No pudimos actualizar tu carrito. Inténtalo de nuevo.',
          );
        },
      });
  }

  private resolveMutationError(error: unknown): string {
    if (isApiRequestError(error)) {
      if (error.status === 409) {
        return error.message || 'No hay suficiente stock para esa cantidad. Actualiza el carrito e inténtalo de nuevo.';
      }

      if (error.status === 0) {
        return 'No pudimos conectar con la tienda. Inténtalo de nuevo.';
      }

      return error.message || 'No pudimos actualizar el carrito. Inténtalo de nuevo.';
    }

    return 'No pudimos actualizar el carrito. Inténtalo de nuevo.';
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
