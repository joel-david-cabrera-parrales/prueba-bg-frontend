import { Component, computed, input, output, signal } from '@angular/core';
import { Product } from '../../models/product.entity';

const PRICE_FORMATTER = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
});

@Component({
  selector: 'app-products-product-card',
  templateUrl: './product-card.component.html',
  host: { '[style.display]': '"block"' },
})
export class ProductCardComponent {
  readonly product = input.required<Product>();
  readonly isAdding = input(false);
  readonly isBusy = input(false);
  readonly addRequested = output<Product>();

  readonly imageUnavailable = signal(false);

  readonly formattedPrice = computed(() => PRICE_FORMATTER.format(this.product().price));

  onImageError(): void {
    this.imageUnavailable.set(true);
  }

  requestAdd(): void {
    this.addRequested.emit(this.product());
  }
}
