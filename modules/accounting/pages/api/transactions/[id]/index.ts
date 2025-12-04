import type { NextApiRequest, NextApiResponse } from 'next';
import { getTransactionById, updateTransaction, deleteTransaction } from '@/backend/services/transactionService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'Transaction ID is required' } });
  }

  try {
    if (req.method === 'GET') {
      const transaction = await getTransactionById(id);
      return res.status(200).json({ success: true, data: transaction });
    }

    if (req.method === 'PUT') {
      const transaction = await updateTransaction(id, req.body);
      return res.status(200).json({ success: true, data: transaction });
    }

    if (req.method === 'DELETE') {
      await deleteTransaction(id);
      return res.status(200).json({ success: true, data: { deleted: true } });
    }

    res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
