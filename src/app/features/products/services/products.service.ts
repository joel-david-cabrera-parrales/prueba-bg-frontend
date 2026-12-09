import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ProductMapper } from '../mappers/product.mapper';
import { GetProductByIdResult, PagedProductsResult } from '../models/product-api.models';
import { PagedProducts, Product, ProductFilters } from '../models/product.entity';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}products`;

  getProducts(filters?: ProductFilters): Observable<PagedProducts> {
    const query = ProductMapper.toQueryParams(filters);
    let params = new HttpParams();

    if (query?.nombre) {
      params = params.set('nombre', query.nombre);
    }

    if (query?.codigo) {
      params = params.set('codigo', query.codigo);
    }

    if (query?.categoria) {
      params = params.set('categoria', query.categoria);
    }

    if (query?.page) {
      params = params.set('page', String(query.page));
    }

    if (query?.pageSize) {
      params = params.set('pageSize', String(query.pageSize));
    }

    return this.http
      .get<PagedProductsResult>(this.baseUrl, { params })
      .pipe(map((response) => ProductMapper.toPagedProducts(response)));
  }

  getProductById(productId: string): Observable<Product> {
    return this.http
      .get<GetProductByIdResult>(`${this.baseUrl}/${productId}`)
      .pipe(map((response) => ProductMapper.toProduct(response)));
  }
}
