import axios, { AxiosError } from 'axios';
import type { ApiError } from '@/types';

export function normalizeApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{
      code?: string;
      message?: string;
      details?: Record<string, string[]>;
      fieldErrors?: Record<string, string>;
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

    const normalizedDetails =
      data?.details ??
      (data?.fieldErrors
        ? Object.fromEntries(Object.entries(data.fieldErrors).map(([k, v]) => [k, [v]]))
        : undefined);

    const firstFieldError =
      data?.fieldErrors && Object.values(data.fieldErrors).length > 0
        ? Object.values(data.fieldErrors)[0]
        : undefined;

    return {
      status,
      code: data?.code ?? `HTTP_${status}`,
      message:
        (firstFieldError && data?.code === 'VALIDATION_FAILED' ? firstFieldError : data?.message) ??
        (status === 401
          ? 'Your session has expired. Please sign in again.'
          : status === 403
            ? 'You do not have permission to perform this action.'
            : status === 404
              ? 'The requested resource could not be found.'
              : 'Something went wrong while processing your request.'),
      details: normalizedDetails,
      fieldErrors: data?.fieldErrors,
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

export function getErrorMessage(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as { message: unknown }).message === 'string' &&
    (error as { message: string }).message.trim().length > 0
  ) {
    return (error as { message: string }).message;
  }
  return normalizeApiError(error).message;
}
