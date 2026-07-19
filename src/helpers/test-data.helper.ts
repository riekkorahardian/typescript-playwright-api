// =====================================================================
// Test Data Helpers – centralised test data factory
// =====================================================================
import { UserCredentials } from '../types/account.types';

/**
 * Returns credentials from environment variables.
 * Fall back to safe defaults so tests can still compile when no .env exists.
 */
export function getEnvCredentials(): UserCredentials {
  const userName = process.env.USER_NAME;
  const password = process.env.PASSWORD;

  if (!userName || !password) {
    throw new Error(
      'Missing USER_NAME or PASSWORD environment variables.\n' +
        'Copy .env.example to .env and fill in your credentials.',
    );
  }

  return { userName, password };
}

/**
 * Generates a unique username for test isolation.
 */
export function generateUniqueUsername(prefix = 'testuser'): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `${prefix}_${timestamp}_${random}`;
}

/**
 * Returns a password that satisfies BookStore API password policy:
 * At least one uppercase, one lowercase, one digit, one special character.
 */
export function getValidPassword(): string {
  return 'Test@12345!';
}
