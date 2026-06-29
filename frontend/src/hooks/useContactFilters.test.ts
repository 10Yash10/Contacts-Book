import { describe, it, expect } from 'vitest';
import { filterAndSortContacts } from '@/hooks/useContactFilters';
import type { Contact, ContactFilters } from '@/types/contact';

const contacts: Contact[] = [
  {
    id: '1',
    firstName: 'Alice',
    lastName: 'Smith',
    email: 'alice@acme.com',
    phone: '',
    company: 'Acme Corp',
    notes: '',
    tags: ['Client'],
    createdAt: '2025-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    firstName: 'Bob',
    lastName: 'Jones',
    email: 'bob@vendor.io',
    phone: '',
    company: 'Vendor Inc',
    notes: '',
    tags: ['Vendor'],
    createdAt: '2025-06-01T00:00:00.000Z',
  },
  {
    id: '3',
    firstName: 'Carol',
    lastName: 'Lee',
    email: 'carol@gmail.com',
    phone: '',
    company: '',
    notes: '',
    tags: ['Personal', 'Client'],
    createdAt: '2025-03-01T00:00:00.000Z',
  },
];

const defaultFilters: ContactFilters = {
  search: '',
  tags: [],
  sortField: 'name',
  sortDirection: 'asc',
};

describe('filterAndSortContacts', () => {
  it('filters by search across name, email, and company', () => {
    const byName = filterAndSortContacts(contacts, { ...defaultFilters, search: 'alice' });
    expect(byName).toHaveLength(1);
    expect(byName[0].firstName).toBe('Alice');

    const byCompany = filterAndSortContacts(contacts, { ...defaultFilters, search: 'vendor' });
    expect(byCompany).toHaveLength(1);
    expect(byCompany[0].company).toBe('Vendor Inc');

    const byEmail = filterAndSortContacts(contacts, { ...defaultFilters, search: 'gmail' });
    expect(byEmail).toHaveLength(1);
    expect(byEmail[0].email).toBe('carol@gmail.com');
  });

  it('filters by any selected tag (OR logic)', () => {
    const result = filterAndSortContacts(contacts, {
      ...defaultFilters,
      tags: ['Client', 'Vendor'],
    });
    expect(result).toHaveLength(3);
    expect(result.map((c) => c.firstName).sort()).toEqual(['Alice', 'Bob', 'Carol']);
  });

  it('narrows results when multiple tags overlap one contact', () => {
    const result = filterAndSortContacts(contacts, {
      ...defaultFilters,
      tags: ['Personal'],
    });
    expect(result).toHaveLength(1);
    expect(result[0].firstName).toBe('Carol');
  });

  it('sorts by name descending', () => {
    const result = filterAndSortContacts(contacts, {
      ...defaultFilters,
      sortDirection: 'desc',
    });
    expect(result.map((c) => c.firstName)).toEqual(['Carol', 'Bob', 'Alice']);
  });

  it('sorts by date added ascending', () => {
    const result = filterAndSortContacts(contacts, {
      ...defaultFilters,
      sortField: 'dateAdded',
      sortDirection: 'asc',
    });
    expect(result.map((c) => c.id)).toEqual(['1', '3', '2']);
  });
});
