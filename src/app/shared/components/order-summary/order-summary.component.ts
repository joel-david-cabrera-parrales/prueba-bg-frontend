import { Component, computed, input } from '@angular/core';

export interface OrderSummaryItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

const PRICE_FORMATTER = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
});

@Component({
  selector: 'app-shared-order-summary',
  templateUrl: './order-summary.component.html',
  host: { '[style.display]': '"block"' },
})
export class OrderSummaryComponent {
  readonly items = input<readonly OrderSummaryItem[]>([]);
  readonly subtotal = input(0);
  readonly discountAmount = input(0);
  readonly total = input(0);
  readonly showItems = input(true);
  readonly totalLabel = input('Total');

  readonly itemCount = computed(() => this.items().reduce((count, item) => count + item.quantity, 0));

  formatPrice(amount: number): string {
    return PRICE_FORMATTER.format(amount);
  }
}
