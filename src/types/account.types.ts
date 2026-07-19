// =====================================================================
// Types for the BookStore API – Account domain
// =====================================================================

export interface UserCredentials {
  userName: string;
  password: string;
}

// POST /Account/v1/GenerateToken – Request body
export interface GenerateTokenRequest {
  userName: string;
  password: string;
}

// POST /Account/v1/GenerateToken – Response body
export interface GenerateTokenResponse {
  token: string | null;
  expires: string | null;
  status: string;
  result: string;
}

// POST /Account/v1/User – Request body
export interface CreateUserRequest {
  userName: string;
  password: string;
}

// POST /Account/v1/User – Response body
export interface CreateUserResponse {
  userID: string;
  username: string;
  books: unknown[];
}

// POST /Account/v1/Authorized – Request body
export interface AuthorizedRequest {
  userName: string;
  password: string;
}

// Generic API Error shape returned by BookStore API
export interface ApiError {
  code: string;
  message: string;
}
