import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input, Select, Button, DatePicker } from '../common';
import { Invoice, CreatePaymentInput, PaymentMethod } from '../../types';

const paymentSchema = z.object({
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  method: z.enum(['CASH', 'CHECK', 'BANK_TRANSFER', 'CREDIT_CARD', 'OTHER']),
  reference: z.string().optional(),
  notes: z.string().optional(),
});

type PaymentFormData = z.infer<typeof paymentSchema>;

interface PaymentFormProps {
  invoice: Invoice;
  onSubmit: (data: CreatePaymentInput) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const paymentMethodOptions = [
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
  { value: 'CASH', label: 'Cash' },
  { value: 'CHECK', label: 'Check' },
  { value: 'CREDIT_CARD', label: 'Credit Card' },
  { value: 'OTHER', label: 'Other' },
];

export default function PaymentForm({
  invoice,
  onSubmit,
  onCancel,
  loading = false,
}: PaymentFormProps) {
  const [date, setDate] = useState<Date | null>(new Date());

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      amount: Number(invoice.balanceDue),
      method: 'BANK_TRANSFER',
      reference: '',
      notes: '',
    },
  });

  const amount = watch('amount');
  const maxAmount = Number(invoice.balanceDue);

  const handleFormSubmit = async (data: PaymentFormData) => {
    if (!date) return;

    if (data.amount > maxAmount) {
      return;
    }

    const submitData: CreatePaymentInput = {
      invoiceId: invoice.id,
      date: date.toISOString(),
      amount: data.amount,
      method: data.method as PaymentMethod,
      reference: data.reference || undefined,
      notes: data.notes || undefined,
    };
    await onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/* Invoice Info */}
      <div className="bg-background-tertiary rounded-lg p-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-foreground-muted">Invoice:</span>
            <span className="ml-2 text-foreground-primary font-medium">{invoice.number}</span>
          </div>
          <div>
            <span className="text-foreground-muted">Customer:</span>
            <span className="ml-2 text-foreground-primary">{invoice.customerName}</span>
          </div>
          <div>
            <span className="text-foreground-muted">Invoice Total:</span>
            <span className="ml-2 text-foreground-primary">${Number(invoice.total).toFixed(2)}</span>
          </div>
          <div>
            <span className="text-foreground-muted">Balance Due:</span>
            <span className="ml-2 text-foreground-primary font-semibold">${maxAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <DatePicker
        label="Payment Date"
        selected={date}
        onChange={setDate}
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Amount"
          type="number"
          step="0.01"
          {...register('amount')}
          error={errors.amount?.message || (amount > maxAmount ? `Cannot exceed balance due ($${maxAmount.toFixed(2)})` : undefined)}
        />
        <Select
          label="Payment Method"
          {...register('method')}
          options={paymentMethodOptions}
          error={errors.method?.message}
        />
      </div>

      <Input
        label="Reference (Optional)"
        {...register('reference')}
        placeholder="Check number, transfer ID, etc."
      />

      <div>
        <label className="block text-sm font-medium text-foreground-secondary mb-1.5">
          Notes (Optional)
        </label>
        <textarea
          {...register('notes')}
          rows={2}
          className="w-full px-3 py-2 bg-background-tertiary border border-background-tertiary rounded-lg text-sm text-foreground-primary placeholder-foreground-muted resize-none"
          placeholder="Payment notes"
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          loading={loading}
          disabled={amount > maxAmount || amount <= 0}
        >
          Record Payment
        </Button>
      </div>
    </form>
  );
}
