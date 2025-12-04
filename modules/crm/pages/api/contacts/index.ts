import type { NextApiRequest, NextApiResponse } from 'next';
import { getContacts, createContact } from '@/backend/services/contactService';
import { formatErrorResponse } from '@/backend/lib/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const { companyId, search, tags } = req.query;

      const filters = {
        companyId: companyId as string | undefined,
        search: search as string | undefined,
        tags: tags ? (Array.isArray(tags) ? tags : [tags]) : undefined,
      };

      const contacts = await getContacts(filters);
      return res.status(200).json({ success: true, data: contacts });
    }

    if (req.method === 'POST') {
      const contact = await createContact(req.body);
      return res.status(201).json({ success: true, data: contact });
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ success: false, error: { code: 'METHOD_NOT_ALLOWED', message: `Method ${req.method} Not Allowed` } });
  } catch (error) {
    const errorResponse = formatErrorResponse(error);
    const statusCode = (error as any).statusCode || 500;
    return res.status(statusCode).json(errorResponse);
  }
}
