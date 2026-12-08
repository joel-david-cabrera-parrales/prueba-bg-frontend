import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-orders-order-status-badge',
  templateUrl: './order-status-badge.component.html',
  host: { '[style.display]': '"inline-block"' },
})
export class OrderStatusBadgeComponent {
  readonly status = input.required<string>();

  readonly label = computed(() => {
    switch (this.status().toLowerCase()) {
      case 'completed':
        return 'Completada';
      case 'cancelled':
        return 'Cancelada';
      case 'pending':
        return 'Pendiente';
      default:
        return this.status();
    }
  });

  readonly tone = computed<'success' | 'danger' | 'pending'>(() => {
    switch (this.status().toLowerCase()) {
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'danger';
      default:
        return 'pending';
    }
  });
}
