export class APIError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string
  ) {
    super(message);
    this.name = 'APIError';
  }
}

export function handleAPIError(error: any): APIError {
  if (error instanceof APIError) {
    return error;
  }

  // Supabase error handling
  if (error?.message) {
    return new APIError(error.message, error.status, error.code);
  }

  // Network error handling
  if (error?.code === 'NETWORK_ERROR') {
    return new APIError('Network connection failed. Please check your internet connection.', 0, 'NETWORK_ERROR');
  }

  // Generic error
  return new APIError('An unexpected error occurred. Please try again.', 500, 'UNKNOWN_ERROR');
}

export function getErrorMessage(error: any): string {
  const apiError = handleAPIError(error);
  
  // User-friendly error messages
  const errorMessages: Record<string, string> = {
    'NETWORK_ERROR': 'Connection failed. Please check your internet.',
    'UNAUTHORIZED': 'Please log in to continue.',
    'FORBIDDEN': 'You don\'t have permission to perform this action.',
    'NOT_FOUND': 'The requested item was not found.',
    'VALIDATION_ERROR': 'Please check your input and try again.',
    'RATE_LIMIT': 'Too many requests. Please wait a moment.',
  };

  return errorMessages[apiError.code || ''] || apiError.message;
}

export async function withErrorHandling<T>(
  operation: () => Promise<T>,
  context?: string
): Promise<{ data?: T; error?: APIError }> {
  try {
    const data = await operation();
    return { data };
  } catch (error) {
    const apiError = handleAPIError(error);
    console.error(`Error in ${context || 'API operation'}:`, apiError);
    return { error: apiError };
  }
}