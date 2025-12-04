import type { NextApiRequest, NextApiResponse } from 'next';
import { getAccountLedger } from '@/backend/services/reportService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const { accountId, startDate, endDate } = req.query;

      if (!accountId) {
        return res.status(400).json({
          success: false,
          error: { code: 'BAD_REQUEST', message: 'accountId is required' },
        });
      }

      const report = await getAccountLedger(
        accountId as string,
        startDate ? new Date(startDate as string) : undefined,
        endDate ? new Date(endDate as string) : undefined
      );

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
