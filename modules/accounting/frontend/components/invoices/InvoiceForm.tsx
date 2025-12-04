import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';
import { Input, Button, DatePicker, Card } from '../common';
import { CreateInvoiceInput, InvoiceItemInput } from '../../types';

const invoiceItemSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  quantity: z.coerce.number().min(0.01, 'Quantity must be greater than 0'),
  unitPrice: z.coerce.number().min(0, 'Unit price cannot be negative'),
});

const invoiceSchema = z.object({
  customerName: z.string().min(1, 'Customer name is required'),
  customerEmail: z.string().email().optional().or(z.literal('')),
  customerAddress: z.string().optional(),
  notes: z.string().optional(),
  taxRate: z.coerce.number().min(0).max(100).optional(),
  items: z.array(invoiceItemSchema).min(1, 'At least one item is required'),
});

type InvoiceFormData = z.infer<typeof invoiceSchema>;

interface InvoiceFormProps {
  onSubmit: (data: CreateInvoiceInput) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export default function InvoiceForm({
  onSubmit,
  onCancel,
  loading = false,
}: InvoiceFormProps) {
  const [date, setDate] = useState<Date | null>(new Date());
  const [dueDate, setDueDate] = useState<Date | null>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d;
  });

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      customerName: '',
      customerEmail: '',
      customerAddress: '',
      notes: '',
      taxRate: 0,
      items: [{ description: '', quantity: 1, unitPrice: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const items = watch('items');
  const taxRate = watch('taxRate') || 0;

  const subtotal = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    0
  );
  const taxAmount = subtotal * (taxRate / 100);
  const total = subtotal + taxAmount;

  const handleFormSubmit = async (data: InvoiceFormData) => {
    if (!date || !dueDate) return;

    const submitData: CreateInvoiceInput = {
      date: date.toISOString(),
      dueDate: dueDate.toISOString(),
      customerName: data.customerName,
      customerEmail: data.customerEmail || undefined,
      customerAddress: data.customerAddress || undefined,
      notes: data.notes || undefined,
      taxRate: data.taxRate || 0,
      items: data.items.map((item) => ({
        description: item.description,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
      })),
    };
    await onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Customer Info */}
      <Card>
        <h3 className="text-sm font-medium text-foreground-secondary mb-4">Customer Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Customer Name"
            {...register('customerName')}
            error={errors.customerName?.message}
            placeholder="Customer or company name"
          />
          <Input
            label="Email"
            type="email"
            {...register('customerEmail')}
            error={errors.customerEmail?.message}
            placeholder="customer@email.com"
          />
        </div>
        <div className="mt-4">
          <Input
            label="Address"
            {...register('customerAddress')}
            placeholder="Customer address"
          />
        </div>
      </Card>

      {/* Dates */}
      <Card>
        <div className="grid grid-cols-2 gap-4">
          <DatePicker
            label="Invoice Date"
            selected={date}
            onChange={setDate}
          />
          <DatePicker
            label="Due Date"
            selected={dueDate}
            onChange={setDueDate}
            minDate={date || undefined}
          />
        </div>
      </Card>

      {/* Line Items */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-foreground-secondary">Line Items</h3>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => append({ description: '', quantity: 1, unitPrice: 0 })}
          >
            Add Item
          </Button>
        </div>

        <div className="space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-3">
              <div className="flex-1">
                <input
                  {...register(`items.${index}.description`)}
                  className="w-full px-3 py-2 bg-background-tertiary border border-background-tertiary rounded-lg text-sm text-foreground-primary"
                  placeholder="Description"
                />
                {errors.items?.[index]?.description && (
                  <p className="text-xs text-accent-danger mt-1">{errors.items[index]?.description?.message}</p>
                )}
              </div>
              <div className="w-24">
                <input
                  type="number"
                  step="0.01"
                  {...register(`items.${index}.quantity`)}
                  className="w-full px-3 py-2 bg-background-tertiary border border-background-tertiary rounded-lg text-sm text-foreground-primary text-right"
                  placeholder="Qty"
                />
              </div>
              <div className="w-32">
                <input
                  type="number"
                  step="0.01"
                  {...register(`items.${index}.unitPrice`)}
                  className="w-full px-3 py-2 bg-background-tertiary border border-background-tertiary rounded-lg text-sm text-foreground-primary text-right"
                  placeholder="Unit Price"
                />
              </div>
              <div className="w-32 py-2 text-right text-sm text-foreground-primary">
                {((Number(items[index]?.quantity) || 0) * (Number(items[index]?.unitPrice) || 0)).toFixed(2)}
              </div>
              {fields.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="p-2 text-foreground-muted hover:text-accent-danger"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="mt-6 pt-4 border-t border-background-tertiary">
          <div className="flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-foreground-muted">Subtotal:</span>
                <span className="text-foreground-primary">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-foreground-muted">Tax Rate:</span>
                <input
                  type="number"
                  step="0.01"
                  {...register('taxRate')}
                  className="w-20 px-2 py-1 bg-background-tertiary border border-background-tertiary rounded text-sm text-foreground-primary text-right"
                  placeholder="0"
                />
                <span className="text-foreground-muted">%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-foreground-muted">Tax Amount:</span>
                <span className="text-foreground-primary">${taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-semibold pt-2 border-t border-background-tertiary">
                <span className="text-foreground-primary">Total:</span>
                <span className="text-foreground-primary">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Notes */}
      <Card>
        <label className="block text-sm font-medium text-foreground-secondary mb-1.5">
          Notes (Optional)
        </label>
        <textarea
          {...register('notes')}
          rows={3}
          className="w-full px-3 py-2 bg-background-tertiary border border-background-tertiary rounded-lg text-sm text-foreground-primary placeholder-foreground-muted resize-none"
          placeholder="Additional notes for the invoice"
        />
      </Card>

      <div className="flex justify-end space-x-3">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          Create Invoice
        </Button>
      </div>
    </form>
  );
}
