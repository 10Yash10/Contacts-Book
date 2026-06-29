export interface User {
  id: number;
  username: string;
  password_hash: string;
  created_at: Date;
}

export interface Contact {
  id: number;
  user_id: number | null;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company: string;
  notes: string;
  tags: string[];
  created_at: Date;
  updated_at: Date;
}

export interface ContactInput {
  first_name: string;
  last_name?: string;
  email: string;
  phone?: string;
  company?: string;
  notes?: string;
  tags?: string[];
}

export interface JwtPayload {
  userId: number;
  username: string;
}

export interface ApiErrorBody {
  error: string;
  details?: string[];
}
