import { GetProductByIdResult, GetProductsQuery, GetProductsResult, PagedProductsResult } from '../models/product-api.models';
import { PagedProducts, Product, ProductFilters } from '../models/product.entity';

export class ProductMapper {
  static toProduct(dto: GetProductsResult | GetProductByIdResult): Product {
    return {
      serialId: dto.serialId,
      id: dto.id,
      sku: dto.sku,
      code: dto.code,
      name: dto.name,
      category: dto.category,
      price: dto.price,
      stock: dto.stock,
      foto: dto.foto,
      isActive: dto.isActive,
    };
  }

  static toProducts(dtos: GetProductsResult[]): Product[] {
    return dtos.map((dto) => ProductMapper.toProduct(dto));
  }

  static toPagedProducts(dto: PagedProductsResult): PagedProducts {
    return {
      items: ProductMapper.toProducts(dto.items),
      totalCount: dto.totalCount,
      page: dto.page,
      pageSize: dto.pageSize,
      totalPages: dto.totalPages,
    };
  }

  static toQueryParams(filters?: ProductFilters): GetProductsQuery | undefined {
    if (!filters) {
      return undefined;
    }

    const query: GetProductsQuery = {};

    if (filters.nombre?.trim()) {
      query.nombre = filters.nombre.trim();
    }

    if (filters.codigo?.trim()) {
      query.codigo = filters.codigo.trim();
    }

    if (filters.categoria?.trim()) {
      query.categoria = filters.categoria.trim();
    }

    if (filters.page && filters.page > 0) {
      query.page = filters.page;
    }

    if (filters.pageSize && filters.pageSize > 0) {
      query.pageSize = filters.pageSize;
    }

    return Object.keys(query).length > 0 ? query : undefined;
  }
}
