import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../frontend/components/layout/Layout';
import { Button, Table, Modal, Select, Input, PageLoader, EmptyState } from '../../frontend/components/common';
import { AccountTypeBadge } from '../../frontend/components/common/Badge';
import AccountForm from '../../frontend/components/accounts/AccountForm';
import { useAccountStore } from '../../frontend/store';
import { Account, CreateAccountInput } from '../../frontend/types';
import { Plus, Search } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AccountsPage() {
  const router = useRouter();
  const { accounts, isLoading, fetchAccounts, createAccount } = useAccountStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const handleCreateAccount = async (data: CreateAccountInput) => {
    setSubmitting(true);
    try {
      await createAccount(data);
      toast.success('Account created successfully');
      setIsModalOpen(false);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredAccounts = accounts.filter((account) => {
    if (typeFilter && account.type !== typeFilter) return false;
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        account.name.toLowerCase().includes(search) ||
        account.code.toLowerCase().includes(search)
      );
    }
    return true;
  });

  // Group accounts by type
  const groupedAccounts = filteredAccounts.reduce((groups, account) => {
    const type = account.type;
    if (!groups[type]) groups[type] = [];
    groups[type].push(account);
    return groups;
  }, {} as Record<string, Account[]>);

  const typeOrder = ['ASSET', 'LIABILITY', 'EQUITY', 'INCOME', 'EXPENSE'];

  const columns = [
    { key: 'code', header: 'Code', sortable: true },
    { key: 'name', header: 'Name', sortable: true },
    {
      key: 'type',
      header: 'Type',
      render: (row: Account) => <AccountTypeBadge type={row.type} />,
    },
    { key: 'description', header: 'Description' },
    {
      key: 'isActive',
      header: 'Status',
      render: (row: Account) => (
        <span className={row.isActive ? 'text-accent-success' : 'text-foreground-muted'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ];

  if (isLoading && accounts.length === 0) {
    return (
      <Layout title="Chart of Accounts">
        <PageLoader />
      </Layout>
    );
  }

  return (
    <Layout title="Chart of Accounts">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
              <input
                type="text"
                placeholder="Search accounts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-background-tertiary border border-background-tertiary rounded-lg text-sm text-foreground-primary placeholder-foreground-muted w-64"
              />
            </div>
            <Select
              options={[
                { value: '', label: 'All Types' },
                { value: 'ASSET', label: 'Assets' },
                { value: 'LIABILITY', label: 'Liabilities' },
                { value: 'EQUITY', label: 'Equity' },
                { value: 'INCOME', label: 'Income' },
                { value: 'EXPENSE', label: 'Expenses' },
              ]}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            />
          </div>
          <Button onClick={() => setIsModalOpen(true)} icon={<Plus className="w-4 h-4" />}>
            Add Account
          </Button>
        </div>

        {/* Account List */}
        {filteredAccounts.length === 0 ? (
          <EmptyState
            title="No accounts found"
            description="Create your first account to get started"
            action={{
              label: 'Add Account',
              onClick: () => setIsModalOpen(true),
            }}
          />
        ) : (
          <div className="space-y-6">
            {typeOrder.map((type) => {
              const typeAccounts = groupedAccounts[type];
              if (!typeAccounts || typeAccounts.length === 0) return null;

              return (
                <div key={type}>
                  <h2 className="text-lg font-semibold text-foreground-primary mb-3 capitalize">
                    {type.toLowerCase().replace('_', ' ')}s
                  </h2>
                  <Table
                    columns={columns}
                    data={typeAccounts}
                    keyField="id"
                    onRowClick={(row) => router.push(`/accounts/${row.id}`)}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* Create Account Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Create New Account"
          size="md"
        >
          <AccountForm
            accounts={accounts}
            onSubmit={handleCreateAccount}
            onCancel={() => setIsModalOpen(false)}
            loading={submitting}
          />
        </Modal>
      </div>
    </Layout>
  );
}
