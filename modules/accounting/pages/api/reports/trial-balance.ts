import type { NextApiRequest, NextApiResponse } from 'next';
import { getTrialBalance } from '@/backend/services/reportService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const { asOfDate } = req.query;

      const date = asOfDate ? new Date(asOfDate as string) : new Date();
      const report = await getTrialBalance(date);

      return res.status(200).json({ success: true, data: report });
    }

    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
