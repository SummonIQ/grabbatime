import { NextRequest, NextResponse } from 'next/server';
import { put, del } from '@vercel/blob';
import { getApiUser } from '@/lib/api-auth';
import { db } from '@/lib/db';
import { getUserPlan } from '@/lib/stripe';

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
  'image/gif',
]);

// POST /api/page-customization/logo — upload a new logo
export async function POST(req: NextRequest) {
  try {
    const user = await getApiUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { limits } = await getUserPlan(user.id);
    if (!limits.canCustomizePage) {
      return NextResponse.json(
        { error: 'Page customization requires a paid plan' },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Use PNG, JPEG, WebP, SVG, or GIF.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'File too large. Max 2 MB.' },
        { status: 400 }
      );
    }

    // Delete previous logo (if hosted on our Vercel Blob store) before uploading new one
    const existing = await db.pageCustomization.findUnique({
      where: { userId: user.id },
      select: { logoUrl: true },
    });
    if (existing?.logoUrl && existing.logoUrl.includes('.public.blob.vercel-storage.com')) {
      try {
        await del(existing.logoUrl);
      } catch (err) {
        console.error('Failed to delete previous logo blob:', err);
      }
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
    const pathname = `logos/${user.id}/${Date.now()}.${ext}`;

    const blob = await put(pathname, file, {
      access: 'public',
      addRandomSuffix: true,
      contentType: file.type,
    });

    const customization = await db.pageCustomization.upsert({
      where: { userId: user.id },
      create: { userId: user.id, logoUrl: blob.url },
      update: { logoUrl: blob.url },
    });

    return NextResponse.json({ logoUrl: customization.logoUrl });
  } catch (error) {
    console.error('Error uploading logo:', error);
    return NextResponse.json({ error: 'Failed to upload logo' }, { status: 500 });
  }
}

// DELETE /api/page-customization/logo — remove the current logo
export async function DELETE(req: NextRequest) {
  try {
    const user = await getApiUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { limits } = await getUserPlan(user.id);
    if (!limits.canCustomizePage) {
      return NextResponse.json(
        { error: 'Page customization requires a paid plan' },
        { status: 403 }
      );
    }

    const existing = await db.pageCustomization.findUnique({
      where: { userId: user.id },
      select: { logoUrl: true },
    });

    if (existing?.logoUrl && existing.logoUrl.includes('.public.blob.vercel-storage.com')) {
      try {
        await del(existing.logoUrl);
      } catch (err) {
        console.error('Failed to delete logo blob:', err);
      }
    }

    await db.pageCustomization.upsert({
      where: { userId: user.id },
      create: { userId: user.id, logoUrl: null },
      update: { logoUrl: null },
    });

    return NextResponse.json({ logoUrl: null });
  } catch (error) {
    console.error('Error deleting logo:', error);
    return NextResponse.json({ error: 'Failed to delete logo' }, { status: 500 });
  }
}
