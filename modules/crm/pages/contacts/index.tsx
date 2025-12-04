import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Layout } from '@/frontend/components/layout';
import { Button, Card, Input, Modal, EmptyState, PageLoader, Badge } from '@/frontend/components/common';
import { useContactStore, useCompanyStore } from '@/frontend/store';
import { Contact, CreateContactInput } from '@/frontend/types';
import { Plus, Search, Mail, Phone, Building2, Trash2, Edit } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function ContactsPage() {
  const router = useRouter();
  const { contacts, isLoading, error, fetchContacts, createContact, deleteContact } = useContactStore();
  const { companies, fetchCompanies } = useCompanyStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newContact, setNewContact] = useState<CreateContactInput>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    title: '',
    companyId: '',
  });

  useEffect(() => {
    fetchContacts();
    fetchCompanies();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      fetchContacts({ search: searchQuery });
    } else {
      fetchContacts();
    }
  }, [searchQuery]);

  const handleCreateContact = async () => {
    try {
      const contact = await createContact({
        ...newContact,
        companyId: newContact.companyId || undefined,
      });
      toast.success('Contact created successfully');
      setIsCreateModalOpen(false);
      setNewContact({ firstName: '', lastName: '', email: '', phone: '', title: '', companyId: '' });
      router.push(`/contacts/${contact.id}`);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (!confirm('Are you sure you want to delete this contact?')) return;
    try {
      await deleteContact(id);
      toast.success('Contact deleted successfully');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  if (isLoading && contacts.length === 0) {
    return (
      <Layout title="Contacts">
        <PageLoader />
      </Layout>
    );
  }

  return (
    <Layout title="Contacts">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
            <Input
              placeholder="Search contacts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => setIsCreateModalOpen(true)}>
            Add Contact
          </Button>
        </div>

        {/* Contacts List */}
        {contacts.length === 0 ? (
          <Card className="p-6">
            <EmptyState
              title="No contacts yet"
              description="Get started by adding your first contact"
              action={{
                label: 'Add Contact',
                onClick: () => setIsCreateModalOpen(true),
              }}
            />
          </Card>
        ) : (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-background-tertiary">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                      Phone
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                      Company
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                      Deals
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-foreground-muted uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-background-tertiary">
                  {contacts.map((contact) => (
                    <tr key={contact.id} className="hover:bg-background-tertiary/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link href={`/contacts/${contact.id}`} className="flex items-center">
                          <div className="w-10 h-10 rounded-full bg-accent-primary flex items-center justify-center text-white font-medium">
                            {contact.firstName[0]}{contact.lastName[0]}
                          </div>
                          <div className="ml-3">
                            <p className="text-sm font-medium text-foreground-primary hover:text-accent-primary">
                              {contact.firstName} {contact.lastName}
                            </p>
                            {contact.title && (
                              <p className="text-xs text-foreground-muted">{contact.title}</p>
                            )}
                          </div>
                        </Link>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {contact.email ? (
                          <a href={`mailto:${contact.email}`} className="flex items-center text-sm text-foreground-secondary hover:text-accent-primary">
                            <Mail className="w-4 h-4 mr-2" />
                            {contact.email}
                          </a>
                        ) : (
                          <span className="text-sm text-foreground-muted">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {contact.phone ? (
                          <a href={`tel:${contact.phone}`} className="flex items-center text-sm text-foreground-secondary hover:text-accent-primary">
                            <Phone className="w-4 h-4 mr-2" />
                            {contact.phone}
                          </a>
                        ) : (
                          <span className="text-sm text-foreground-muted">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {contact.company ? (
                          <Link href={`/companies/${contact.company.id}`} className="flex items-center text-sm text-foreground-secondary hover:text-accent-primary">
                            <Building2 className="w-4 h-4 mr-2" />
                            {contact.company.name}
                          </Link>
                        ) : (
                          <span className="text-sm text-foreground-muted">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant="info">{contact._count?.deals || 0}</Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Link href={`/contacts/${contact.id}`}>
                            <Button variant="ghost" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteContact(contact.id)}
                          >
                            <Trash2 className="w-4 h-4 text-accent-danger" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Add Contact"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              value={newContact.firstName}
              onChange={(e) => setNewContact({ ...newContact, firstName: e.target.value })}
              required
            />
            <Input
              label="Last Name"
              value={newContact.lastName}
              onChange={(e) => setNewContact({ ...newContact, lastName: e.target.value })}
              required
            />
          </div>
          <Input
            label="Email"
            type="email"
            value={newContact.email}
            onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
          />
          <Input
            label="Phone"
            type="tel"
            value={newContact.phone}
            onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
          />
          <Input
            label="Title"
            value={newContact.title}
            onChange={(e) => setNewContact({ ...newContact, title: e.target.value })}
          />
          <div className="w-full">
            <label className="block text-sm font-medium text-foreground-secondary mb-1.5">
              Company
            </label>
            <select
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-background-tertiary text-foreground-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
              value={newContact.companyId}
              onChange={(e) => setNewContact({ ...newContact, companyId: e.target.value })}
            >
              <option value="">Select a company</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="secondary" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateContact}
              disabled={!newContact.firstName || !newContact.lastName}
            >
              Create Contact
            </Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
