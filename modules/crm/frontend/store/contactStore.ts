import { create } from 'zustand';
import { Contact, CreateContactInput, UpdateContactInput, ContactFilters } from '../types';
import * as contactApi from '../api/contacts';

interface ContactState {
  contacts: Contact[];
  selectedContact: Contact | null;
  isLoading: boolean;
  error: string | null;
  filters: ContactFilters;

  fetchContacts: (filters?: ContactFilters) => Promise<void>;
  fetchContactById: (id: string) => Promise<void>;
  createContact: (data: CreateContactInput) => Promise<Contact>;
  updateContact: (id: string, data: UpdateContactInput) => Promise<Contact>;
  deleteContact: (id: string) => Promise<void>;
  setFilters: (filters: Partial<ContactFilters>) => void;
  clearSelectedContact: () => void;
  clearError: () => void;
}

export const useContactStore = create<ContactState>((set, get) => ({
  contacts: [],
  selectedContact: null,
  isLoading: false,
  error: null,
  filters: {},

  fetchContacts: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const contacts = await contactApi.getContacts(filters || get().filters);
      set({ contacts, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  fetchContactById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const contact = await contactApi.getContactById(id);
      set({ selectedContact: contact, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createContact: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const contact = await contactApi.createContact(data);
      set((state) => ({
        contacts: [contact, ...state.contacts],
        isLoading: false,
      }));
      return contact;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  updateContact: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const contact = await contactApi.updateContact(id, data);
      set((state) => ({
        contacts: state.contacts.map((c) => (c.id === id ? contact : c)),
        selectedContact: state.selectedContact?.id === id ? contact : state.selectedContact,
        isLoading: false,
      }));
      return contact;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  deleteContact: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await contactApi.deleteContact(id);
      set((state) => ({
        contacts: state.contacts.filter((c) => c.id !== id),
        selectedContact: state.selectedContact?.id === id ? null : state.selectedContact,
        isLoading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  setFilters: (filters) => {
    set((state) => ({ filters: { ...state.filters, ...filters } }));
  },

  clearSelectedContact: () => {
    set({ selectedContact: null });
  },

  clearError: () => {
    set({ error: null });
  },
}));
