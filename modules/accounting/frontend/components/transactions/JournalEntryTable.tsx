import React from 'react';
import { JournalEntry } from '../../types';

interface JournalEntryTableProps {
  entries: JournalEntry[];
  showTotals?: boolean;
}

export default function JournalEntryTable({ entries, showTotals = true }: JournalEntryTableProps) {
  const totalDebit = entries.reduce((sum, e) => sum + Number(e.debit), 0);
  const totalCredit = entries.reduce((sum, e) => sum + Number(e.credit), 0);

  return (
    <div className="bg-background-tertiary rounded-lg overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-background-primary">
            <th className="px-4 py-2 text-left text-xs font-medium text-foreground-muted">Account</th>
            <th className="px-4 py-2 text-left text-xs font-medium text-foreground-muted">Description</th>
            <th className="px-4 py-2 text-right text-xs font-medium text-foreground-muted w-32">Debit</th>
            <th className="px-4 py-2 text-right text-xs font-medium text-foreground-muted w-32">Credit</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id} className="border-b border-background-primary last:border-0">
              <td className="px-4 py-3 text-sm text-foreground-primary">
                <span className="text-foreground-muted mr-2">{entry.account.code}</span>
                {entry.account.name}
              </td>
              <td className="px-4 py-3 text-sm text-foreground-secondary">
                {entry.description || '-'}
              </td>
              <td className="px-4 py-3 text-sm text-foreground-primary text-right">
                {Number(entry.debit) > 0 ? Number(entry.debit).toFixed(2) : '-'}
              </td>
              <td className="px-4 py-3 text-sm text-foreground-primary text-right">
                {Number(entry.credit) > 0 ? Number(entry.credit).toFixed(2) : '-'}
              </td>
            </tr>
          ))}
          {showTotals && (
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
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
