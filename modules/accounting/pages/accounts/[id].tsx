import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../frontend/components/layout/Layout';
import { Button, Card, CardHeader, Modal, PageLoader } from '../../frontend/components/common';
import { AccountTypeBadge } from '../../frontend/components/common/Badge';
import AccountForm from '../../frontend/components/accounts/AccountForm';
import { useAccountStore } from '../../frontend/store';
import { UpdateAccountInput } from '../../frontend/types';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AccountDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const {
    accounts,
    selectedAccount,
    isLoading,
    fetchAccountById,
    fetchAccounts,
    updateAccount,
    deleteAccount,
    clearSelectedAccount,
  } = useAccountStore();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (id && typeof id === 'string') {
      fetchAccountById(id);
      if (accounts.length === 0) {
        fetchAccounts();
      }
    }
    return () => clearSelectedAccount();
  }, [id, fetchAccountById, fetchAccounts, accounts.length, clearSelectedAccount]);

  const handleUpdateAccount = async (data: UpdateAccountInput) => {
    if (!selectedAccount) return;
    setSubmitting(true);
    try {
      await updateAccount(selectedAccount.id, data);
      toast.success('Account updated successfully');
      setIsEditModalOpen(false);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!selectedAccount) return;
    setSubmitting(true);
    try {
      await deleteAccount(selectedAccount.id);
      toast.success('Account deleted successfully');
      router.push('/accounts');
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading || !selectedAccount) {
    return (
      <Layout title="Account Details">
        <PageLoader />
      </Layout>
    );
  }

  return (
    <Layout title={`${selectedAccount.code} - ${selectedAccount.name}`}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.push('/accounts')} icon={<ArrowLeft className="w-4 h-4" />}>
            Back to Accounts
          </Button>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setIsEditModalOpen(true)} icon={<Edit className="w-4 h-4" />}>
              Edit
            </Button>
            {!selectedAccount.isSystem && (
              <Button variant="danger" onClick={() => setIsDeleteModalOpen(true)} icon={<Trash2 className="w-4 h-4" />}>
                Delete
              </Button>
            )}
          </div>
        </div>

        {/* Account Details */}
        <Card>
          <CardHeader title="Account Information" />
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="text-sm text-foreground-muted">Account Code</label>
              <p className="text-foreground-primary font-medium">{selectedAccount.code}</p>
            </div>
            <div>
              <label className="text-sm text-foreground-muted">Account Name</label>
              <p className="text-foreground-primary font-medium">{selectedAccount.name}</p>
            </div>
            <div>
              <label className="text-sm text-foreground-muted">Account Type</label>
              <div className="mt-1">
                <AccountTypeBadge type={selectedAccount.type} />
              </div>
            </div>
            <div>
              <label className="text-sm text-foreground-muted">Normal Balance</label>
              <p className="text-foreground-primary">{selectedAccount.normalBalance}</p>
            </div>
            <div>
              <label className="text-sm text-foreground-muted">Status</label>
              <p className={selectedAccount.isActive ? 'text-accent-success' : 'text-foreground-muted'}>
                {selectedAccount.isActive ? 'Active' : 'Inactive'}
              </p>
            </div>
            <div>
              <label className="text-sm text-foreground-muted">System Account</label>
              <p className="text-foreground-primary">{selectedAccount.isSystem ? 'Yes' : 'No'}</p>
            </div>
            {selectedAccount.description && (
              <div className="col-span-2">
                <label className="text-sm text-foreground-muted">Description</label>
                <p className="text-foreground-primary">{selectedAccount.description}</p>
              </div>
            )}
            {selectedAccount.parent && (
              <div>
                <label className="text-sm text-foreground-muted">Parent Account</label>
                <p className="text-foreground-primary">
                  {selectedAccount.parent.code} - {selectedAccount.parent.name}
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Edit Modal */}
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          title="Edit Account"
          size="md"
        >
          <AccountForm
            account={selectedAccount}
            accounts={accounts}
            onSubmit={handleUpdateAccount}
            onCancel={() => setIsEditModalOpen(false)}
            loading={submitting}
          />
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          title="Delete Account"
          size="sm"
          footer={
            <>
              <Button variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleDeleteAccount} loading={submitting}>
                Delete Account
              </Button>
            </>
          }
        >
          <p className="text-foreground-secondary">
            Are you sure you want to delete this account? This action cannot be undone.
          </p>
        </Modal>
      </div>
    </Layout>
  );
}
