export interface CreateOrderResult {
  serialId: number;
  orderId: string;
  userId: string | { value: string };
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  orderDate: string;
  status: string;
}

export interface GetOrdersResult {
  serialId: number;
  orderId: string;
  orderDate: string;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  status: string;
}

export interface OrderItemDto {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface GetOrderByIdResult {
  serialId: number;
  orderId: string;
  userId: string;
  orderDate: string;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  status: string;
  items: OrderItemDto[];
}
