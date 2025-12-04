import type { NextApiRequest, NextApiResponse } from 'next';
import { getInvoices, createInvoice } from '@/backend/services/invoiceService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const { status, startDate, endDate, customerName, search } = req.query;

      const filters = {
        status: status as string | undefined,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        customerName: customerName as string | undefined,
        search: search as string | undefined,
      };

      const invoices = await getInvoices(filters as any);
      return res.status(200).json({ success: true, data: invoices });
    }

    if (req.method === 'POST') {
      const invoice = await createInvoice(req.body);
      return res.status(201).json({ success: true, data: invoice });
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
