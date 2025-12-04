import type { NextApiRequest, NextApiResponse } from 'next';
import { getTransactions, createTransaction } from '@/backend/services/transactionService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const { status, startDate, endDate, search, accountId } = req.query;

      const filters = {
        status: status as string | undefined,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        search: search as string | undefined,
        accountId: accountId as string | undefined,
      };

      const transactions = await getTransactions(filters as any);
      return res.status(200).json({ success: true, data: transactions });
    }

    if (req.method === 'POST') {
      const transaction = await createTransaction(req.body);
      return res.status(201).json({ success: true, data: transaction });
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
