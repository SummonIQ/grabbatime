import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { getUserPlan } from '@/lib/stripe';
import { addDomainToVercel } from '@/lib/custom-domains';

export async function GET(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const domains = await db.customDomain.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ data: domains });
}

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { limits } = await getUserPlan(session.user.id);
  if (!limits.canUseCustomDomain) {
    return NextResponse.json({ error: 'Upgrade to Pro to use custom domains' }, { status: 403 });
  }

  const body = await req.json();
  const domain = (body.domain as string)?.trim().toLowerCase();

  if (!domain || !/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(domain)) {
    return NextResponse.json({ error: 'Invalid domain' }, { status: 400 });
  }

  const existing = await db.customDomain.findUnique({ where: { domain } });
  if (existing) {
    return NextResponse.json({ error: 'Domain already in use' }, { status: 409 });
  }

  const result = await addDomainToVercel(domain);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const record = await db.customDomain.create({
    data: {
      userId: session.user.id,
      domain,
      status: 'pending',
    },
  });

  return NextResponse.json({ data: record }, { status: 201 });
}
