export interface Product {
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

export interface ProductFilters {
  nombre?: string;
  codigo?: string;
  categoria?: string;
  page?: number;
  pageSize?: number;
}

export interface PagedProducts {
  items: Product[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
