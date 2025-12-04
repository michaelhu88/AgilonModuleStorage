import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../frontend/components/layout/Layout';
import { Button, Card, PageLoader } from '../../frontend/components/common';
import TransactionForm from '../../frontend/components/transactions/TransactionForm';
import { useAccountStore, useTransactionStore } from '../../frontend/store';
import { CreateTransactionInput } from '../../frontend/types';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function NewTransactionPage() {
  const router = useRouter();
  const { accounts, fetchAccounts, isLoading: accountsLoading } = useAccountStore();
  const { createTransaction } = useTransactionStore();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (accounts.length === 0) {
      fetchAccounts();
    }
  }, [accounts.length, fetchAccounts]);

  const handleSubmit = async (data: CreateTransactionInput) => {
    setSubmitting(true);
    try {
      const transaction = await createTransaction(data);
      toast.success(`Transaction ${transaction.number} created successfully`);
      router.push(`/transactions/${transaction.id}`);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (accountsLoading) {
    return (
      <Layout title="New Transaction">
        <PageLoader />
      </Layout>
    );
  }

  return (
    <Layout title="New Transaction">
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => router.push('/transactions')} icon={<ArrowLeft className="w-4 h-4" />}>
          Back to Transactions
        </Button>

        <Card>
          <h2 className="text-lg font-semibold text-foreground-primary mb-6">Create New Transaction</h2>
          <TransactionForm
            accounts={accounts.filter((a) => a.isActive)}
            onSubmit={handleSubmit}
            onCancel={() => router.push('/transactions')}
            loading={submitting}
          />
        </Card>
      </div>
    </Layout>
  );
}
