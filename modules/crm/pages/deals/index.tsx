import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Layout } from '@/frontend/components/layout';
import { Button, Card, CardHeader, Input, Modal, EmptyState, PageLoader, Badge, StageStatusBadge } from '@/frontend/components/common';
import { useDealStore, usePipelineStore, useCompanyStore, useContactStore } from '@/frontend/store';
import { CreateDealInput, PipelineStage } from '@/frontend/types';
import { Plus, Search, Briefcase, DollarSign, Calendar, Building2, User } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { format } from 'date-fns';

export default function DealsPage() {
  const router = useRouter();
  const { dealsByStage, isLoading, fetchDealsByStage, createDeal, moveDealToStage } = useDealStore();
  const { stages, fetchStages } = usePipelineStore();
  const { companies, fetchCompanies } = useCompanyStore();
  const { contacts, fetchContacts } = useContactStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newDeal, setNewDeal] = useState<CreateDealInput>({
    title: '',
    value: 0,
    stageId: '',
    contactId: '',
    companyId: '',
    expectedClose: '',
    probability: 50,
  });

  useEffect(() => {
    fetchDealsByStage();
    fetchStages();
    fetchCompanies();
    fetchContacts();
  }, []);

  useEffect(() => {
    if (stages.length > 0 && !newDeal.stageId) {
      setNewDeal((prev) => ({ ...prev, stageId: stages[0].id }));
    }
  }, [stages]);

  const handleCreateDeal = async () => {
    try {
      const deal = await createDeal({
        ...newDeal,
        contactId: newDeal.contactId || undefined,
        companyId: newDeal.companyId || undefined,
        expectedClose: newDeal.expectedClose || undefined,
      });
      toast.success('Deal created successfully');
      setIsCreateModalOpen(false);
      setNewDeal({
        title: '',
        value: 0,
        stageId: stages[0]?.id || '',
        contactId: '',
        companyId: '',
        expectedClose: '',
        probability: 50,
      });
      router.push(`/deals/${deal.id}`);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleMoveStage = async (dealId: string, newStageId: string) => {
    try {
      await moveDealToStage(dealId, newStageId);
      fetchDealsByStage();
      toast.success('Deal moved successfully');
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

  if (isLoading && dealsByStage.length === 0) {
    return (
      <Layout title="Deals">
        <PageLoader />
      </Layout>
    );
  }

  return (
    <Layout title="Deals">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
            <Input
              placeholder="Search deals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => setIsCreateModalOpen(true)}>
            Add Deal
          </Button>
        </div>

        {/* Pipeline View */}
        {dealsByStage.length === 0 ? (
          <Card className="p-6">
            <EmptyState
              title="No deals yet"
              description="Get started by adding your first deal"
              icon={<Briefcase className="w-8 h-8" />}
              action={{
                label: 'Add Deal',
                onClick: () => setIsCreateModalOpen(true),
              }}
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 overflow-x-auto">
            {dealsByStage.map((stage) => (
              <div key={stage.id} className="min-w-[280px]">
                <Card className="h-full">
                  <div className={`px-4 py-3 border-b border-background-tertiary ${
                    stage.isWon ? 'bg-green-500/10' : stage.isLost ? 'bg-red-500/10' : 'bg-background-tertiary'
                  }`}>
                    <div className="flex items-center justify-between">
                      <h3 className={`text-sm font-medium ${
                        stage.isWon ? 'text-green-400' : stage.isLost ? 'text-red-400' : 'text-foreground-primary'
                      }`}>
                        {stage.name}
                      </h3>
                      <Badge variant={stage.isWon ? 'success' : stage.isLost ? 'danger' : 'info'}>
                        {stage.deals?.length || 0}
                      </Badge>
                    </div>
                    <p className="text-xs text-foreground-muted mt-1">
                      {formatCurrency(stage.deals?.reduce((sum, d) => sum + d.value, 0) || 0)}
                    </p>
                  </div>
                  <div className="p-2 space-y-2 max-h-[60vh] overflow-y-auto">
                    {stage.deals && stage.deals.length > 0 ? (
                      stage.deals.map((deal) => (
                        <div
                          key={deal.id}
                          className="p-3 bg-background-tertiary rounded-lg hover:bg-background-tertiary/80 transition-colors"
                        >
                          <Link href={`/deals/${deal.id}`}>
                            <h4 className="text-sm font-medium text-foreground-primary hover:text-accent-primary mb-2">
                              {deal.title}
                            </h4>
                          </Link>
                          <p className="text-sm font-semibold text-accent-primary mb-2">
                            {formatCurrency(deal.value)}
                          </p>
                          {deal.company && (
                            <div className="flex items-center text-xs text-foreground-muted mb-1">
                              <Building2 className="w-3 h-3 mr-1" />
                              {deal.company.name}
                            </div>
                          )}
                          {deal.contact && (
                            <div className="flex items-center text-xs text-foreground-muted mb-1">
                              <User className="w-3 h-3 mr-1" />
                              {deal.contact.firstName} {deal.contact.lastName}
                            </div>
                          )}
                          {deal.expectedClose && (
                            <div className="flex items-center text-xs text-foreground-muted">
                              <Calendar className="w-3 h-3 mr-1" />
                              {format(new Date(deal.expectedClose), 'MMM d, yyyy')}
                            </div>
                          )}
                          {!stage.isWon && !stage.isLost && (
                            <div className="mt-2 pt-2 border-t border-background-secondary">
                              <select
                                className="w-full text-xs px-2 py-1 rounded bg-background-secondary border border-background-tertiary text-foreground-primary"
                                value={deal.stageId}
                                onChange={(e) => handleMoveStage(deal.id, e.target.value)}
                              >
                                {stages.map((s) => (
                                  <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-foreground-muted text-center py-4">No deals</p>
                    )}
                  </div>
                </Card>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Add Deal"
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Deal Title"
            value={newDeal.title}
            onChange={(e) => setNewDeal({ ...newDeal, title: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Value"
              type="number"
              value={newDeal.value}
              onChange={(e) => setNewDeal({ ...newDeal, value: parseFloat(e.target.value) || 0 })}
            />
            <div className="w-full">
              <label className="block text-sm font-medium text-foreground-secondary mb-1.5">Stage</label>
              <select
                className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-background-tertiary text-foreground-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
                value={newDeal.stageId}
                onChange={(e) => setNewDeal({ ...newDeal, stageId: e.target.value })}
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
                value={newDeal.companyId}
                onChange={(e) => setNewDeal({ ...newDeal, companyId: e.target.value })}
              >
                <option value="">Select a company</option>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>{company.name}</option>
                ))}
              </select>
            </div>
            <div className="w-full">
              <label className="block text-sm font-medium text-foreground-secondary mb-1.5">Contact</label>
              <select
                className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-background-tertiary text-foreground-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
                value={newDeal.contactId}
                onChange={(e) => setNewDeal({ ...newDeal, contactId: e.target.value })}
              >
                <option value="">Select a contact</option>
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
              value={newDeal.expectedClose}
              onChange={(e) => setNewDeal({ ...newDeal, expectedClose: e.target.value })}
            />
            <Input
              label="Probability (%)"
              type="number"
              min={0}
              max={100}
              value={newDeal.probability}
              onChange={(e) => setNewDeal({ ...newDeal, probability: parseInt(e.target.value) || 0 })}
            />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="secondary" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateDeal}
              disabled={!newDeal.title || !newDeal.stageId}
            >
              Create Deal
            </Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
