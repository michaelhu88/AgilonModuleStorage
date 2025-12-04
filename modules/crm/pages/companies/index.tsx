import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Layout } from '@/frontend/components/layout';
import { Button, Card, Input, Modal, EmptyState, PageLoader, Badge } from '@/frontend/components/common';
import { useCompanyStore } from '@/frontend/store';
import { CreateCompanyInput } from '@/frontend/types';
import { Plus, Search, Globe, Building2, Trash2, Edit, Users, Briefcase } from 'lucide-react';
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

export default function CompaniesPage() {
  const router = useRouter();
  const { companies, isLoading, fetchCompanies, createCompany, deleteCompany } = useCompanyStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newCompany, setNewCompany] = useState<CreateCompanyInput>({
    name: '',
    website: '',
    industry: '',
    address: '',
  });

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      fetchCompanies({ search: searchQuery });
    } else {
      fetchCompanies();
    }
  }, [searchQuery]);

  const handleCreateCompany = async () => {
    try {
      const company = await createCompany(newCompany);
      toast.success('Company created successfully');
      setIsCreateModalOpen(false);
      setNewCompany({ name: '', website: '', industry: '', address: '' });
      router.push(`/companies/${company.id}`);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleDeleteCompany = async (id: string) => {
    if (!confirm('Are you sure you want to delete this company?')) return;
    try {
      await deleteCompany(id);
      toast.success('Company deleted successfully');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  if (isLoading && companies.length === 0) {
    return (
      <Layout title="Companies">
        <PageLoader />
      </Layout>
    );
  }

  return (
    <Layout title="Companies">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
            <Input
              placeholder="Search companies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => setIsCreateModalOpen(true)}>
            Add Company
          </Button>
        </div>

        {/* Companies Grid */}
        {companies.length === 0 ? (
          <Card className="p-6">
            <EmptyState
              title="No companies yet"
              description="Get started by adding your first company"
              icon={<Building2 className="w-8 h-8" />}
              action={{
                label: 'Add Company',
                onClick: () => setIsCreateModalOpen(true),
              }}
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {companies.map((company) => (
              <Card key={company.id} className="hover:border-accent-primary/50 transition-colors">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-lg bg-accent-primary/20 flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-accent-primary" />
                      </div>
                      <div>
                        <Link href={`/companies/${company.id}`}>
                          <h3 className="text-lg font-medium text-foreground-primary hover:text-accent-primary">
                            {company.name}
                          </h3>
                        </Link>
                        {company.industry && (
                          <p className="text-sm text-foreground-muted">{company.industry}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {company.website && (
                    <a
                      href={company.website.startsWith('http') ? company.website : `https://${company.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-sm text-foreground-secondary hover:text-accent-primary mb-4"
                    >
                      <Globe className="w-4 h-4 mr-2" />
                      {company.website}
                    </a>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t border-background-tertiary">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center text-sm text-foreground-muted">
                        <Users className="w-4 h-4 mr-1" />
                        {company._count?.contacts || 0}
                      </div>
                      <div className="flex items-center text-sm text-foreground-muted">
                        <Briefcase className="w-4 h-4 mr-1" />
                        {company._count?.deals || 0}
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Button variant="ghost" size="sm" onClick={() => router.push(`/companies/${company.id}`)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteCompany(company.id)}
                      >
                        <Trash2 className="w-4 h-4 text-accent-danger" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Add Company"
      >
        <div className="space-y-4">
          <Input
            label="Company Name"
            value={newCompany.name}
            onChange={(e) => setNewCompany({ ...newCompany, name: e.target.value })}
            required
          />
          <Input
            label="Website"
            type="url"
            value={newCompany.website}
            onChange={(e) => setNewCompany({ ...newCompany, website: e.target.value })}
            placeholder="https://example.com"
          />
          <div className="w-full">
            <label className="block text-sm font-medium text-foreground-secondary mb-1.5">
              Industry
            </label>
            <select
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-background-tertiary text-foreground-primary focus:outline-none focus:ring-2 focus:ring-accent-primary"
              value={newCompany.industry}
              onChange={(e) => setNewCompany({ ...newCompany, industry: e.target.value })}
            >
              <option value="">Select an industry</option>
              {INDUSTRIES.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Address"
            value={newCompany.address}
            onChange={(e) => setNewCompany({ ...newCompany, address: e.target.value })}
          />
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="secondary" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateCompany}
              disabled={!newCompany.name}
            >
              Create Company
            </Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
