import { GetProductByIdResult, GetProductsQuery, GetProductsResult } from '../models/product-api.models';
import { Product, ProductFilters } from '../models/product.entity';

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

    return Object.keys(query).length > 0 ? query : undefined;
  }
}
