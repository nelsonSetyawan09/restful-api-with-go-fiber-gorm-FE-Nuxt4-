export interface Product {
  id: string;
  user_id: string;
  name: string;
  image_url: string[];
  description: string;
  price: number;
  stock: number;
  status: ProductStatus;
  user_name: string;
  user_email: string;
  created_at: string;
  updated_at: string;
}

export interface ProductsResponse extends BaseResponse {
  data: Product[] | null;
  meta: MetaPagination | null;
}

export interface ProductsQuery {
  user_id?: string;
  search?: string;
  sort_by?: string;
  sort_order?: SortOrder;
  status?: string;
  page?: number;
  limit?: number;
}

export interface UpdateProductStatusPayload {
  status: ProductStatus;
}

export interface UpdateProductStatusResponse extends BaseResponse {
  data: Product;
}
