import 'server-only';

import type { NextRequest } from 'next/server';

import { auth } from '@/lib/auth';

type RequestWithHeaders = Pick<NextRequest, 'headers'>;

export async function getApiUser(req: RequestWithHeaders) {
  const session = await auth.api.getSession({ headers: req.headers });
  return session?.user ?? null;
}
