import React, { useState } from 'react';
import { Button, DatePicker } from '../common';
import { Filter } from 'lucide-react';

interface ReportFiltersProps {
  startDate: Date | null;
  endDate: Date | null;
  onStartDateChange: (date: Date | null) => void;
  onEndDateChange: (date: Date | null) => void;
  onApply: () => void;
  loading?: boolean;
  showPresets?: boolean;
}

export default function ReportFilters({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onApply,
  loading = false,
  showPresets = true,
}: ReportFiltersProps) {
  const setPreset = (preset: string) => {
    const today = new Date();
    let start: Date;
    let end: Date = today;

    switch (preset) {
      case 'thisMonth':
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        break;
      case 'lastMonth':
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        end = new Date(today.getFullYear(), today.getMonth(), 0);
        break;
      case 'thisQuarter':
        const quarter = Math.floor(today.getMonth() / 3);
        start = new Date(today.getFullYear(), quarter * 3, 1);
        break;
      case 'thisYear':
        start = new Date(today.getFullYear(), 0, 1);
        break;
      case 'lastYear':
        start = new Date(today.getFullYear() - 1, 0, 1);
        end = new Date(today.getFullYear() - 1, 11, 31);
        break;
      default:
        return;
    }

    onStartDateChange(start);
    onEndDateChange(end);
  };

  return (
    <div className="bg-background-secondary rounded-lg border border-background-tertiary p-4">
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <DatePicker
            label="Start Date"
            selected={startDate}
            onChange={onStartDateChange}
            maxDate={endDate || undefined}
          />
          <DatePicker
            label="End Date"
            selected={endDate}
            onChange={onEndDateChange}
            minDate={startDate || undefined}
          />
        </div>

        {showPresets && (
          <div className="flex items-end gap-2">
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setPreset('thisMonth')}
                className="px-2 py-1.5 text-xs text-foreground-muted hover:text-foreground-primary hover:bg-background-tertiary rounded transition-colors"
              >
                This Month
              </button>
              <button
                type="button"
                onClick={() => setPreset('lastMonth')}
                className="px-2 py-1.5 text-xs text-foreground-muted hover:text-foreground-primary hover:bg-background-tertiary rounded transition-colors"
              >
                Last Month
              </button>
              <button
                type="button"
                onClick={() => setPreset('thisQuarter')}
                className="px-2 py-1.5 text-xs text-foreground-muted hover:text-foreground-primary hover:bg-background-tertiary rounded transition-colors"
              >
                This Quarter
              </button>
              <button
                type="button"
                onClick={() => setPreset('thisYear')}
                className="px-2 py-1.5 text-xs text-foreground-muted hover:text-foreground-primary hover:bg-background-tertiary rounded transition-colors"
              >
                This Year
              </button>
            </div>
          </div>
        )}

        <Button
          onClick={onApply}
          loading={loading}
          icon={<Filter className="w-4 h-4" />}
        >
          Apply
        </Button>
      </div>
    </div>
  );
}

interface SingleDateFilterProps {
  label?: string;
  date: Date | null;
  onChange: (date: Date | null) => void;
  onApply: () => void;
  loading?: boolean;
}

export function SingleDateFilter({
  label = 'As of Date',
  date,
  onChange,
  onApply,
  loading = false,
}: SingleDateFilterProps) {
  return (
    <div className="bg-background-secondary rounded-lg border border-background-tertiary p-4">
      <div className="flex items-end gap-4">
        <DatePicker
          label={label}
          selected={date}
          onChange={onChange}
        />
        <Button
          onClick={onApply}
          loading={loading}
          icon={<Filter className="w-4 h-4" />}
        >
          Apply
        </Button>
      </div>
    </div>
  );
}
