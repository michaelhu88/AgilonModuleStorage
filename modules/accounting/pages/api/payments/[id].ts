import type { NextApiRequest, NextApiResponse } from 'next';
import { getPaymentById } from '@/backend/services/paymentService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'Payment ID is required' } });
  }

  try {
    if (req.method === 'GET') {
      const payment = await getPaymentById(id);
      return res.status(200).json({ success: true, data: payment });
    }

    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
