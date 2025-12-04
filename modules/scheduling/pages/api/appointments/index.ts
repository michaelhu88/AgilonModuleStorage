import type { NextApiRequest, NextApiResponse } from 'next';
import { getAppointments, createAppointment } from '@/backend/services/appointmentService';
import { formatErrorResponse } from '@/backend/lib/errors';
import { AppointmentStatus } from '@prisma/client';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const { startDate, endDate, staffId, customerId, status, search } = req.query;

      const filters = {
        startDate: startDate as string | undefined,
        endDate: endDate as string | undefined,
        staffId: staffId as string | undefined,
        customerId: customerId as string | undefined,
        status: status as AppointmentStatus | undefined,
        search: search as string | undefined,
      };

      const appointments = await getAppointments(filters);
      return res.status(200).json({ success: true, data: appointments });
    }

    if (req.method === 'POST') {
      const appointment = await createAppointment(req.body);
      return res.status(201).json({ success: true, data: appointment });
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
