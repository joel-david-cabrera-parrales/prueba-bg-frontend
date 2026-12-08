export interface ApiError {
  field?: string | null;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message?: string | null;
  statusCode: number;
  timestamp: string;
}
