import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Layout } from '@/frontend/components/layout';
import { Button, Card, CardHeader, Input, Textarea, Modal, PageLoader, Badge, ActivityTypeBadge } from '@/frontend/components/common';
import { useContactStore, useCompanyStore, useActivityStore } from '@/frontend/store';
import { UpdateContactInput, CreateActivityInput, ActivityType } from '@/frontend/types';
import { ArrowLeft, Mail, Phone, Building2, Edit, Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { format } from 'date-fns';

export default function ContactDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { selectedContact, isLoading, fetchContactById, updateContact, deleteContact, clearSelectedContact } = useContactStore();
  const { companies, fetchCompanies } = useCompanyStore();
  const { createActivity } = useActivityStore();

  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<UpdateContactInput>({});
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [newActivity, setNewActivity] = useState<CreateActivityInput>({
    type: 'NOTE',
    content: '',
    contactId: '',
  });

  useEffect(() => {
    if (id && typeof id === 'string') {
      fetchContactById(id);
      fetchCompanies();
    }
    return () => clearSelectedContact();
  }, [id]);

  useEffect(() => {
    if (selectedContact) {
      setEditData({
        firstName: selectedContact.firstName,
        lastName: selectedContact.lastName,
        email: selectedContact.email || '',
        phone: selectedContact.phone || '',
        title: selectedContact.title || '',
        companyId: selectedContact.companyId || '',
      });
      setNewActivity((prev) => ({ ...prev, contactId: selectedContact.id }));
    }
  }, [selectedContact]);

  const handleSave = async () => {
    if (!id || typeof id !== 'string') return;
    try {
      await updateContact(id, editData);
      toast.success('Contact updated successfully');
      setIsEditing(false);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleDelete = async () => {
    if (!id || typeof id !== 'string') return;
    if (!confirm('Are you sure you want to delete this contact?')) return;
    try {
      await deleteContact(id);
      toast.success('Contact deleted successfully');
      router.push('/contacts');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleAddActivity = async () => {
    try {
      await createActivity(newActivity);
      toast.success('Activity added successfully');
      setIsActivityModalOpen(false);
      setNewActivity({ type: 'NOTE', content: '', contactId: selectedContact?.id || '' });
      if (id && typeof id === 'string') {
        fetchContactById(id);
      }
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  if (isLoading || !selectedContact) {
    return (
      <Layout title="Contact Details">
        <PageLoader />
      </Layout>
    );
  }

  return (
    <Layout title={`${selectedContact.firstName} ${selectedContact.lastName}`}>
      <div className="space-y-6">
        {/* Back Button */}
        <Link href="/contacts" className="inline-flex items-center text-sm text-foreground-muted hover:text-foreground-primary">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Contacts
        </Link>

        {/* Contact Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-accent-primary flex items-center justify-center text-white text-2xl font-medium">
              {selectedContact.firstName[0]}{selectedContact.lastName[0]}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground-primary">
                {selectedContact.firstName} {selectedContact.lastName}
              </h1>
              {selectedContact.title && (
                <p className="text-foreground-muted">{selectedContact.title}</p>
              )}
              {selectedContact.company && (
                <Link href={`/companies/${selectedContact.company.id}`} className="text-sm text-accent-primary hover:underline">
                  {selectedContact.company.name}
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="secondary"
              icon={<Edit className="w-4 h-4" />}
              onClick={() => setIsEditing(true)}
            >
              Edit
            </Button>
            <Button
              variant="danger"
              icon={<Trash2 className="w-4 h-4" />}
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Contact Info */}
          <Card className="lg:col-span-1">
            <CardHeader title="Contact Information" />
            <div className="p-6 space-y-4">
              {selectedContact.email && (
                <div className="flex items-center">
                  <Mail className="w-5 h-5 text-foreground-muted mr-3" />
                  <a href={`mailto:${selectedContact.email}`} className="text-sm text-foreground-primary hover:text-accent-primary">
                    {selectedContact.email}
                  </a>
                </div>
              )}
              {selectedContact.phone && (
                <div className="flex items-center">
                  <Phone className="w-5 h-5 text-foreground-muted mr-3" />
                  <a href={`tel:${selectedContact.phone}`} className="text-sm text-foreground-primary hover:text-accent-primary">
                    {selectedContact.phone}
                  </a>
                </div>
              )}
              {selectedContact.company && (
                <div className="flex items-center">
                  <Building2 className="w-5 h-5 text-foreground-muted mr-3" />
                  <Link href={`/companies/${selectedContact.company.id}`} className="text-sm text-foreground-primary hover:text-accent-primary">
                    {selectedContact.company.name}
                  </Link>
                </div>
              )}
              {selectedContact.notes && (
                <div className="pt-4 border-t border-background-tertiary">
                  <p className="text-sm text-foreground-muted mb-2">Notes</p>
                  <p className="text-sm text-foreground-primary whitespace-pre-wrap">{selectedContact.notes}</p>
                </div>
              )}
            </div>
          </Card>

          {/* Deals and Activities */}
          <div className="lg:col-span-2 space-y-6">
            {/* Deals */}
            <Card>
              <CardHeader
                title="Deals"
                subtitle={`${selectedContact.deals?.length || 0} deal(s)`}
                action={
                  <Link href={`/deals/new?contactId=${selectedContact.id}`}>
                    <Button size="sm" icon={<Plus className="w-4 h-4" />}>
                      Add Deal
                    </Button>
                  </Link>
                }
              />
              <div className="p-6">
                {selectedContact.deals && selectedContact.deals.length > 0 ? (
                  <div className="space-y-3">
                    {selectedContact.deals.map((deal) => (
                      <Link
                        key={deal.id}
                        href={`/deals/${deal.id}`}
                        className="flex items-center justify-between p-3 bg-background-tertiary rounded-lg hover:bg-background-tertiary/80 transition-colors"
                      >
                        <div>
                          <p className="text-sm font-medium text-foreground-primary">{deal.title}</p>
                          <Badge variant={deal.stage.isWon ? 'success' : deal.stage.isLost ? 'danger' : 'info'}>
                            {deal.stage.name}
                          </Badge>
                        </div>
                        <p className="text-sm font-medium text-foreground-primary">
                          ${deal.value.toLocaleString()}
                        </p>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-foreground-muted text-center py-4">No deals yet</p>
                )}
              </div>
            </Card>

            {/* Activities */}
            <Card>
              <CardHeader
                title="Activities"
                action={
                  <Button size="sm" icon={<Plus className="w-4 h-4" />} onClick={() => setIsActivityModalOpen(true)}>
                    Add Activity
                  </Button>
                }
              />
              <div className="p-6">
                {selectedContact.activities && selectedContact.activities.length > 0 ? (
                  <div className="space-y-4">
                    {selectedContact.activities.map((activity) => (
                      <div key={activity.id} className="flex items-start space-x-3 p-3 bg-background-tertiary rounded-lg">
                        <div className="flex-shrink-0 w-2 h-2 mt-2 rounded-full bg-accent-primary" />
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <ActivityTypeBadge type={activity.type} />
                            <span className="text-xs text-foreground-muted">
                              {format(new Date(activity.createdAt), 'MMM d, yyyy h:mm a')}
                            </span>
                          </div>
                          <p className="text-sm text-foreground-primary">{activity.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-foreground-muted text-center py-4">No activities yet</p>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal isOpen={isEditing} onClose={() => setIsEditing(false)} title="Edit Contact" size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              value={editData.firstName || ''}
              onChange={(e) => setEditData({ ...editData, firstName: e.target.value })}
            />
            <Input
              label="Last Name"
              value={editData.lastName || ''}
              onChange={(e) => setEditData({ ...editData, lastName: e.target.value })}
            />
          </div>
          <Input
            label="Email"
            type="email"
            value={editData.email || ''}
            onChange={(e) => setEditData({ ...editData, email: e.target.value })}
          />
          <Input
            label="Phone"
            type="tel"
            value={editData.phone || ''}
            onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
          />
          <Input
            label="Title"
            value={editData.title || ''}
            onChange={(e) => setEditData({ ...editData, title: e.target.value })}
          />
          <div className="w-full">
            <label className="block text-sm font-medium text-foreground-secondary mb-1.5">Company</label>
            <select
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-background-tertiary text-foreground-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
              value={editData.companyId || ''}
              onChange={(e) => setEditData({ ...editData, companyId: e.target.value || null })}
            >
              <option value="">No company</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>{company.name}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="secondary" onClick={() => setIsEditing(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Changes</Button>
          </div>
        </div>
      </Modal>

      {/* Add Activity Modal */}
      <Modal isOpen={isActivityModalOpen} onClose={() => setIsActivityModalOpen(false)} title="Add Activity">
        <div className="space-y-4">
          <div className="w-full">
            <label className="block text-sm font-medium text-foreground-secondary mb-1.5">Type</label>
            <select
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-background-tertiary text-foreground-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
              value={newActivity.type}
              onChange={(e) => setNewActivity({ ...newActivity, type: e.target.value as ActivityType })}
            >
              <option value="NOTE">Note</option>
              <option value="TASK">Task</option>
              <option value="CALL">Call</option>
              <option value="MEETING">Meeting</option>
            </select>
          </div>
          <Textarea
            label="Content"
            rows={4}
            value={newActivity.content}
            onChange={(e) => setNewActivity({ ...newActivity, content: e.target.value })}
          />
          {newActivity.type === 'TASK' && (
            <Input
              label="Due Date"
              type="date"
              value={newActivity.dueDate || ''}
              onChange={(e) => setNewActivity({ ...newActivity, dueDate: e.target.value })}
            />
          )}
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="secondary" onClick={() => setIsActivityModalOpen(false)}>Cancel</Button>
            <Button onClick={handleAddActivity} disabled={!newActivity.content}>Add Activity</Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
