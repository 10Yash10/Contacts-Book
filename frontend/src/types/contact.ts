export const CONTACT_TAGS = ['Client', 'Vendor', 'Personal', 'Colleague', 'Family'] as const;

export type ContactTag = (typeof CONTACT_TAGS)[number];

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  notes: string;
  tags: ContactTag[];
  createdAt: string;
}

export interface ContactFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  notes: string;
  tags: ContactTag[];
}

export type SortField = 'name' | 'dateAdded';
export type SortDirection = 'asc' | 'desc';

export interface ContactFilters {
  search: string;
  tags: ContactTag[];
  sortField: SortField;
  sortDirection: SortDirection;
}

export interface FormErrors {
  firstName?: string;
  email?: string;
  phone?: string;
}
