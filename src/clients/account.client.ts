// =====================================================================
// Account API Client – wraps all /Account/v1/* endpoints
// =====================================================================
import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseApiClient } from './base.client';
import {
  GenerateTokenRequest,
  CreateUserRequest,
  AuthorizedRequest,
} from '../types/account.types';

const ACCOUNT_BASE = '/Account/v1';

export class AccountApiClient extends BaseApiClient {
  constructor(request: APIRequestContext) {
    super(request);
  }

  /**
   * POST /Account/v1/GenerateToken
   * Generates a JWT token for a registered user.
   */
  async generateToken(payload: GenerateTokenRequest): Promise<APIResponse> {
    return this.post(`${ACCOUNT_BASE}/GenerateToken`, payload);
  }

  /**
   * POST /Account/v1/User
   * Registers a new user in the BookStore system.
   */
  async createUser(payload: CreateUserRequest): Promise<APIResponse> {
    return this.post(`${ACCOUNT_BASE}/User`, payload);
  }

  /**
   * POST /Account/v1/Authorized
   * Checks whether the supplied credentials belong to an authorised user.
   */
  async authorized(payload: AuthorizedRequest): Promise<APIResponse> {
    return this.post(`${ACCOUNT_BASE}/Authorized`, payload);
  }

  /**
   * GET /Account/v1/User/{UUID}
   * Retrieves user information (requires Bearer token).
   */
  async getUser(userId: string, token: string): Promise<APIResponse> {
    return this.get(`${ACCOUNT_BASE}/User/${userId}`, {
      Authorization: `Bearer ${token}`,
    });
  }
}
