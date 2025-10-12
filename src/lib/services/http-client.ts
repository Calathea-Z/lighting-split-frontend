import axios, { AxiosError, AxiosInstance } from 'axios';

/**
 * HTTP Client Configuration and Utilities
 *
 * Provides a centralized HTTP client with error handling, authentication,
 * and environment-specific configuration for API communication.
 */

// --- Base URL Configuration ---
// Extract and clean the API base URL from environment variables
const RAW_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';
export const API_BASE = RAW_BASE.replace(/\/+$/, ''); // Remove trailing slashes

// Environment-specific base URL configuration
// Development: Use Next.js proxy (no base URL needed)
// Production: Use the configured API_BASE_URL
const isDev = process.env.NODE_ENV === 'development';
const baseURL = isDev ? '' : API_BASE;

// Ensure production has proper API base URL configuration
if (!isDev && !API_BASE) {
  throw new Error('NEXT_PUBLIC_API_BASE_URL is not set for production');
}

// --- Error Handling and Normalization ---
/**
 * Converts Axios errors into user-friendly error messages
 * Handles different error scenarios: server responses, network issues, and unknown errors
 */
function toMessage(err: unknown): string {
  const ax = err as AxiosError<any>;

  // Handle server response errors (4xx, 5xx)
  if (ax?.response) {
    const ct = ax.response.headers?.['content-type'] || '';
    const data = ax.response.data;

    // Extract meaningful error message from response body
    const bodyMsg =
      (data &&
        (data.message ||
          data.detail ||
          (typeof data === 'string' ? data : JSON.stringify(data)))) ||
      '';

    // Return body message or fallback to status text
    return bodyMsg || `${ax.response.status} ${ax.response.statusText}`;
  }

  // Handle network errors (no response received)
  if (ax?.request) return 'Network error or no response from server.';

  // Handle other errors (configuration, timeout, etc.)
  return (ax as Error)?.message ?? 'Unknown error';
}

// --- Axios Instance Configuration ---
/**
 * Configured Axios instance with authentication, timeouts, and error handling
 * Used by all HTTP helper functions for consistent API communication
 */
const http: AxiosInstance = axios.create({
  baseURL: baseURL,
  withCredentials: true, // Required for __Host-aok cookie (AOK ownership)
  timeout: 20000, // 20 second timeout for all requests
  headers: { Accept: 'application/json' }, // Default to JSON content type
  validateStatus: (s) => s >= 200 && s < 300, // Treat non-2xx responses as errors
});

// --- HTTP Helper Functions ---
/**
 * GET request helper with automatic error handling
 * @param path - API endpoint path
 * @param config - Optional Axios configuration
 * @returns Promise resolving to typed response data
 */
export async function getJson<T>(path: string, config?: object): Promise<T> {
  try {
    const res = await http.get<T>(path, { ...(config as any) });
    return res.data;
  } catch (e) {
    throw new Error(toMessage(e));
  }
}

/**
 * POST request helper for JSON data
 * @param path - API endpoint path
 * @param body - Request body (will be JSON stringified)
 * @param config - Optional Axios configuration
 * @returns Promise resolving to typed response data
 */
export async function postJson<T>(path: string, body: unknown, config?: object): Promise<T> {
  try {
    const res = await http.post<T>(path, body, {
      headers: { 'Content-Type': 'application/json' },
      ...(config as any),
    });
    return res.data;
  } catch (e) {
    throw new Error(toMessage(e));
  }
}

/**
 * PUT request helper for JSON data
 * @param path - API endpoint path
 * @param body - Request body (will be JSON stringified)
 * @param config - Optional Axios configuration
 * @returns Promise resolving to typed response data
 */
export async function putJson<T>(path: string, body: unknown, config?: object): Promise<T> {
  try {
    const res = await http.put<T>(path, body, {
      headers: { 'Content-Type': 'application/json' },
      ...(config as any),
    });
    return res.data;
  } catch (e) {
    throw new Error(toMessage(e));
  }
}

/**
 * PATCH request helper for JSON data
 * @param path - API endpoint path
 * @param body - Request body (will be JSON stringified)
 * @param config - Optional Axios configuration
 * @returns Promise resolving to typed response data
 */
export async function patchJson<T>(path: string, body: unknown, config?: object): Promise<T> {
  try {
    const res = await http.patch<T>(path, body, {
      headers: { 'Content-Type': 'application/json' },
      ...(config as any),
    });
    return res.data;
  } catch (e) {
    throw new Error(toMessage(e));
  }
}

/**
 * DELETE request helper
 * @param path - API endpoint path
 * @param config - Optional Axios configuration
 * @returns Promise resolving to typed response data
 */
export async function delJson<T>(path: string, config?: object): Promise<T> {
  try {
    const res = await http.delete<T>(path, { ...(config as any) });
    return res.data;
  } catch (e) {
    throw new Error(toMessage(e));
  }
}

/**
 * POST request helper for FormData (file uploads)
 * @param path - API endpoint path
 * @param formData - FormData object containing files and fields
 * @param headers - Optional additional headers
 * @returns Promise resolving to typed response data
 */
export async function postFormData<T>(
  path: string,
  formData: FormData,
  headers?: Record<string, string>,
): Promise<T> {
  try {
    const res = await http.post<T>(path, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...headers,
      },
    });
    return res.data;
  } catch (e) {
    throw new Error(toMessage(e));
  }
}
