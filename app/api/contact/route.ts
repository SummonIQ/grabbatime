import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { sendEmail } from '@/lib/email';
import { buildRateLimitKey, getClientIp, rateLimit, rateLimitHeaders } from '@/lib/rate-limit';

const contactSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  email: z.string().email('Invalid email address'),
  company: z.string().max(200).optional(),
  message: z.string().min(1, 'Message is required').max(5000),
});

export async function POST(req: NextRequest) {
  try {
    const limit = await rateLimit({
      key: buildRateLimitKey(['api', 'contact', getClientIp(req)]),
      limit: 5,
      windowMs: 60 * 60 * 1000, // 5 per hour
    });

    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429, headers: rateLimitHeaders(limit) }
      );
    }

    const body = await req.json();
    const parseResult = contactSchema.safeParse(body);

    if (!parseResult.success) {
      const fieldErrors: Record<string, string[]> = {};
      for (const issue of parseResult.error.issues) {
        const path = issue.path.join('.');
        if (!fieldErrors[path]) fieldErrors[path] = [];
        fieldErrors[path].push(issue.message);
      }
      return NextResponse.json({ error: 'Validation failed', fieldErrors }, { status: 400 });
    }

    const { name, email, company, message } = parseResult.data;

    const supportEmail = process.env.RESEND_FROM_EMAIL || 'support@grabbatime.com';

    await sendEmail({
      to: supportEmail,
      subject: `Contact form: ${name}${company ? ` (${company})` : ''}`,
      html: `
        <h2>New contact form submission</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        ${company ? `<p><strong>Company:</strong> ${company}</p>` : ''}
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing contact form:', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
