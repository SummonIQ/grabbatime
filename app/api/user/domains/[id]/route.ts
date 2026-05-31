import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { getDomainConfig, removeDomainFromVercel } from '@/lib/custom-domains';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const domain = await db.customDomain.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!domain) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const config = await getDomainConfig(domain.domain);

  if (config.ok && config.configured && domain.status !== 'active') {
    await db.customDomain.update({
      where: { id },
      data: { status: 'active', verifiedAt: new Date() },
    });
    domain.status = 'active';
  }

  return NextResponse.json({ data: { ...domain, dns: config } });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const domain = await db.customDomain.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!domain) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  await removeDomainFromVercel(domain.domain);
  await db.customDomain.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
