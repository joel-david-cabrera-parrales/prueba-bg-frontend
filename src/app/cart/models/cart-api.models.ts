export interface CartItemDto {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface GetCartResult {
  serialId: number;
  id: string;
  userId: string;
  items: CartItemDto[];
  total: number;
}

export interface AddCartItemRequest {
  productId: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface AddToCartResult {
  cartSerialId: number;
  productId: string;
  quantity: number;
  subtotal: number;
}

export interface UpdateCartItemResult {
  cartSerialId: number;
  productId: string;
  quantity: number;
  subtotal: number;
}

export interface RemoveCartItemResult {
  cartSerialId: number;
  productId: string;
}

export interface ClearCartResult {
  cartSerialId: number;
}
