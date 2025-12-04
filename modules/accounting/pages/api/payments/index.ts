import type { NextApiRequest, NextApiResponse } from 'next';
import { getPayments, createPayment } from '@/backend/services/paymentService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const { invoiceId, startDate, endDate, method } = req.query;

      const filters = {
        invoiceId: invoiceId as string | undefined,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        method: method as string | undefined,
      };

      const payments = await getPayments(filters as any);
      return res.status(200).json({ success: true, data: payments });
    }

    if (req.method === 'POST') {
      const payment = await createPayment(req.body);
      return res.status(201).json({ success: true, data: payment });
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
