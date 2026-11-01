/**
 * Envelope every HTTP route returns. Mobile and backend both import this
 * so a response is either data or an error, never a mix of the two.
 */
export type ApiError = {
  message: string;
  statusCode: number;
};

export type ApiSuccess<T> = {
  success: true;
  data: T;
};

export type ApiFailure = {
  success: false;
  error: ApiError;
};

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export function apiSuccess<T>(data: T): ApiSuccess<T> {
  return { success: true, data };
}

export function apiFailure(statusCode: number, message: string): ApiFailure {
  return { success: false, error: { message, statusCode } };
}

export function isApiSuccess<T>(
  response: ApiResponse<T>,
): response is ApiSuccess<T> {
  return response.success;
}
