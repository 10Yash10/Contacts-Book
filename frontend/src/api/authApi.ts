import { apiRequest } from '@/api/client';

export interface AuthUser {
  id: number;
  username: string;
  created_at: string;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}

export async function loginApi(username: string, password: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function registerApi(username: string, password: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}
