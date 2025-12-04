import React, { useMemo } from 'react';
import { format, startOfWeek, addDays, isSameDay, isToday } from 'date-fns';
import { Appointment } from '../../types';

interface CalendarWeekViewProps {
  currentDate: Date;
  appointments: Appointment[];
  onAppointmentClick: (appointment: Appointment) => void;
  onTimeSlotClick: (date: Date, hour: number) => void;
  startHour?: number;
  endHour?: number;
}

export default function CalendarWeekView({
  currentDate,
  appointments,
  onAppointmentClick,
  onTimeSlotClick,
  startHour = 8,
  endHour = 18,
}: CalendarWeekViewProps) {
  // Generate days of the week
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Generate hours
  const hours = Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i);

  // Group appointments by day
  const appointmentsByDay = useMemo(() => {
    const grouped: Record<string, Appointment[]> = {};
    days.forEach((day) => {
      const dayKey = format(day, 'yyyy-MM-dd');
      grouped[dayKey] = appointments.filter((apt) => {
        const aptDate = new Date(apt.startTime);
        return isSameDay(aptDate, day);
      });
    });
    return grouped;
  }, [days, appointments]);

  // Calculate position and height for an appointment
  const getAppointmentStyle = (apt: Appointment) => {
    const start = new Date(apt.startTime);
    const end = new Date(apt.endTime);
    const startMinutes = start.getHours() * 60 + start.getMinutes();
    const endMinutes = end.getHours() * 60 + end.getMinutes();
    const dayStartMinutes = startHour * 60;

    const top = ((startMinutes - dayStartMinutes) / 60) * 64; // 64px per hour
    const height = ((endMinutes - startMinutes) / 60) * 64;

    return {
      top: `${Math.max(0, top)}px`,
      height: `${Math.max(32, height)}px`,
    };
  };

  const getStatusColor = (status: string, staffColor: string | null) => {
    if (['CANCELLED', 'NO_SHOW'].includes(status)) {
      return 'bg-red-500/30 border-red-500/50';
    }
    if (status === 'COMPLETED') {
      return 'bg-green-500/30 border-green-500/50';
    }
    if (status === 'IN_PROGRESS') {
      return 'bg-yellow-500/30 border-yellow-500/50';
    }
    // Use staff color for scheduled/confirmed
    return '';
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-background-secondary rounded-xl border border-background-tertiary">
      {/* Header with day names */}
      <div className="flex border-b border-background-tertiary">
        {/* Time column header */}
        <div className="w-20 flex-shrink-0 border-r border-background-tertiary" />

        {/* Day columns */}
        {days.map((day) => (
          <div
            key={day.toISOString()}
            className={`flex-1 py-3 px-2 text-center border-r border-background-tertiary last:border-r-0 ${
              isToday(day) ? 'bg-accent-primary/10' : ''
            }`}
          >
            <div className="text-xs text-foreground-muted uppercase">
              {format(day, 'EEE')}
            </div>
            <div
              className={`text-lg font-semibold ${
                isToday(day) ? 'text-accent-primary' : 'text-foreground-primary'
              }`}
            >
              {format(day, 'd')}
            </div>
          </div>
        ))}
      </div>

      {/* Scrollable time grid */}
      <div className="flex-1 overflow-auto">
        <div className="flex">
          {/* Time column */}
          <div className="w-20 flex-shrink-0 border-r border-background-tertiary">
            {hours.map((hour) => (
              <div
                key={hour}
                className="h-16 border-b border-background-tertiary px-2 text-right"
              >
                <span className="text-xs text-foreground-muted">
                  {format(new Date().setHours(hour, 0), 'h a')}
                </span>
              </div>
            ))}
          </div>

          {/* Day columns with appointments */}
          {days.map((day) => {
            const dayKey = format(day, 'yyyy-MM-dd');
            const dayAppointments = appointmentsByDay[dayKey] || [];

            return (
              <div
                key={day.toISOString()}
                className={`flex-1 relative border-r border-background-tertiary last:border-r-0 ${
                  isToday(day) ? 'bg-accent-primary/5' : ''
                }`}
              >
                {/* Hour slots (clickable) */}
                {hours.map((hour) => (
                  <div
                    key={hour}
                    className="h-16 border-b border-background-tertiary hover:bg-background-tertiary/50 cursor-pointer"
                    onClick={() => onTimeSlotClick(day, hour)}
                  />
                ))}

                {/* Appointments overlay */}
                <div className="absolute inset-0 pointer-events-none">
                  {dayAppointments.map((apt) => {
                    const style = getAppointmentStyle(apt);
                    const statusClass = getStatusColor(apt.status, apt.staff?.color || null);
                    const bgColor = statusClass || (apt.staff?.color ? '' : 'bg-accent-primary/30');

                    return (
                      <div
                        key={apt.id}
                        className={`absolute left-1 right-1 rounded-md border px-2 py-1 overflow-hidden cursor-pointer pointer-events-auto hover:opacity-80 transition-opacity ${
                          statusClass || 'border-accent-primary/50'
                        } ${bgColor}`}
                        style={{
                          ...style,
                          backgroundColor: !statusClass && apt.staff?.color ? `${apt.staff.color}30` : undefined,
                          borderColor: !statusClass && apt.staff?.color ? `${apt.staff.color}80` : undefined,
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onAppointmentClick(apt);
                        }}
                      >
                        <div className="text-xs font-medium text-foreground-primary truncate">
                          {format(new Date(apt.startTime), 'h:mm a')}
                        </div>
                        <div className="text-xs text-foreground-secondary truncate">
                          {apt.title || (apt.customer ? `${apt.customer.firstName} ${apt.customer.lastName}` : 'Appointment')}
                        </div>
                        {apt.staff && (
                          <div className="text-xs text-foreground-muted truncate">
                            {apt.staff.name}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
