import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { OrderMapper } from '../mappers/order.mapper';
import { CreateOrderResult, GetOrderByIdResult, GetOrdersResult } from '../models/order-api.models';
import { CreatedOrder, OrderDetail, OrderSummary } from '../models/order.entity';

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}orders`;

  createOrder(): Observable<CreatedOrder> {
    return this.http
      .post<CreateOrderResult>(this.baseUrl, {})
      .pipe(map((response) => OrderMapper.toCreatedOrder(response)));
  }

  getOrders(): Observable<OrderSummary[]> {
    return this.http
      .get<GetOrdersResult[]>(this.baseUrl)
      .pipe(map((response) => OrderMapper.toOrderSummaries(response)));
  }

  getOrderById(serialId: number): Observable<OrderDetail> {
    return this.http
      .get<GetOrderByIdResult>(`${this.baseUrl}/${serialId}`)
      .pipe(map((response) => OrderMapper.toOrderDetail(response)));
  }
}
