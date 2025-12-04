import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../frontend/components/layout/Layout';
import { Button, Card, CardHeader, Modal, PageLoader } from '../../frontend/components/common';
import { TransactionStatusBadge } from '../../frontend/components/common/Badge';
import JournalEntryTable from '../../frontend/components/transactions/JournalEntryTable';
import { useTransactionStore } from '../../frontend/store';
import { ArrowLeft, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TransactionDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const {
    selectedTransaction,
    isLoading,
    fetchTransactionById,
    postTransaction,
    voidTransaction,
    clearSelectedTransaction,
  } = useTransactionStore();
  const [isVoidModalOpen, setIsVoidModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (id && typeof id === 'string') {
      fetchTransactionById(id);
    }
    return () => clearSelectedTransaction();
  }, [id, fetchTransactionById, clearSelectedTransaction]);

  const handlePost = async () => {
    if (!selectedTransaction) return;
    setSubmitting(true);
    try {
      await postTransaction(selectedTransaction.id);
      toast.success('Transaction posted successfully');
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVoid = async () => {
    if (!selectedTransaction) return;
    setSubmitting(true);
    try {
      await voidTransaction(selectedTransaction.id);
      toast.success('Transaction voided successfully');
      setIsVoidModalOpen(false);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  if (isLoading || !selectedTransaction) {
    return (
      <Layout title="Transaction Details">
        <PageLoader />
      </Layout>
    );
  }

  const totalAmount = selectedTransaction.journalEntries.reduce((sum, e) => sum + Number(e.debit), 0);

  return (
    <Layout title={`Transaction ${selectedTransaction.number}`}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.push('/transactions')} icon={<ArrowLeft className="w-4 h-4" />}>
            Back to Transactions
          </Button>
          <div className="flex gap-2">
            {selectedTransaction.status === 'DRAFT' && (
              <Button onClick={handlePost} loading={submitting} icon={<Check className="w-4 h-4" />}>
                Post Transaction
              </Button>
            )}
            {selectedTransaction.status === 'POSTED' && (
              <Button variant="danger" onClick={() => setIsVoidModalOpen(true)} icon={<X className="w-4 h-4" />}>
                Void Transaction
              </Button>
            )}
          </div>
        </div>

        {/* Transaction Details */}
        <Card>
          <CardHeader
            title="Transaction Information"
            action={<TransactionStatusBadge status={selectedTransaction.status} />}
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
            <div>
              <label className="text-sm text-foreground-muted">Transaction Number</label>
              <p className="text-foreground-primary font-medium">{selectedTransaction.number}</p>
            </div>
            <div>
              <label className="text-sm text-foreground-muted">Date</label>
              <p className="text-foreground-primary">{new Date(selectedTransaction.date).toLocaleDateString()}</p>
            </div>
            <div>
              <label className="text-sm text-foreground-muted">Reference</label>
              <p className="text-foreground-primary">{selectedTransaction.reference || '-'}</p>
            </div>
            <div>
              <label className="text-sm text-foreground-muted">Total Amount</label>
              <p className="text-foreground-primary font-semibold">{formatCurrency(totalAmount)}</p>
            </div>
            <div className="col-span-2 md:col-span-4">
              <label className="text-sm text-foreground-muted">Description</label>
              <p className="text-foreground-primary">{selectedTransaction.description}</p>
            </div>
          </div>

          <h3 className="text-sm font-medium text-foreground-secondary mb-3">Journal Entries</h3>
          <JournalEntryTable entries={selectedTransaction.journalEntries} />
        </Card>

        {/* Void Confirmation Modal */}
        <Modal
          isOpen={isVoidModalOpen}
          onClose={() => setIsVoidModalOpen(false)}
          title="Void Transaction"
          size="sm"
          footer={
            <>
              <Button variant="secondary" onClick={() => setIsVoidModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleVoid} loading={submitting}>
                Void Transaction
              </Button>
            </>
          }
        >
          <p className="text-foreground-secondary">
            Are you sure you want to void this transaction? A reversing entry will be created.
          </p>
        </Modal>
      </div>
    </Layout>
  );
}
