import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Layout } from '@/frontend/components/layout';
import { Button, Card, CardHeader, Input, Textarea, Modal, PageLoader, Badge, ActivityTypeBadge } from '@/frontend/components/common';
import { useDealStore, usePipelineStore, useCompanyStore, useContactStore, useActivityStore } from '@/frontend/store';
import { UpdateDealInput, CreateActivityInput, ActivityType } from '@/frontend/types';
import { ArrowLeft, DollarSign, Calendar, Building2, User, Edit, Trash2, Plus, Percent } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { format } from 'date-fns';

export default function DealDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { selectedDeal, isLoading, fetchDealById, updateDeal, moveDealToStage, deleteDeal, clearSelectedDeal } = useDealStore();
  const { stages, fetchStages } = usePipelineStore();
  const { companies, fetchCompanies } = useCompanyStore();
  const { contacts, fetchContacts } = useContactStore();
  const { createActivity } = useActivityStore();

  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<UpdateDealInput>({});
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [newActivity, setNewActivity] = useState<CreateActivityInput>({
    type: 'NOTE',
    content: '',
    dealId: '',
  });

  useEffect(() => {
    if (id && typeof id === 'string') {
      fetchDealById(id);
      fetchStages();
      fetchCompanies();
      fetchContacts();
    }
    return () => clearSelectedDeal();
  }, [id]);

  useEffect(() => {
    if (selectedDeal) {
      setEditData({
        title: selectedDeal.title,
        value: selectedDeal.value,
        stageId: selectedDeal.stageId,
        companyId: selectedDeal.companyId || '',
        contactId: selectedDeal.contactId || '',
        expectedClose: selectedDeal.expectedClose?.split('T')[0] || '',
        probability: selectedDeal.probability || 0,
        description: selectedDeal.description || '',
      });
      setNewActivity((prev) => ({ ...prev, dealId: selectedDeal.id }));
    }
  }, [selectedDeal]);

  const handleSave = async () => {
    if (!id || typeof id !== 'string') return;
    try {
      await updateDeal(id, {
        ...editData,
        companyId: editData.companyId || null,
        contactId: editData.contactId || null,
        expectedClose: editData.expectedClose || null,
      });
      toast.success('Deal updated successfully');
      setIsEditing(false);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleStageChange = async (newStageId: string) => {
    if (!id || typeof id !== 'string') return;
    try {
      await moveDealToStage(id, newStageId);
      toast.success('Deal moved successfully');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleDelete = async () => {
    if (!id || typeof id !== 'string') return;
    if (!confirm('Are you sure you want to delete this deal?')) return;
    try {
      await deleteDeal(id);
      toast.success('Deal deleted successfully');
      router.push('/deals');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleAddActivity = async () => {
    try {
      await createActivity(newActivity);
      toast.success('Activity added successfully');
      setIsActivityModalOpen(false);
      setNewActivity({ type: 'NOTE', content: '', dealId: selectedDeal?.id || '' });
      if (id && typeof id === 'string') {
        fetchDealById(id);
      }
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  if (isLoading || !selectedDeal) {
    return (
      <Layout title="Deal Details">
        <PageLoader />
      </Layout>
    );
  }

  return (
    <Layout title={selectedDeal.title}>
      <div className="space-y-6">
        {/* Back Button */}
        <Link href="/deals" className="inline-flex items-center text-sm text-foreground-muted hover:text-foreground-primary">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Deals
        </Link>

        {/* Deal Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground-primary mb-2">{selectedDeal.title}</h1>
            <div className="flex items-center space-x-4">
              <Badge variant={selectedDeal.stage.isWon ? 'success' : selectedDeal.stage.isLost ? 'danger' : 'info'}>
                {selectedDeal.stage.name}
              </Badge>
              <span className="text-2xl font-bold text-accent-primary">
                {formatCurrency(selectedDeal.value)}
              </span>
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

        {/* Stage Progress */}
        {!selectedDeal.stage.isWon && !selectedDeal.stage.isLost && (
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground-muted">Move to:</span>
              <div className="flex items-center space-x-2">
                {stages.map((stage) => (
                  <Button
                    key={stage.id}
                    variant={stage.id === selectedDeal.stageId ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => handleStageChange(stage.id)}
                  >
                    {stage.name}
                  </Button>
                ))}
              </div>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Deal Info */}
          <Card className="lg:col-span-1">
            <CardHeader title="Deal Information" />
            <div className="p-6 space-y-4">
              {selectedDeal.expectedClose && (
                <div className="flex items-center">
                  <Calendar className="w-5 h-5 text-foreground-muted mr-3" />
                  <div>
                    <p className="text-xs text-foreground-muted">Expected Close</p>
                    <p className="text-sm text-foreground-primary">
                      {format(new Date(selectedDeal.expectedClose), 'MMMM d, yyyy')}
                    </p>
                  </div>
                </div>
              )}
              {selectedDeal.probability !== null && (
                <div className="flex items-center">
                  <Percent className="w-5 h-5 text-foreground-muted mr-3" />
                  <div>
                    <p className="text-xs text-foreground-muted">Probability</p>
                    <p className="text-sm text-foreground-primary">{selectedDeal.probability}%</p>
                  </div>
                </div>
              )}
              {selectedDeal.company && (
                <div className="flex items-center">
                  <Building2 className="w-5 h-5 text-foreground-muted mr-3" />
                  <div>
                    <p className="text-xs text-foreground-muted">Company</p>
                    <Link href={`/companies/${selectedDeal.company.id}`} className="text-sm text-foreground-primary hover:text-accent-primary">
                      {selectedDeal.company.name}
                    </Link>
                  </div>
                </div>
              )}
              {selectedDeal.contact && (
                <div className="flex items-center">
                  <User className="w-5 h-5 text-foreground-muted mr-3" />
                  <div>
                    <p className="text-xs text-foreground-muted">Contact</p>
                    <Link href={`/contacts/${selectedDeal.contact.id}`} className="text-sm text-foreground-primary hover:text-accent-primary">
                      {selectedDeal.contact.firstName} {selectedDeal.contact.lastName}
                    </Link>
                  </div>
                </div>
              )}
              {selectedDeal.description && (
                <div className="pt-4 border-t border-background-tertiary">
                  <p className="text-sm text-foreground-muted mb-2">Description</p>
                  <p className="text-sm text-foreground-primary whitespace-pre-wrap">{selectedDeal.description}</p>
                </div>
              )}
            </div>
          </Card>

          {/* Activities */}
          <Card className="lg:col-span-2">
            <CardHeader
              title="Activities"
              action={
                <Button size="sm" icon={<Plus className="w-4 h-4" />} onClick={() => setIsActivityModalOpen(true)}>
                  Add Activity
                </Button>
              }
            />
            <div className="p-6">
              {selectedDeal.activities && selectedDeal.activities.length > 0 ? (
                <div className="space-y-4">
                  {selectedDeal.activities.map((activity) => (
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

      {/* Edit Modal */}
      <Modal isOpen={isEditing} onClose={() => setIsEditing(false)} title="Edit Deal" size="lg">
        <div className="space-y-4">
          <Input
            label="Deal Title"
            value={editData.title || ''}
            onChange={(e) => setEditData({ ...editData, title: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Value"
              type="number"
              value={editData.value || 0}
              onChange={(e) => setEditData({ ...editData, value: parseFloat(e.target.value) || 0 })}
            />
            <div className="w-full">
              <label className="block text-sm font-medium text-foreground-secondary mb-1.5">Stage</label>
              <select
                className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-background-tertiary text-foreground-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
                value={editData.stageId || ''}
                onChange={(e) => setEditData({ ...editData, stageId: e.target.value })}
              >
                {stages.map((stage) => (
                  <option key={stage.id} value={stage.id}>{stage.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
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
            <div className="w-full">
              <label className="block text-sm font-medium text-foreground-secondary mb-1.5">Contact</label>
              <select
                className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-background-tertiary text-foreground-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
                value={editData.contactId || ''}
                onChange={(e) => setEditData({ ...editData, contactId: e.target.value || null })}
              >
                <option value="">No contact</option>
                {contacts.map((contact) => (
                  <option key={contact.id} value={contact.id}>
                    {contact.firstName} {contact.lastName}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Expected Close Date"
              type="date"
              value={editData.expectedClose || ''}
              onChange={(e) => setEditData({ ...editData, expectedClose: e.target.value || null })}
            />
            <Input
              label="Probability (%)"
              type="number"
              min={0}
              max={100}
              value={editData.probability || 0}
              onChange={(e) => setEditData({ ...editData, probability: parseInt(e.target.value) || null })}
            />
          </div>
          <Textarea
            label="Description"
            rows={4}
            value={editData.description || ''}
            onChange={(e) => setEditData({ ...editData, description: e.target.value })}
          />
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
