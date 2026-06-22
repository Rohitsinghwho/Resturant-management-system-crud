export interface PaginationMeta {
  page: number;
  size: number;
  total: number;
  totalPages: number;
}

export default class ApiResponse<T> {
  data: T;
  meta?: { pagination: PaginationMeta };

  constructor(data: T, pagination?: PaginationMeta) {
    this.data = data;
    if (pagination) {
      this.meta = { pagination };
    }
  }

  /** Plain response, no pagination — e.g. GET /orders/{id}, POST /customers */
  static of<T>(data: T) {
    return new ApiResponse(data);
  }

  /** Paginated list response — e.g. GET /customers, GET /orders */
  static paginated<T>(data: T, pagination: PaginationMeta) {
    return new ApiResponse(data, pagination);
  }
}