import { apiRequest } from '@/api/client';
import type { ApiContact, ApiContactListResponse } from '@/api/mappers';
import { mapApiContact, mapFormToApiPayload } from '@/api/mappers';
import type { Contact, ContactFormValues } from '@/types/contact';

export async function fetchContacts(): Promise<Contact[]> {
  const response = await apiRequest<ApiContactListResponse>('/contacts');
  return response.data.map(mapApiContact);
}

export async function fetchContactById(id: string): Promise<Contact> {
  const response = await apiRequest<ApiContact>(`/contacts/${id}`);
  return mapApiContact(response);
}

export async function createContact(data: ContactFormValues): Promise<Contact> {
  const response = await apiRequest<ApiContact>('/contacts', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(mapFormToApiPayload(data)),
  });
  return mapApiContact(response);
}

export async function updateContact(id: string, data: ContactFormValues): Promise<Contact> {
  const response = await apiRequest<ApiContact>(`/contacts/${id}`, {
    method: 'PUT',
    auth: true,
    body: JSON.stringify(mapFormToApiPayload(data)),
  });
  return mapApiContact(response);
}

export async function deleteContact(id: string): Promise<void> {
  await apiRequest<{ message: string }>(`/contacts/${id}`, {
    method: 'DELETE',
    auth: true,
  });
}
