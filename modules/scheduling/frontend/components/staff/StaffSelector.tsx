import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { StaffSummary } from '../../types';
import { getActiveStaff } from '../../api/staff';

interface StaffSelectorProps {
  value?: string;
  onChange: (staffId: string | null) => void;
  label?: string;
  error?: string;
  placeholder?: string;
  showAllOption?: boolean;
}

export default function StaffSelector({
  value,
  onChange,
  label,
  error,
  placeholder = 'Select staff member',
  showAllOption = false,
}: StaffSelectorProps) {
  const [staff, setStaff] = useState<StaffSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStaff = async () => {
      try {
        const data = await getActiveStaff();
        setStaff(data);
      } catch (error) {
        console.error('Failed to load staff:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadStaff();
  }, []);

  const selectedStaff = staff.find((s) => s.id === value);

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-foreground-secondary mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          value={value || ''}
          onChange={(e) => onChange(e.target.value || null)}
          disabled={isLoading}
          className={`
            w-full px-3 py-2 pr-10 rounded-lg appearance-none
            bg-background-tertiary border border-background-tertiary
            text-foreground-primary
            focus:outline-none focus:ring-2 focus:ring-accent-primary focus:border-transparent
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error ? 'border-accent-danger focus:ring-accent-danger' : ''}
          `}
        >
          <option value="">{placeholder}</option>
          {showAllOption && <option value="all">All Staff</option>}
          {staff.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name} {member.role ? `(${member.role})` : ''}
            </option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none">
          {selectedStaff?.color && (
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: selectedStaff.color }}
            />
          )}
          <ChevronDown className="w-4 h-4 text-foreground-muted" />
        </div>
      </div>
      {error && <p className="mt-1.5 text-sm text-accent-danger">{error}</p>}
    </div>
  );
}
