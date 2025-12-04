import React from 'react';
import { format, addDays, addWeeks, subDays, subWeeks, startOfWeek, endOfWeek } from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { Button } from '../common';
import { CalendarView } from '../../types';

interface CalendarHeaderProps {
  currentDate: Date;
  view: CalendarView;
  onDateChange: (date: Date) => void;
  onViewChange: (view: CalendarView) => void;
  onNewAppointment: () => void;
}

export default function CalendarHeader({
  currentDate,
  view,
  onDateChange,
  onViewChange,
  onNewAppointment,
}: CalendarHeaderProps) {
  const handlePrevious = () => {
    if (view === 'day') {
      onDateChange(subDays(currentDate, 1));
    } else if (view === 'week') {
      onDateChange(subWeeks(currentDate, 1));
    }
  };

  const handleNext = () => {
    if (view === 'day') {
      onDateChange(addDays(currentDate, 1));
    } else if (view === 'week') {
      onDateChange(addWeeks(currentDate, 1));
    }
  };

  const handleToday = () => {
    onDateChange(new Date());
  };

  const getDateRangeLabel = () => {
    if (view === 'day') {
      return format(currentDate, 'EEEE, MMMM d, yyyy');
    }
    if (view === 'week') {
      const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
      const weekEnd = endOfWeek(currentDate, { weekStartsOn: 0 });

      if (weekStart.getMonth() === weekEnd.getMonth()) {
        return `${format(weekStart, 'MMMM d')} - ${format(weekEnd, 'd, yyyy')}`;
      }
      return `${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`;
    }
    return format(currentDate, 'MMMM yyyy');
  };

  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-4">
        {/* Navigation */}
        <div className="flex items-center gap-1">
          <button
            onClick={handlePrevious}
            className="p-2 rounded-lg text-foreground-muted hover:bg-background-tertiary hover:text-foreground-primary transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={handleNext}
            className="p-2 rounded-lg text-foreground-muted hover:bg-background-tertiary hover:text-foreground-primary transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Date display */}
        <h2 className="text-xl font-semibold text-foreground-primary">
          {getDateRangeLabel()}
        </h2>

        {/* Today button */}
        <Button variant="ghost" size="sm" onClick={handleToday}>
          Today
        </Button>
      </div>

      <div className="flex items-center gap-4">
        {/* View toggle */}
        <div className="flex items-center bg-background-tertiary rounded-lg p-1">
          <button
            onClick={() => onViewChange('day')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              view === 'day'
                ? 'bg-background-secondary text-foreground-primary'
                : 'text-foreground-muted hover:text-foreground-primary'
            }`}
          >
            Day
          </button>
          <button
            onClick={() => onViewChange('week')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              view === 'week'
                ? 'bg-background-secondary text-foreground-primary'
                : 'text-foreground-muted hover:text-foreground-primary'
            }`}
          >
            Week
          </button>
        </div>

        {/* New appointment button */}
        <Button onClick={onNewAppointment} icon={<Calendar className="w-4 h-4" />}>
          New Appointment
        </Button>
      </div>
    </div>
  );
}
