export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderSummary {
  serialId: number;
  orderId: string;
  orderDate: Date;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  status: string;
}

export interface OrderDetail extends OrderSummary {
  userId: string;
  items: OrderItem[];
}

export interface CreatedOrder extends OrderSummary {
  userId: string;
}
