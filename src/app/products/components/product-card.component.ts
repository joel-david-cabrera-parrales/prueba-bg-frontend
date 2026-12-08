import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Product } from '../models/product.entity';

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
  @Input({ required: true }) product!: Product;
  @Input() isAdding = false;
  @Input() isBusy = false;
  @Output() addRequested = new EventEmitter<Product>();

  imageUnavailable = false;

  get formattedPrice(): string {
    return PRICE_FORMATTER.format(this.product.price);
  }

  onImageError(): void {
    this.imageUnavailable = true;
  }

  requestAdd(): void {
    this.addRequested.emit(this.product);
  }
}
