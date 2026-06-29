import { useCallback, useState } from 'react';
import type { Contact, ContactFilters, ContactTag, SortField } from '@/types/contact';
import { getFullName } from '@/utils/validation';

export function filterAndSortContacts(
  contacts: Contact[],
  filters: ContactFilters,
): Contact[] {
  const searchLower = filters.search.trim().toLowerCase();

  let result = contacts.filter((contact) => {
    const matchesSearch =
      !searchLower ||
      getFullName(contact.firstName, contact.lastName).toLowerCase().includes(searchLower) ||
      contact.email.toLowerCase().includes(searchLower) ||
      contact.company.toLowerCase().includes(searchLower);

    const matchesTags =
      filters.tags.length === 0 ||
      filters.tags.some((tag) => contact.tags.includes(tag));

    return matchesSearch && matchesTags;
  });

  result = [...result].sort((a, b) => {
    if (filters.sortField === 'name') {
      const nameA = getFullName(a.firstName, a.lastName).toLowerCase();
      const nameB = getFullName(b.firstName, b.lastName).toLowerCase();
      const cmp = nameA.localeCompare(nameB);
      return filters.sortDirection === 'asc' ? cmp : -cmp;
    }

    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    return filters.sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
  });

  return result;
}

const defaultFilters: ContactFilters = {
  search: '',
  tags: [],
  sortField: 'name',
  sortDirection: 'asc',
};

export function useContactFilters() {
  const [filters, setFilters] = useState<ContactFilters>(defaultFilters);

  const setSearch = useCallback((search: string) => {
    setFilters((prev) => ({ ...prev, search }));
  }, []);

  const toggleTag = useCallback((tag: ContactTag) => {
    setFilters((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag],
    }));
  }, []);

  const setSortField = useCallback((sortField: SortField) => {
    setFilters((prev) => ({ ...prev, sortField }));
  }, []);

  const toggleSortDirection = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      sortDirection: prev.sortDirection === 'asc' ? 'desc' : 'asc',
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  return {
    filters,
    setSearch,
    toggleTag,
    setSortField,
    toggleSortDirection,
    resetFilters,
  };
}
