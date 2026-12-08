import {
  CreateOrderResult,
  GetOrderByIdResult,
  GetOrdersResult,
  OrderItemDto,
} from '../models/order-api.models';
import { CreatedOrder, OrderDetail, OrderItem, OrderSummary } from '../models/order.entity';

export class OrderMapper {
  static toOrderSummary(dto: GetOrdersResult): OrderSummary {
    return {
      serialId: dto.serialId,
      orderId: dto.orderId,
      orderDate: new Date(dto.orderDate),
      subtotal: dto.subtotal,
      discountAmount: dto.discountAmount,
      totalAmount: dto.totalAmount,
      status: dto.status,
    };
  }

  static toOrderSummaries(dtos: GetOrdersResult[]): OrderSummary[] {
    return dtos.map((dto) => OrderMapper.toOrderSummary(dto));
  }

  static toOrderDetail(dto: GetOrderByIdResult): OrderDetail {
    return {
      ...OrderMapper.toOrderSummary(dto),
      userId: dto.userId,
      items: (dto.items ?? []).map((item) => OrderMapper.toOrderItem(item)),
    };
  }

  static toCreatedOrder(dto: CreateOrderResult): CreatedOrder {
    return {
      serialId: dto.serialId,
      orderId: dto.orderId,
      userId: OrderMapper.toUserId(dto.userId),
      orderDate: new Date(dto.orderDate),
      subtotal: dto.subtotal,
      discountAmount: dto.discountAmount,
      totalAmount: dto.totalAmount,
      status: dto.status,
    };
  }

  static toOrderItem(dto: OrderItemDto): OrderItem {
    return {
      productId: dto.productId,
      productName: dto.productName,
      quantity: dto.quantity,
      unitPrice: dto.unitPrice,
      subtotal: dto.subtotal,
    };
  }

  private static toUserId(userId: string | { value: string }): string {
    if (typeof userId === 'string') {
      return userId;
    }

    return userId.value;
  }
}
