// =====================================================================
// Test Suite: POST /Account/v1/GenerateToken
// Base URL  : https://bookstore.toolsqa.com
// =====================================================================
import { test, expect } from '@playwright/test';
import { AccountApiClient } from '../../src/clients/account.client';
import { GenerateTokenResponse } from '../../src/types/account.types';
import {
  expectStatus,
  expectBodyKeys,
  expectJsonContentType,
} from '../../src/helpers/assertions.helper';
import { getEnvCredentials } from '../../src/helpers/test-data.helper';

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

/** Lazily read credentials once per suite to fail-fast on missing env vars. */
function credentials() {
  return getEnvCredentials();
}

// ---------------------------------------------------------------------------
// Test Suite
// ---------------------------------------------------------------------------

test.describe('POST /Account/v1/GenerateToken', () => {
  // -------------------------------------------------------------------------
  // Positive Scenarios
  // -------------------------------------------------------------------------
  test.describe('Positive Scenarios', () => {
    test(
      'TC-01 | Valid credentials → 200 OK with token and expiry date',
      async ({ request }) => {
        const client = new AccountApiClient(request);
        const { userName, password } = credentials();

        const response = await client.generateToken({ userName, password });

        // Status code
        await expectStatus(response, 200);

        // Content-Type header
        expectJsonContentType(response);

        // Response body structure
        const body = (await expectBodyKeys(response, [
          'token',
          'expires',
          'status',
          'result',
        ])) as unknown as GenerateTokenResponse;

        // Business rules
        expect(
          body.token,
          'Token should be a non-empty string on success',
        ).toBeTruthy();

        expect(
          body.status,
          'Status field should be "Success"',
        ).toBe('Success');

        expect(
          body.result,
          'Result field should be "User authorized successfully."',
        ).toBe('User authorized successfully.');

        // Expiry date should be a valid ISO 8601 date string in the future
        const expiresDate = new Date(body.expires as string);
        expect(
          isNaN(expiresDate.getTime()),
          'expires field should be a valid date',
        ).toBe(false);
        expect(
          expiresDate.getTime(),
          'Token expiry should be in the future',
        ).toBeGreaterThan(Date.now());
      },
    );

    test(
      'TC-02 | Valid credentials → token is a JWT (three dot-separated segments)',
      async ({ request }) => {
        const client = new AccountApiClient(request);
        const { userName, password } = credentials();

        const response = await client.generateToken({ userName, password });
        await expectStatus(response, 200);

        const body = (await response.json()) as GenerateTokenResponse;
        const segments = (body.token ?? '').split('.');

        expect(
          segments.length,
          'A JWT token must have exactly 3 segments separated by "."',
        ).toBe(3);

        // Each segment should be a non-empty base64url string
        for (const segment of segments) {
          expect(segment, 'Each JWT segment should be non-empty').not.toBe('');
        }
      },
    );
  });

  // -------------------------------------------------------------------------
  // Negative Scenarios
  // -------------------------------------------------------------------------
  test.describe('Negative Scenarios', () => {
    test(
      'TC-03 | Wrong password → 200 with null token and "Failed" status',
      async ({ request }) => {
        const client = new AccountApiClient(request);
        const { userName } = credentials();

        const response = await client.generateToken({
          userName,
          password: 'WrongPassword!99',
        });

        // BookStore API returns 200 even for auth failures; token is null
        await expectStatus(response, 200);

        const body = (await response.json()) as GenerateTokenResponse;

        expect(
          body.token,
          'Token should be null when credentials are invalid',
        ).toBeNull();

        expect(
          body.status,
          'Status should be "Failed" when credentials are invalid',
        ).toBe('Failed');

        expect(
          body.result,
          'Result should explain the failure reason',
        ).toContain('User authorization failed');
      },
    );

    test(
      'TC-04 | Non-existent username → 200 with null token and "Failed" status',
      async ({ request }) => {
        const client = new AccountApiClient(request);

        const response = await client.generateToken({
          userName: 'ghost_user_that_does_not_exist_99',
          password: 'IrrelevantP@ss1',
        });

        await expectStatus(response, 200);

        const body = (await response.json()) as GenerateTokenResponse;

        expect(body.token).toBeNull();
        expect(body.status).toBe('Failed');
      },
    );

    test(
      'TC-05 | Empty userName → 400 Bad Request',
      async ({ request }) => {
        const client = new AccountApiClient(request);

        const response = await client.generateToken({
          userName: '',
          password: 'SomeP@ssw0rd!',
        });

        await expectStatus(response, 400);
      },
    );

    test(
      'TC-06 | Empty password → 400 Bad Request',
      async ({ request }) => {
        const client = new AccountApiClient(request);
        const { userName } = credentials();

        const response = await client.generateToken({
          userName,
          password: '',
        });

        await expectStatus(response, 400);
      },
    );

    test(
      'TC-07 | Both fields empty → 400 Bad Request',
      async ({ request }) => {
        const client = new AccountApiClient(request);

        const response = await client.generateToken({
          userName: '',
          password: '',
        });

        await expectStatus(response, 400);
      },
    );

    test(
      'TC-08 | Missing Content-Type header → API should still respond gracefully',
      async ({ request }) => {
        // Send raw POST without explicit Content-Type
        const response = await request.post('/Account/v1/GenerateToken', {
          data: JSON.stringify({
            userName: 'testuser',
            password: 'Test@12345!',
          }),
          headers: {
            Accept: 'application/json',
          },
        });

        // The API may return 400 or 415 – either is acceptable
        const status = response.status();
        expect([400, 415, 200]).toContain(status);
      },
    );
  });

  // -------------------------------------------------------------------------
  // Contract / Schema Validation
  // -------------------------------------------------------------------------
  test.describe('Contract Validation', () => {
    test(
      'TC-09 | Response body always contains the four required fields',
      async ({ request }) => {
        const client = new AccountApiClient(request);
        const { userName, password } = credentials();

        const response = await client.generateToken({ userName, password });

        // Regardless of auth outcome, shape must be consistent
        await expectBodyKeys(response, ['token', 'expires', 'status', 'result']);
      },
    );

    test(
      'TC-10 | Response Content-Type is application/json',
      async ({ request }) => {
        const client = new AccountApiClient(request);
        const { userName, password } = credentials();

        const response = await client.generateToken({ userName, password });

        expectJsonContentType(response);
      },
    );
  });
});
