import React, { useMemo } from 'react';
import { format, isSameDay, isToday } from 'date-fns';
import { Appointment } from '../../types';

interface CalendarDayViewProps {
  currentDate: Date;
  appointments: Appointment[];
  onAppointmentClick: (appointment: Appointment) => void;
  onTimeSlotClick: (date: Date, hour: number) => void;
  startHour?: number;
  endHour?: number;
}

export default function CalendarDayView({
  currentDate,
  appointments,
  onAppointmentClick,
  onTimeSlotClick,
  startHour = 8,
  endHour = 18,
}: CalendarDayViewProps) {
  // Generate hours
  const hours = Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i);

  // Filter appointments for the current day
  const dayAppointments = useMemo(() => {
    return appointments.filter((apt) => {
      const aptDate = new Date(apt.startTime);
      return isSameDay(aptDate, currentDate);
    });
  }, [appointments, currentDate]);

  // Group appointments by staff for column layout
  const staffColumns = useMemo(() => {
    const staffMap = new Map<string, { name: string; color: string; appointments: Appointment[] }>();

    dayAppointments.forEach((apt) => {
      const staffId = apt.staffId || 'unassigned';
      const staffName = apt.staff?.name || 'Unassigned';
      const staffColor = apt.staff?.color || '#6B7280';

      if (!staffMap.has(staffId)) {
        staffMap.set(staffId, { name: staffName, color: staffColor, appointments: [] });
      }
      staffMap.get(staffId)!.appointments.push(apt);
    });

    return Array.from(staffMap.entries()).map(([id, data]) => ({
      id,
      ...data,
    }));
  }, [dayAppointments]);

  // Calculate position and height for an appointment
  const getAppointmentStyle = (apt: Appointment) => {
    const start = new Date(apt.startTime);
    const end = new Date(apt.endTime);
    const startMinutes = start.getHours() * 60 + start.getMinutes();
    const endMinutes = end.getHours() * 60 + end.getMinutes();
    const dayStartMinutes = startHour * 60;

    const top = ((startMinutes - dayStartMinutes) / 60) * 64;
    const height = ((endMinutes - startMinutes) / 60) * 64;

    return {
      top: `${Math.max(0, top)}px`,
      height: `${Math.max(32, height)}px`,
    };
  };

  const getStatusColor = (status: string) => {
    if (['CANCELLED', 'NO_SHOW'].includes(status)) {
      return 'bg-red-500/30 border-red-500/50';
    }
    if (status === 'COMPLETED') {
      return 'bg-green-500/30 border-green-500/50';
    }
    if (status === 'IN_PROGRESS') {
      return 'bg-yellow-500/30 border-yellow-500/50';
    }
    return '';
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-background-secondary rounded-xl border border-background-tertiary">
      {/* Header */}
      <div className="flex border-b border-background-tertiary">
        <div className="w-20 flex-shrink-0 border-r border-background-tertiary py-3 px-2">
          <span className="text-xs text-foreground-muted">Time</span>
        </div>

        {staffColumns.length === 0 ? (
          <div className="flex-1 py-3 px-4 text-center">
            <div className={`text-lg font-semibold ${isToday(currentDate) ? 'text-accent-primary' : 'text-foreground-primary'}`}>
              {format(currentDate, 'EEEE, MMMM d, yyyy')}
            </div>
          </div>
        ) : (
          staffColumns.map((staff) => (
            <div
              key={staff.id}
              className="flex-1 py-3 px-2 text-center border-r border-background-tertiary last:border-r-0"
            >
              <div className="flex items-center justify-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: staff.color }}
                />
                <span className="text-sm font-medium text-foreground-primary">{staff.name}</span>
              </div>
              <div className="text-xs text-foreground-muted mt-1">
                {staff.appointments.length} appointment{staff.appointments.length !== 1 ? 's' : ''}
              </div>
            </div>
          ))
        )}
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

          {/* Staff columns or single column */}
          {staffColumns.length === 0 ? (
            <div className="flex-1 relative">
              {hours.map((hour) => (
                <div
                  key={hour}
                  className="h-16 border-b border-background-tertiary hover:bg-background-tertiary/50 cursor-pointer"
                  onClick={() => onTimeSlotClick(currentDate, hour)}
                />
              ))}
            </div>
          ) : (
            staffColumns.map((staff) => (
              <div
                key={staff.id}
                className="flex-1 relative border-r border-background-tertiary last:border-r-0"
              >
                {/* Hour slots */}
                {hours.map((hour) => (
                  <div
                    key={hour}
                    className="h-16 border-b border-background-tertiary hover:bg-background-tertiary/50 cursor-pointer"
                    onClick={() => onTimeSlotClick(currentDate, hour)}
                  />
                ))}

                {/* Appointments overlay */}
                <div className="absolute inset-0 pointer-events-none">
                  {staff.appointments.map((apt) => {
                    const style = getAppointmentStyle(apt);
                    const statusClass = getStatusColor(apt.status);

                    return (
                      <div
                        key={apt.id}
                        className={`absolute left-1 right-1 rounded-md border px-2 py-1 overflow-hidden cursor-pointer pointer-events-auto hover:opacity-80 transition-opacity ${
                          statusClass || 'border-transparent'
                        }`}
                        style={{
                          ...style,
                          backgroundColor: statusClass ? undefined : `${staff.color}30`,
                          borderColor: statusClass ? undefined : `${staff.color}80`,
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onAppointmentClick(apt);
                        }}
                      >
                        <div className="text-xs font-medium text-foreground-primary truncate">
                          {format(new Date(apt.startTime), 'h:mm a')} - {format(new Date(apt.endTime), 'h:mm a')}
                        </div>
                        <div className="text-xs text-foreground-secondary truncate">
                          {apt.title || 'Appointment'}
                        </div>
                        {apt.customer && (
                          <div className="text-xs text-foreground-muted truncate">
                            {apt.customer.firstName} {apt.customer.lastName}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
