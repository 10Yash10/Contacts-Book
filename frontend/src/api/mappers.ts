import type { Contact, ContactFormValues, ContactTag } from '@/types/contact';
import { CONTACT_TAGS } from '@/types/contact';

export interface ApiContact {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company: string;
  notes: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface ApiContactListResponse {
  data: ApiContact[];
  total: number;
}

const VALID_TAGS = new Set<string>(CONTACT_TAGS);

function normalizeTags(tags: string[]): ContactTag[] {
  return tags.filter((tag): tag is ContactTag => VALID_TAGS.has(tag));
}

export function mapApiContact(api: ApiContact): Contact {
  return {
    id: String(api.id),
    firstName: api.first_name,
    lastName: api.last_name,
    email: api.email,
    phone: api.phone,
    company: api.company,
    notes: api.notes,
    tags: normalizeTags(api.tags),
    createdAt: api.created_at,
  };
}

export function mapFormToApiPayload(values: ContactFormValues) {
  return {
    first_name: values.firstName.trim(),
    last_name: values.lastName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    company: values.company.trim(),
    notes: values.notes.trim(),
    tags: values.tags,
  };
}
