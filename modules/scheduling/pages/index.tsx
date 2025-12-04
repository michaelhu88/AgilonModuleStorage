import React, { useEffect, useState } from 'react';
import { startOfWeek, endOfWeek, addHours, setHours, setMinutes } from 'date-fns';
import toast from 'react-hot-toast';
import { Layout } from '@/frontend/components/layout';
import { CalendarWeekView, CalendarDayView, CalendarHeader } from '@/frontend/components/calendar';
import { AppointmentForm } from '@/frontend/components/appointments';
import { Modal, LoadingOverlay } from '@/frontend/components/common';
import { useAppointmentStore } from '@/frontend/store';
import { Appointment, CalendarView, CreateAppointmentInput } from '@/frontend/types';

export default function CalendarPage() {
  const {
    appointments,
    isLoading,
    error,
    currentDate,
    calendarView,
    fetchAppointments,
    createAppointment,
    updateAppointment,
    setCurrentDate,
    setCalendarView,
    clearError,
  } = useAppointmentStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [defaultDateTime, setDefaultDateTime] = useState<Date | null>(null);

  // Fetch appointments when date or view changes
  useEffect(() => {
    const start = calendarView === 'week'
      ? startOfWeek(currentDate, { weekStartsOn: 0 })
      : currentDate;
    const end = calendarView === 'week'
      ? endOfWeek(currentDate, { weekStartsOn: 0 })
      : addHours(currentDate, 24);

    fetchAppointments({ startDate: start, endDate: end });
  }, [currentDate, calendarView, fetchAppointments]);

  // Handle errors
  useEffect(() => {
    if (error) {
      toast.error(error);
      clearError();
    }
  }, [error, clearError]);

  const handleNewAppointment = () => {
    setSelectedAppointment(null);
    setDefaultDateTime(null);
    setIsModalOpen(true);
  };

  const handleTimeSlotClick = (date: Date, hour: number) => {
    const dateTime = setMinutes(setHours(date, hour), 0);
    setDefaultDateTime(dateTime);
    setSelectedAppointment(null);
    setIsModalOpen(true);
  };

  const handleAppointmentClick = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setDefaultDateTime(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (data: CreateAppointmentInput) => {
    try {
      if (selectedAppointment) {
        await updateAppointment(selectedAppointment.id, data);
        toast.success('Appointment updated');
      } else {
        await createAppointment(data);
        toast.success('Appointment created');
      }
      setIsModalOpen(false);
      setSelectedAppointment(null);
      setDefaultDateTime(null);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedAppointment(null);
    setDefaultDateTime(null);
  };

  // Get initial values for the form
  const getFormInitialValues = () => {
    if (selectedAppointment) {
      return {
        customerId: selectedAppointment.customerId || undefined,
        staffId: selectedAppointment.staffId || undefined,
        startTime: selectedAppointment.startTime,
        endTime: selectedAppointment.endTime,
        title: selectedAppointment.title || undefined,
        notes: selectedAppointment.notes || undefined,
        status: selectedAppointment.status,
      };
    }
    if (defaultDateTime) {
      return {
        startTime: defaultDateTime.toISOString(),
        endTime: addHours(defaultDateTime, 1).toISOString(),
      };
    }
    return undefined;
  };

  return (
    <Layout>
      <CalendarHeader
        currentDate={currentDate}
        view={calendarView}
        onDateChange={setCurrentDate}
        onViewChange={setCalendarView}
        onNewAppointment={handleNewAppointment}
      />

      <div className="flex-1 h-[calc(100vh-12rem)]">
        {isLoading ? (
          <LoadingOverlay message="Loading appointments..." />
        ) : calendarView === 'week' ? (
          <CalendarWeekView
            currentDate={currentDate}
            appointments={appointments}
            onAppointmentClick={handleAppointmentClick}
            onTimeSlotClick={handleTimeSlotClick}
          />
        ) : (
          <CalendarDayView
            currentDate={currentDate}
            appointments={appointments}
            onAppointmentClick={handleAppointmentClick}
            onTimeSlotClick={handleTimeSlotClick}
          />
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={selectedAppointment ? 'Edit Appointment' : 'New Appointment'}
        size="md"
      >
        <AppointmentForm
          initialValues={getFormInitialValues()}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
          isLoading={isLoading}
        />
      </Modal>
    </Layout>
  );
}
