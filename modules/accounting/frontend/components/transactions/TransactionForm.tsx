import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';
import { Input, Select, Button, DatePicker } from '../common';
import { Account, CreateTransactionInput, JournalEntryInput } from '../../types';

const journalEntrySchema = z.object({
  accountId: z.string().min(1, 'Account is required'),
  description: z.string().optional(),
  debit: z.coerce.number().min(0),
  credit: z.coerce.number().min(0),
});

const transactionSchema = z.object({
  date: z.date(),
  description: z.string().min(1, 'Description is required'),
  reference: z.string().optional(),
  entries: z.array(journalEntrySchema).min(2, 'At least 2 entries required'),
});

type TransactionFormData = z.infer<typeof transactionSchema>;

interface TransactionFormProps {
  accounts: Account[];
  onSubmit: (data: CreateTransactionInput, autoPost?: boolean) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export default function TransactionForm({
  accounts,
  onSubmit,
  onCancel,
  loading = false,
}: TransactionFormProps) {
  const [date, setDate] = useState<Date | null>(new Date());

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      date: new Date(),
      description: '',
      reference: '',
      entries: [
        { accountId: '', description: '', debit: 0, credit: 0 },
        { accountId: '', description: '', debit: 0, credit: 0 },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'entries',
  });

  const entries = watch('entries');

  const totalDebit = entries.reduce((sum, e) => sum + (Number(e.debit) || 0), 0);
  const totalCredit = entries.reduce((sum, e) => sum + (Number(e.credit) || 0), 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01;

  const accountOptions = accounts.map((a) => ({
    value: a.id,
    label: `${a.code} - ${a.name}`,
  }));

  useEffect(() => {
    if (date) {
      setValue('date', date);
    }
  }, [date, setValue]);

  const handleFormSubmit = async (data: TransactionFormData, autoPost: boolean = false) => {
    const submitData: CreateTransactionInput = {
      date: data.date.toISOString(),
      description: data.description,
      reference: data.reference || undefined,
      entries: data.entries.map((e) => ({
        accountId: e.accountId,
        description: e.description,
        debit: Number(e.debit) || 0,
        credit: Number(e.credit) || 0,
      })),
      autoPost,
    };
    await onSubmit(submitData, autoPost);
  };

  return (
    <form className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <DatePicker
          label="Date"
          selected={date}
          onChange={setDate}
        />
        <div className="col-span-2">
          <Input
            label="Description"
            {...register('description')}
            error={errors.description?.message}
            placeholder="Transaction description"
          />
        </div>
      </div>

      <Input
        label="Reference (Optional)"
        {...register('reference')}
        placeholder="External reference number"
      />

      {/* Journal Entries */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-foreground-secondary">Journal Entries</h3>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => append({ accountId: '', description: '', debit: 0, credit: 0 })}
          >
            Add Entry
          </Button>
        </div>

        <div className="bg-background-tertiary rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-background-primary">
                <th className="px-4 py-2 text-left text-xs font-medium text-foreground-muted">Account</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-foreground-muted">Description</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-foreground-muted w-32">Debit</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-foreground-muted w-32">Credit</th>
                <th className="px-4 py-2 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {fields.map((field, index) => (
                <tr key={field.id} className="border-b border-background-primary last:border-0">
                  <td className="px-4 py-2">
                    <select
                      {...register(`entries.${index}.accountId`)}
                      className="w-full px-2 py-1.5 bg-background-secondary border border-background-primary rounded text-sm text-foreground-primary"
                    >
                      <option value="">Select account</option>
                      {accountOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-2">
                    <input
                      {...register(`entries.${index}.description`)}
                      className="w-full px-2 py-1.5 bg-background-secondary border border-background-primary rounded text-sm text-foreground-primary"
                      placeholder="Description"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      step="0.01"
                      {...register(`entries.${index}.debit`)}
                      className="w-full px-2 py-1.5 bg-background-secondary border border-background-primary rounded text-sm text-foreground-primary text-right"
                      placeholder="0.00"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      step="0.01"
                      {...register(`entries.${index}.credit`)}
                      className="w-full px-2 py-1.5 bg-background-secondary border border-background-primary rounded text-sm text-foreground-primary text-right"
                      placeholder="0.00"
                    />
                  </td>
                  <td className="px-4 py-2">
                    {fields.length > 2 && (
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="p-1 text-foreground-muted hover:text-accent-danger"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {/* Totals Row */}
              <tr className="bg-background-secondary">
                <td colSpan={2} className="px-4 py-2 text-right text-sm font-medium text-foreground-secondary">
                  Totals:
                </td>
                <td className="px-4 py-2 text-right text-sm font-semibold text-foreground-primary">
                  {totalDebit.toFixed(2)}
                </td>
                <td className="px-4 py-2 text-right text-sm font-semibold text-foreground-primary">
                  {totalCredit.toFixed(2)}
                </td>
                <td></td>
              </tr>
            </tbody>
          </table>
        </div>

        {!isBalanced && (
          <p className="text-sm text-accent-danger">
            Transaction is unbalanced. Difference: {Math.abs(totalDebit - totalCredit).toFixed(2)}
          </p>
        )}
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="secondary"
          loading={loading}
          disabled={!isBalanced}
          onClick={handleSubmit((data) => handleFormSubmit(data, false))}
        >
          Save as Draft
        </Button>
        <Button
          type="button"
          loading={loading}
          disabled={!isBalanced}
          onClick={handleSubmit((data) => handleFormSubmit(data, true))}
        >
          Save & Post
        </Button>
      </div>
    </form>
  );
}
