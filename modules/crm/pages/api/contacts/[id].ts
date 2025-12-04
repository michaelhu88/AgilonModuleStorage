import type { NextApiRequest, NextApiResponse } from 'next';
import { getContactById, updateContact, deleteContact } from '@/backend/services/contactService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'ID is required' } });
  }

  try {
    if (req.method === 'GET') {
      const contact = await getContactById(id);
      return res.status(200).json({ success: true, data: contact });
    }

    if (req.method === 'PUT') {
      const contact = await updateContact(id, req.body);
      return res.status(200).json({ success: true, data: contact });
    }

    if (req.method === 'DELETE') {
      await deleteContact(id);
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
