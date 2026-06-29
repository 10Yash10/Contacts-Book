import { create } from 'zustand';
import {
  createContact,
  deleteContact as deleteContactApi,
  fetchContactById,
  fetchContacts,
  updateContact as updateContactApi,
} from '@/api/contactsApi';
import type { Contact, ContactFormValues } from '@/types/contact';
import { CONTACT_TAGS } from '@/types/contact';

export { CONTACT_TAGS };
export type { ContactTag } from '@/types/contact';

interface ContactStore {
  contacts: Contact[];
  loading: boolean;
  error: string | null;
  fetchContacts: () => Promise<void>;
  fetchContact: (id: string) => Promise<Contact | null>;
  addContact: (data: ContactFormValues) => Promise<Contact>;
  updateContact: (id: string, data: ContactFormValues) => Promise<Contact>;
  deleteContact: (id: string) => Promise<void>;
  getContact: (id: string) => Contact | undefined;
  getAllEmails: () => string[];
  clearError: () => void;
}

function upsertContact(contacts: Contact[], contact: Contact): Contact[] {
  const index = contacts.findIndex((c) => c.id === contact.id);
  if (index === -1) {
    return [contact, ...contacts];
  }
  const next = [...contacts];
  next[index] = contact;
  return next;
}

export const useContactStore = create<ContactStore>((set, get) => ({
  contacts: [],
  loading: false,
  error: null,

  fetchContacts: async () => {
    set({ loading: true, error: null });
    try {
      const contacts = await fetchContacts();
      set({ contacts, loading: false });
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to load contacts',
      });
    }
  },

  fetchContact: async (id) => {
    const cached = get().getContact(id);
    if (cached) return cached;

    try {
      const contact = await fetchContactById(id);
      set((state) => ({ contacts: upsertContact(state.contacts, contact) }));
      return contact;
    } catch {
      return null;
    }
  },

  addContact: async (data) => {
    const contact = await createContact(data);
    set((state) => ({ contacts: [contact, ...state.contacts] }));
    return contact;
  },

  updateContact: async (id, data) => {
    const contact = await updateContactApi(id, data);
    set((state) => ({
      contacts: state.contacts.map((c) => (c.id === id ? contact : c)),
    }));
    return contact;
  },

  deleteContact: async (id) => {
    await deleteContactApi(id);
    set((state) => ({
      contacts: state.contacts.filter((c) => c.id !== id),
    }));
  },

  getContact: (id) => get().contacts.find((c) => c.id === id),

  getAllEmails: () => get().contacts.map((c) => c.email),

  clearError: () => set({ error: null }),
}));
