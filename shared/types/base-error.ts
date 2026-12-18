export interface BaseResponse {
  status: number;
  message: string;
}

export interface ErrorResponse {
  statusCode: number;
  statusMessage: string;
}
