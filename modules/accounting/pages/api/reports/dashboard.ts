import type { NextApiRequest, NextApiResponse } from 'next';
import { getDashboardSummary } from '@/backend/services/reportService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const summary = await getDashboardSummary();
      return res.status(200).json({ success: true, data: summary });
    }

    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
