export interface CartItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Cart {
  serialId: number;
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
}

export interface CartItemChange {
  cartSerialId: number;
  productId: string;
  quantity: number;
  subtotal: number;
}

export interface CartItemRemoval {
  cartSerialId: number;
  productId: string;
}

export interface CartClearResult {
  cartSerialId: number;
}
