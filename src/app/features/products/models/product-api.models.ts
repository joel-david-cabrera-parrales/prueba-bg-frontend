export interface GetProductsResult {
  serialId: number;
  id: string;
  sku: string;
  code: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  foto: string;
  isActive: boolean;
}

export type GetProductByIdResult = GetProductsResult;

export interface GetProductsQuery {
  nombre?: string;
  codigo?: string;
  categoria?: string;
  page?: number;
  pageSize?: number;
}

export interface PagedProductsResult {
  items: GetProductsResult[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
