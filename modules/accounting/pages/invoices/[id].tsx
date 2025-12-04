import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../frontend/components/layout/Layout';
import { Button, Card, CardHeader, Modal, PageLoader } from '../../frontend/components/common';
import { InvoiceStatusBadge } from '../../frontend/components/common/Badge';
import PaymentForm from '../../frontend/components/payments/PaymentForm';
import { useInvoiceStore, usePaymentStore } from '../../frontend/store';
import { CreatePaymentInput } from '../../frontend/types';
import { ArrowLeft, Send, CreditCard, X, Printer } from 'lucide-react';
import toast from 'react-hot-toast';

export default function InvoiceDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const {
    selectedInvoice,
    isLoading,
    fetchInvoiceById,
    sendInvoice,
    cancelInvoice,
    clearSelectedInvoice,
  } = useInvoiceStore();
  const { createPayment } = usePaymentStore();
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (id && typeof id === 'string') {
      fetchInvoiceById(id);
    }
    return () => clearSelectedInvoice();
  }, [id, fetchInvoiceById, clearSelectedInvoice]);

  const handleSend = async () => {
    if (!selectedInvoice) return;
    setSubmitting(true);
    try {
      await sendInvoice(selectedInvoice.id);
      toast.success('Invoice sent successfully');
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    if (!selectedInvoice) return;
    setSubmitting(true);
    try {
      await cancelInvoice(selectedInvoice.id);
      toast.success('Invoice cancelled');
      setIsCancelModalOpen(false);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayment = async (data: CreatePaymentInput) => {
    setSubmitting(true);
    try {
      await createPayment(data);
      toast.success('Payment recorded successfully');
      setIsPaymentModalOpen(false);
      // Refresh invoice to get updated balance
      if (id && typeof id === 'string') {
        fetchInvoiceById(id);
      }
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  if (isLoading || !selectedInvoice) {
    return (
      <Layout title="Invoice Details">
        <PageLoader />
      </Layout>
    );
  }

  const canSend = selectedInvoice.status === 'DRAFT';
  const canRecordPayment = ['SENT', 'PARTIAL', 'OVERDUE'].includes(selectedInvoice.status);
  const canCancel = selectedInvoice.status !== 'CANCELLED' && selectedInvoice.status !== 'PAID' && selectedInvoice.payments.length === 0;

  return (
    <Layout title={`Invoice ${selectedInvoice.number}`}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.push('/invoices')} icon={<ArrowLeft className="w-4 h-4" />}>
            Back to Invoices
          </Button>
          <div className="flex gap-2">
            {canSend && (
              <Button onClick={handleSend} loading={submitting} icon={<Send className="w-4 h-4" />}>
                Send Invoice
              </Button>
            )}
            {canRecordPayment && (
              <Button onClick={() => setIsPaymentModalOpen(true)} icon={<CreditCard className="w-4 h-4" />}>
                Record Payment
              </Button>
            )}
            {canCancel && (
              <Button variant="danger" onClick={() => setIsCancelModalOpen(true)} icon={<X className="w-4 h-4" />}>
                Cancel
              </Button>
            )}
          </div>
        </div>

        {/* Invoice Details */}
        <Card>
          <CardHeader
            title="Invoice Details"
            action={<InvoiceStatusBadge status={selectedInvoice.status} />}
          />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
            <div>
              <label className="text-sm text-foreground-muted">Invoice Number</label>
              <p className="text-foreground-primary font-medium">{selectedInvoice.number}</p>
            </div>
            <div>
              <label className="text-sm text-foreground-muted">Date</label>
              <p className="text-foreground-primary">{new Date(selectedInvoice.date).toLocaleDateString()}</p>
            </div>
            <div>
              <label className="text-sm text-foreground-muted">Due Date</label>
              <p className="text-foreground-primary">{new Date(selectedInvoice.dueDate).toLocaleDateString()}</p>
            </div>
            <div>
              <label className="text-sm text-foreground-muted">Customer</label>
              <p className="text-foreground-primary">{selectedInvoice.customerName}</p>
            </div>
          </div>

          {/* Line Items */}
          <h3 className="text-sm font-medium text-foreground-secondary mb-3">Line Items</h3>
          <div className="bg-background-tertiary rounded-lg overflow-hidden mb-6">
            <table className="w-full">
              <thead>
                <tr className="border-b border-background-primary">
                  <th className="px-4 py-2 text-left text-xs font-medium text-foreground-muted">Description</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-foreground-muted">Qty</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-foreground-muted">Unit Price</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-foreground-muted">Amount</th>
                </tr>
              </thead>
              <tbody>
                {selectedInvoice.items.map((item) => (
                  <tr key={item.id} className="border-b border-background-primary last:border-0">
                    <td className="px-4 py-3 text-sm text-foreground-primary">{item.description}</td>
                    <td className="px-4 py-3 text-sm text-foreground-primary text-right">{Number(item.quantity)}</td>
                    <td className="px-4 py-3 text-sm text-foreground-primary text-right">{formatCurrency(Number(item.unitPrice))}</td>
                    <td className="px-4 py-3 text-sm text-foreground-primary text-right">{formatCurrency(Number(item.amount))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-foreground-muted">Subtotal:</span>
                <span className="text-foreground-primary">{formatCurrency(Number(selectedInvoice.subtotal))}</span>
              </div>
              {Number(selectedInvoice.taxRate) > 0 && (
                <>
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground-muted">Tax ({Number(selectedInvoice.taxRate)}%):</span>
                    <span className="text-foreground-primary">{formatCurrency(Number(selectedInvoice.taxAmount))}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between text-sm pt-2 border-t border-background-tertiary">
                <span className="text-foreground-primary font-medium">Total:</span>
                <span className="text-foreground-primary font-semibold">{formatCurrency(Number(selectedInvoice.total))}</span>
              </div>
              <div className="flex justify-between text-lg pt-2 border-t border-background-tertiary">
                <span className="text-foreground-primary font-medium">Balance Due:</span>
                <span className="text-accent-primary font-bold">{formatCurrency(Number(selectedInvoice.balanceDue))}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Payment History */}
        {selectedInvoice.payments.length > 0 && (
          <Card>
            <CardHeader title="Payment History" />
            <div className="bg-background-tertiary rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-background-primary">
                    <th className="px-4 py-2 text-left text-xs font-medium text-foreground-muted">Payment #</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-foreground-muted">Date</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-foreground-muted">Method</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-foreground-muted">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedInvoice.payments.map((payment) => (
                    <tr key={payment.id} className="border-b border-background-primary last:border-0">
                      <td className="px-4 py-3 text-sm text-foreground-primary">{payment.number}</td>
                      <td className="px-4 py-3 text-sm text-foreground-secondary">{new Date(payment.date).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-sm text-foreground-secondary">{payment.method.replace('_', ' ')}</td>
                      <td className="px-4 py-3 text-sm text-accent-success text-right">{formatCurrency(Number(payment.amount))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Payment Modal */}
        <Modal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          title="Record Payment"
          size="md"
        >
          <PaymentForm
            invoice={selectedInvoice}
            onSubmit={handlePayment}
            onCancel={() => setIsPaymentModalOpen(false)}
            loading={submitting}
          />
        </Modal>

        {/* Cancel Confirmation Modal */}
        <Modal
          isOpen={isCancelModalOpen}
          onClose={() => setIsCancelModalOpen(false)}
          title="Cancel Invoice"
          size="sm"
          footer={
            <>
              <Button variant="secondary" onClick={() => setIsCancelModalOpen(false)}>
                Keep Invoice
              </Button>
              <Button variant="danger" onClick={handleCancel} loading={submitting}>
                Cancel Invoice
              </Button>
            </>
          }
        >
          <p className="text-foreground-secondary">
            Are you sure you want to cancel this invoice? This action cannot be undone.
          </p>
        </Modal>
      </div>
    </Layout>
  );
}
