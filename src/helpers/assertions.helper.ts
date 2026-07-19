// =====================================================================
// Response Assertion Helpers – reusable expect wrappers for API tests
// =====================================================================
import { APIResponse, expect } from '@playwright/test';

/**
 * Assert that a response has the expected HTTP status code.
 */
export async function expectStatus(
  response: APIResponse,
  expectedStatus: number,
): Promise<void> {
  expect(
    response.status(),
    `Expected HTTP ${expectedStatus} but got ${response.status()} for ${response.url()}`,
  ).toBe(expectedStatus);
}

/**
 * Assert that a response body contains all the specified keys.
 */
export async function expectBodyKeys(
  response: APIResponse,
  keys: string[],
): Promise<Record<string, unknown>> {
  const body = (await response.json()) as Record<string, unknown>;
  for (const key of keys) {
    expect(body, `Expected response body to contain key "${key}"`).toHaveProperty(key);
  }
  return body;
}

/**
 * Assert that the Content-Type header contains 'application/json'.
 */
export function expectJsonContentType(response: APIResponse): void {
  const contentType = response.headers()['content-type'] ?? '';
  expect(
    contentType,
    `Expected Content-Type to include "application/json" but got "${contentType}"`,
  ).toContain('application/json');
}
