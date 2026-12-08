import {
  AddCartItemRequest,
  AddToCartResult,
  CartItemDto,
  ClearCartResult,
  GetCartResult,
  RemoveCartItemResult,
  UpdateCartItemRequest,
  UpdateCartItemResult,
} from '../models/cart-api.models';
import { Cart, CartClearResult, CartItem, CartItemChange, CartItemRemoval } from '../models/cart.entity';

export class CartMapper {
  static toCart(dto: GetCartResult): Cart {
    return {
      serialId: dto.serialId,
      id: dto.id,
      userId: dto.userId,
      items: (dto.items ?? []).map((item) => CartMapper.toCartItem(item)),
      total: dto.total,
    };
  }

  static toCartItem(dto: CartItemDto): CartItem {
    return {
      productId: dto.productId,
      productName: dto.productName,
      quantity: dto.quantity,
      unitPrice: dto.unitPrice,
      subtotal: dto.subtotal,
    };
  }

  static toAddCartItemRequest(productId: string, quantity: number): AddCartItemRequest {
    return { productId, quantity };
  }

  static toUpdateCartItemRequest(quantity: number): UpdateCartItemRequest {
    return { quantity };
  }

  static toCartItemChange(dto: AddToCartResult | UpdateCartItemResult): CartItemChange {
    return {
      cartSerialId: dto.cartSerialId,
      productId: dto.productId,
      quantity: dto.quantity,
      subtotal: dto.subtotal,
    };
  }

  static toCartItemRemoval(dto: RemoveCartItemResult): CartItemRemoval {
    return {
      cartSerialId: dto.cartSerialId,
      productId: dto.productId,
    };
  }

  static toCartClearResult(dto: ClearCartResult): CartClearResult {
    return {
      cartSerialId: dto.cartSerialId,
    };
  }
}
