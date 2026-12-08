import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ProductMapper } from '../mappers/product.mapper';
import { GetProductByIdResult, GetProductsResult } from '../models/product-api.models';
import { Product, ProductFilters } from '../models/product.entity';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}products`;

  getProducts(filters?: ProductFilters): Observable<Product[]> {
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

    return this.http
      .get<GetProductsResult[]>(this.baseUrl, { params })
      .pipe(map((response) => ProductMapper.toProducts(response)));
  }

  getProductById(productId: string): Observable<Product> {
    return this.http
      .get<GetProductByIdResult>(`${this.baseUrl}/${productId}`)
      .pipe(map((response) => ProductMapper.toProduct(response)));
  }
}
