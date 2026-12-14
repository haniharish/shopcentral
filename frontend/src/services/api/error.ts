import axios, { AxiosError } from 'axios';
import type { ApiError } from '@/types';

export function normalizeApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{
      code?: string;
      message?: string;
      details?: Record<string, string[]>;
      timestamp?: string;
    }>;

    const status = axiosError.response?.status ?? 0;
    const data = axiosError.response?.data;

    if (axiosError.code === 'ERR_CANCELED') {
      return {
        status: 499,
        code: 'REQUEST_CANCELLED',
        message: 'The request was cancelled.',
      };
    }

    if (!axiosError.response) {
      return {
        status: 0,
        code: 'NETWORK_ERROR',
        message: 'Unable to reach ShopCentral servers. Please check your connection and try again.',
      };
    }

    return {
      status,
      code: data?.code ?? `HTTP_${status}`,
      message:
        data?.message ??
        (status === 401
          ? 'Your session has expired. Please sign in again.'
          : status === 403
            ? 'You do not have permission to perform this action.'
            : status === 404
              ? 'The requested resource could not be found.'
              : 'Something went wrong while processing your request.'),
      details: data?.details,
      timestamp: data?.timestamp,
    };
  }

  if (error instanceof Error) {
    return {
      status: 500,
      code: 'CLIENT_ERROR',
      message: error.message,
    };
  }

  return {
    status: 500,
    code: 'UNKNOWN_ERROR',
    message: 'An unexpected error occurred.',
  };
}
