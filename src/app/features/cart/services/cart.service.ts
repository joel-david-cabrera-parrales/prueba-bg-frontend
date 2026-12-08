import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CartMapper } from '../mappers/cart.mapper';
import {
  AddToCartResult,
  ClearCartResult,
  GetCartResult,
  RemoveCartItemResult,
  UpdateCartItemResult,
} from '../models/cart-api.models';
import { Cart, CartClearResult, CartItemChange, CartItemRemoval } from '../models/cart.entity';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}cart`;

  getCart(): Observable<Cart> {
    return this.http.get<GetCartResult>(this.baseUrl).pipe(map((response) => CartMapper.toCart(response)));
  }

  addItem(productId: string, quantity: number): Observable<CartItemChange> {
    const request = CartMapper.toAddCartItemRequest(productId, quantity);

    return this.http
      .post<AddToCartResult>(`${this.baseUrl}/items`, request)
      .pipe(map((response) => CartMapper.toCartItemChange(response)));
  }

  updateItem(productId: string, quantity: number): Observable<CartItemChange> {
    const request = CartMapper.toUpdateCartItemRequest(quantity);

    return this.http
      .put<UpdateCartItemResult>(`${this.baseUrl}/items/${productId}`, request)
      .pipe(map((response) => CartMapper.toCartItemChange(response)));
  }

  removeItem(productId: string): Observable<CartItemRemoval> {
    return this.http
      .delete<RemoveCartItemResult>(`${this.baseUrl}/items/${productId}`)
      .pipe(map((response) => CartMapper.toCartItemRemoval(response)));
  }

  clearCart(): Observable<CartClearResult> {
    return this.http
      .delete<ClearCartResult>(this.baseUrl)
      .pipe(map((response) => CartMapper.toCartClearResult(response)));
  }
}
