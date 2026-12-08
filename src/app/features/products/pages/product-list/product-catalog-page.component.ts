import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { ApiRequestError } from '../../../../shared/models/api-request-error.model';
import { ShopTopBarComponent } from '../../../../shared/components/shop-top-bar/shop-top-bar.component';
import { CartService } from '../../../cart/services/cart.service';
import { Product } from '../../models/product.entity';
import { ProductsService } from '../../services/products.service';
import { ProductCardComponent } from '../../components/product-card/product-card.component';

type SortOrder = 'name' | 'price-asc' | 'price-desc';
type Feedback = { kind: 'success' | 'error'; message: string };

const PRICE_FORMATTER = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
});

@Component({
  selector: 'app-products-catalog-page',
  imports: [ProductCardComponent, ShopTopBarComponent],
  templateUrl: './product-catalog-page.component.html',
  host: { '[style.display]': '"block"' },
})
export class ProductCatalogPageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly productsService = inject(ProductsService);
  private readonly cartService = inject(CartService);

  readonly products = signal<Product[]>([]);
  readonly isLoading = signal(true);
  readonly loadError = signal('');
  readonly searchQuery = signal('');
  readonly selectedCategory = signal('');
  readonly inStockOnly = signal(false);
  readonly sortOrder = signal<SortOrder>('name');
  readonly addingProductId = signal<string | null>(null);
  readonly cartItemCount = signal(0);
  readonly feedback = signal<Feedback | null>(null);
  readonly skeletonCards = [1, 2, 3, 4, 5, 6];

  readonly categories = computed(() =>
    [...new Set(this.products().map((product) => product.category.trim()).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, 'es'),
    ),
  );
  readonly categoryCounts = computed(
    () =>
      new Map<string, number>(
        this.categories().map(
          (category): [string, number] => [
            category,
            this.products().filter((product) => product.category === category).length,
          ],
        ),
      ),
  );

  readonly filteredProducts = computed(() => {
    const query = normalize(this.searchQuery());
    const category = this.selectedCategory();
    const inStockOnly = this.inStockOnly();

    const matchingProducts = this.products().filter((product) => {
      const matchesQuery =
        !query || normalize(`${product.name} ${product.code} ${product.sku} ${product.category}`).includes(query);
      const matchesCategory = !category || product.category === category;
      const matchesStock = !inStockOnly || product.stock > 0;

      return matchesQuery && matchesCategory && matchesStock;
    });

    return [...matchingProducts].sort((a, b) => {
      switch (this.sortOrder()) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        default:
          return a.name.localeCompare(b.name, 'es');
      }
    });
  });

  constructor() {
    this.loadProducts();
    this.loadCartCount();
  }

  loadProducts(): void {
    this.isLoading.set(true);
    this.loadError.set('');

    this.productsService
      .getProducts()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (products) => this.products.set(products.filter((product) => product.isActive)),
        error: () => this.loadError.set('No pudimos cargar el catálogo. Revisa tu conexión e inténtalo de nuevo.'),
      });
  }

  private loadCartCount(): void {
    this.cartService
      .getCart()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (cart) => this.cartItemCount.set(cart.items.reduce((count, item) => count + item.quantity, 0)),
        error: () => this.cartItemCount.set(0),
      });
  }

  onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  clearSearch(): void {
    this.searchQuery.set('');
  }

  onCategoryChange(category: string): void {
    this.selectedCategory.set(category);
  }

  onStockFilterChange(event: Event): void {
    this.inStockOnly.set((event.target as HTMLInputElement).checked);
  }

  onSortChange(event: Event): void {
    this.sortOrder.set((event.target as HTMLSelectElement).value as SortOrder);
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedCategory.set('');
    this.inStockOnly.set(false);
    this.sortOrder.set('name');
    this.feedback.set(null);
  }

  addToCart(product: Product): void {
    if (this.addingProductId() || product.stock < 1) {
      return;
    }

    this.addingProductId.set(product.id);
    this.feedback.set(null);

    this.cartService
      .addItem(product.id, 1)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.addingProductId.set(null)),
      )
      .subscribe({
        next: () => {
          this.feedback.set({ kind: 'success', message: `${product.name} se agregó al carrito.` });
          this.loadCartCount();
        },
        error: (error: unknown) => this.feedback.set({ kind: 'error', message: this.resolveCartError(error) }),
      });
  }

  isAdding(product: Product): boolean {
    return this.addingProductId() === product.id;
  }

  formatPrice(price: number): string {
    return PRICE_FORMATTER.format(price);
  }

  dismissFeedback(): void {
    this.feedback.set(null);
  }

  private resolveCartError(error: unknown): string {
    if (isApiRequestError(error)) {
      if (error.status === 409) {
        return error.message || 'No hay unidades suficientes para agregar este producto.';
      }

      if (error.status === 0) {
        return 'No pudimos conectar con la tienda. Inténtalo de nuevo.';
      }
    }

    return 'No pudimos agregar el producto al carrito. Inténtalo de nuevo.';
  }
}

function normalize(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase('es')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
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
