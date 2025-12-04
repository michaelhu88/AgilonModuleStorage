import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../frontend/components/layout/Layout';
import { Button, Card } from '../../frontend/components/common';
import InvoiceForm from '../../frontend/components/invoices/InvoiceForm';
import { useInvoiceStore } from '../../frontend/store';
import { CreateInvoiceInput } from '../../frontend/types';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function NewInvoicePage() {
  const router = useRouter();
  const { createInvoice } = useInvoiceStore();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (data: CreateInvoiceInput) => {
    setSubmitting(true);
    try {
      const invoice = await createInvoice(data);
      toast.success(`Invoice ${invoice.number} created successfully`);
      router.push(`/invoices/${invoice.id}`);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout title="New Invoice">
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => router.push('/invoices')} icon={<ArrowLeft className="w-4 h-4" />}>
          Back to Invoices
        </Button>

        <h2 className="text-lg font-semibold text-foreground-primary">Create New Invoice</h2>

        <InvoiceForm
          onSubmit={handleSubmit}
          onCancel={() => router.push('/invoices')}
          loading={submitting}
        />
      </div>
    </Layout>
  );
}
