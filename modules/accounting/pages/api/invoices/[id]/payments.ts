import type { NextApiRequest, NextApiResponse } from 'next';
import { createPayment, getPaymentsByInvoice } from '@/backend/services/paymentService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'Invoice ID is required' } });
  }

  try {
    if (req.method === 'GET') {
      const payments = await getPaymentsByInvoice(id);
      return res.status(200).json({ success: true, data: payments });
    }

    if (req.method === 'POST') {
      const payment = await createPayment({
        ...req.body,
        invoiceId: id,
      });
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
