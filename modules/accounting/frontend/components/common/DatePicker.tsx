import React, { forwardRef } from 'react';
import ReactDatePicker from 'react-datepicker';
import { Calendar } from 'lucide-react';
import 'react-datepicker/dist/react-datepicker.css';

interface DatePickerProps {
  label?: string;
  error?: string;
  selected: Date | null;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  minDate?: Date;
  maxDate?: Date;
  disabled?: boolean;
}

const DatePicker = forwardRef<HTMLDivElement, DatePickerProps>(
  ({ label, error, selected, onChange, placeholder = 'Select date', minDate, maxDate, disabled }, ref) => {
    return (
      <div ref={ref} className="w-full">
        {label && (
          <label className="block text-sm font-medium text-foreground-secondary mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          <ReactDatePicker
            selected={selected}
            onChange={onChange}
            placeholderText={placeholder}
            minDate={minDate}
            maxDate={maxDate}
            disabled={disabled}
            dateFormat="yyyy-MM-dd"
            className={`
              w-full px-3 py-2 pl-10 rounded-lg
              bg-background-tertiary border border-background-tertiary
              text-foreground-primary placeholder-foreground-muted
              focus:outline-none focus:ring-2 focus:ring-accent-primary focus:border-transparent
              disabled:opacity-50 disabled:cursor-not-allowed
              ${error ? 'border-accent-danger focus:ring-accent-danger' : ''}
            `}
            wrapperClassName="w-full"
            popperClassName="z-50"
          />
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted pointer-events-none" />
        </div>
        {error && (
          <p className="mt-1.5 text-sm text-accent-danger">{error}</p>
        )}
      </div>
    );
  }
);

DatePicker.displayName = 'DatePicker';

export default DatePicker;
