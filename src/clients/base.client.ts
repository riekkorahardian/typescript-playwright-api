// =====================================================================
// Base API Client – thin wrapper around Playwright's APIRequestContext
// =====================================================================
import { APIRequestContext, APIResponse } from '@playwright/test';

export class BaseApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  /**
   * Send a POST request and return the raw Playwright APIResponse.
   */
  protected async post<TBody>(
    endpoint: string,
    body: TBody,
    headers?: Record<string, string>,
  ): Promise<APIResponse> {
    return this.request.post(endpoint, {
      data: body,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...headers,
      },
    });
  }

  /**
   * Send a GET request and return the raw Playwright APIResponse.
   */
  protected async get(
    endpoint: string,
    headers?: Record<string, string>,
  ): Promise<APIResponse> {
    return this.request.get(endpoint, {
      headers: {
        Accept: 'application/json',
        ...headers,
      },
    });
  }

  /**
   * Send a DELETE request and return the raw Playwright APIResponse.
   */
  protected async delete(
    endpoint: string,
    headers?: Record<string, string>,
  ): Promise<APIResponse> {
    return this.request.delete(endpoint, {
      headers: {
        Accept: 'application/json',
        ...headers,
      },
    });
  }
}
