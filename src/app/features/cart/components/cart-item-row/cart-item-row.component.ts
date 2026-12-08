import { Component, computed, input, output, signal } from '@angular/core';
import { Product } from '../../../products/models/product.entity';
import { CartItem } from '../../models/cart.entity';

const PRICE_FORMATTER = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
});

@Component({
  selector: 'app-cart-cart-item-row',
  templateUrl: './cart-item-row.component.html',
  host: { '[style.display]': '"block"' },
})
export class CartItemRowComponent {
  readonly item = input.required<CartItem>();
  readonly product = input<Product | undefined>(undefined);
  readonly isBusy = input(false);
  readonly isUpdating = input(false);
  readonly canIncrease = input(true);

  readonly quantityChange = output<number>();
  readonly removeRequested = output<void>();

  readonly imageUnavailable = signal(false);

  readonly formattedUnitPrice = computed(() => PRICE_FORMATTER.format(this.item().unitPrice));

  readonly formattedSubtotal = computed(() => PRICE_FORMATTER.format(this.item().subtotal));

  onImageError(): void {
    this.imageUnavailable.set(true);
  }

  decreaseQuantity(): void {
    if (!this.isBusy() && this.item().quantity > 1) {
      this.quantityChange.emit(this.item().quantity - 1);
    }
  }

  increaseQuantity(): void {
    if (!this.isBusy() && this.canIncrease()) {
      this.quantityChange.emit(this.item().quantity + 1);
    }
  }

  remove(): void {
    if (!this.isBusy()) {
      this.removeRequested.emit();
    }
  }
}
