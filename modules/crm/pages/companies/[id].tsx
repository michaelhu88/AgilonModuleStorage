import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Layout } from '@/frontend/components/layout';
import { Button, Card, CardHeader, Input, Textarea, Modal, PageLoader, Badge } from '@/frontend/components/common';
import { useCompanyStore } from '@/frontend/store';
import { UpdateCompanyInput } from '@/frontend/types';
import { ArrowLeft, Globe, Building2, MapPin, Edit, Trash2, Plus, Users, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

const INDUSTRIES = [
  'Technology',
  'Healthcare',
  'Finance',
  'Manufacturing',
  'Retail',
  'Education',
  'Real Estate',
  'Consulting',
  'Marketing',
  'Legal',
  'Other',
];

export default function CompanyDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { selectedCompany, isLoading, fetchCompanyById, updateCompany, deleteCompany, clearSelectedCompany } = useCompanyStore();

  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<UpdateCompanyInput>({});

  useEffect(() => {
    if (id && typeof id === 'string') {
      fetchCompanyById(id);
    }
    return () => clearSelectedCompany();
  }, [id]);

  useEffect(() => {
    if (selectedCompany) {
      setEditData({
        name: selectedCompany.name,
        website: selectedCompany.website || '',
        industry: selectedCompany.industry || '',
        address: selectedCompany.address || '',
        notes: selectedCompany.notes || '',
      });
    }
  }, [selectedCompany]);

  const handleSave = async () => {
    if (!id || typeof id !== 'string') return;
    try {
      await updateCompany(id, editData);
      toast.success('Company updated successfully');
      setIsEditing(false);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleDelete = async () => {
    if (!id || typeof id !== 'string') return;
    if (!confirm('Are you sure you want to delete this company?')) return;
    try {
      await deleteCompany(id);
      toast.success('Company deleted successfully');
      router.push('/companies');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  if (isLoading || !selectedCompany) {
    return (
      <Layout title="Company Details">
        <PageLoader />
      </Layout>
    );
  }

  return (
    <Layout title={selectedCompany.name}>
      <div className="space-y-6">
        {/* Back Button */}
        <Link href="/companies" className="inline-flex items-center text-sm text-foreground-muted hover:text-foreground-primary">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Companies
        </Link>

        {/* Company Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-xl bg-accent-primary/20 flex items-center justify-center">
              <Building2 className="w-8 h-8 text-accent-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground-primary">{selectedCompany.name}</h1>
              {selectedCompany.industry && (
                <Badge variant="info">{selectedCompany.industry}</Badge>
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
          {/* Company Info */}
          <Card className="lg:col-span-1">
            <CardHeader title="Company Information" />
            <div className="p-6 space-y-4">
              {selectedCompany.website && (
                <div className="flex items-center">
                  <Globe className="w-5 h-5 text-foreground-muted mr-3" />
                  <a
                    href={selectedCompany.website.startsWith('http') ? selectedCompany.website : `https://${selectedCompany.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-foreground-primary hover:text-accent-primary"
                  >
                    {selectedCompany.website}
                  </a>
                </div>
              )}
              {selectedCompany.address && (
                <div className="flex items-start">
                  <MapPin className="w-5 h-5 text-foreground-muted mr-3 mt-0.5" />
                  <span className="text-sm text-foreground-primary">{selectedCompany.address}</span>
                </div>
              )}

              <div className="flex items-center space-x-6 pt-4 border-t border-background-tertiary">
                <div className="flex items-center">
                  <Users className="w-5 h-5 text-foreground-muted mr-2" />
                  <span className="text-sm text-foreground-primary">
                    {selectedCompany._count?.contacts || 0} contacts
                  </span>
                </div>
                <div className="flex items-center">
                  <Briefcase className="w-5 h-5 text-foreground-muted mr-2" />
                  <span className="text-sm text-foreground-primary">
                    {selectedCompany._count?.deals || 0} deals
                  </span>
                </div>
              </div>

              {selectedCompany.notes && (
                <div className="pt-4 border-t border-background-tertiary">
                  <p className="text-sm text-foreground-muted mb-2">Notes</p>
                  <p className="text-sm text-foreground-primary whitespace-pre-wrap">{selectedCompany.notes}</p>
                </div>
              )}
            </div>
          </Card>

          {/* Contacts and Deals */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contacts */}
            <Card>
              <CardHeader
                title="Contacts"
                subtitle={`${selectedCompany.contacts?.length || 0} contact(s)`}
                action={
                  <Link href={`/contacts/new?companyId=${selectedCompany.id}`}>
                    <Button size="sm" icon={<Plus className="w-4 h-4" />}>
                      Add Contact
                    </Button>
                  </Link>
                }
              />
              <div className="p-6">
                {selectedCompany.contacts && selectedCompany.contacts.length > 0 ? (
                  <div className="space-y-3">
                    {selectedCompany.contacts.map((contact) => (
                      <Link
                        key={contact.id}
                        href={`/contacts/${contact.id}`}
                        className="flex items-center justify-between p-3 bg-background-tertiary rounded-lg hover:bg-background-tertiary/80 transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-accent-primary flex items-center justify-center text-white text-sm font-medium">
                            {contact.firstName[0]}{contact.lastName[0]}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground-primary">
                              {contact.firstName} {contact.lastName}
                            </p>
                            {contact.title && (
                              <p className="text-xs text-foreground-muted">{contact.title}</p>
                            )}
                          </div>
                        </div>
                        {contact.email && (
                          <span className="text-xs text-foreground-muted">{contact.email}</span>
                        )}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-foreground-muted text-center py-4">No contacts yet</p>
                )}
              </div>
            </Card>

            {/* Deals */}
            <Card>
              <CardHeader
                title="Deals"
                subtitle={`${selectedCompany.deals?.length || 0} deal(s)`}
                action={
                  <Link href={`/deals/new?companyId=${selectedCompany.id}`}>
                    <Button size="sm" icon={<Plus className="w-4 h-4" />}>
                      Add Deal
                    </Button>
                  </Link>
                }
              />
              <div className="p-6">
                {selectedCompany.deals && selectedCompany.deals.length > 0 ? (
                  <div className="space-y-3">
                    {selectedCompany.deals.map((deal) => (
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
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal isOpen={isEditing} onClose={() => setIsEditing(false)} title="Edit Company" size="lg">
        <div className="space-y-4">
          <Input
            label="Company Name"
            value={editData.name || ''}
            onChange={(e) => setEditData({ ...editData, name: e.target.value })}
          />
          <Input
            label="Website"
            type="url"
            value={editData.website || ''}
            onChange={(e) => setEditData({ ...editData, website: e.target.value })}
          />
          <div className="w-full">
            <label className="block text-sm font-medium text-foreground-secondary mb-1.5">Industry</label>
            <select
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-background-tertiary text-foreground-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
              value={editData.industry || ''}
              onChange={(e) => setEditData({ ...editData, industry: e.target.value })}
            >
              <option value="">Select an industry</option>
              {INDUSTRIES.map((industry) => (
                <option key={industry} value={industry}>{industry}</option>
              ))}
            </select>
          </div>
          <Input
            label="Address"
            value={editData.address || ''}
            onChange={(e) => setEditData({ ...editData, address: e.target.value })}
          />
          <Textarea
            label="Notes"
            rows={4}
            value={editData.notes || ''}
            onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
          />
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="secondary" onClick={() => setIsEditing(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Changes</Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
