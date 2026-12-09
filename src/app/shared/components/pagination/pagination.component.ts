import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-shared-pagination',
  templateUrl: './pagination.component.html',
  host: { '[style.display]': '"block"' },
})
export class PaginationComponent {
  readonly page = input(1);
  readonly totalPages = input(1);
  readonly totalItems = input(0);
  readonly pageSize = input(10);
  readonly disabled = input(false);

  readonly pageChange = output<number>();

  readonly canGoPrevious = computed(() => this.page() > 1 && !this.disabled());
  readonly canGoNext = computed(() => this.page() < this.totalPages() && !this.disabled());

  readonly rangeStart = computed(() => {
    if (this.totalItems() === 0) return 0;
    return (this.page() - 1) * this.pageSize() + 1;
  });

  readonly rangeEnd = computed(() => {
    if (this.totalItems() === 0) return 0;
    return Math.min(this.page() * this.pageSize(), this.totalItems());
  });

  previous(): void {
    if (!this.canGoPrevious()) return;
    this.pageChange.emit(this.page() - 1);
  }

  next(): void {
    if (!this.canGoNext()) return;
    this.pageChange.emit(this.page() + 1);
  }
}
