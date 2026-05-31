import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { getUserPlan } from '@/lib/stripe';
import { isSmsConfigured } from '@/lib/sms';

// GET /api/user/workflows - list workflows for current user
export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workflows = await db.workflow.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        actions: {
          orderBy: { order: 'asc' },
        },
      },
    });

    return NextResponse.json({ data: workflows, smsConfigured: isSmsConfigured() });
  } catch (error) {
    console.error('Error listing workflows:', error);
    return NextResponse.json({ error: 'Failed to list workflows' }, { status: 500 });
  }
}

// POST /api/user/workflows - create a workflow with actions
export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { limits } = await getUserPlan(session.user.id);

    if (!limits.canUseWorkflows) {
      return NextResponse.json(
        { error: 'Workflows are available on the Pro plan and above' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { name, trigger, triggerConfig, actions } = body;

    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const validTriggers = ['booking.created', 'booking.cancelled', 'booking.rescheduled'];
    if (!validTriggers.includes(trigger)) {
      return NextResponse.json({ error: 'Invalid trigger' }, { status: 400 });
    }

    if (!Array.isArray(actions) || actions.length === 0) {
      return NextResponse.json({ error: 'At least one action is required' }, { status: 400 });
    }

    const validActionTypes = ['send_email', 'send_sms', 'call_webhook'];
    for (const action of actions) {
      if (!validActionTypes.includes(action.type)) {
        return NextResponse.json({ error: `Invalid action type: ${action.type}` }, { status: 400 });
      }
      if (!action.config || typeof action.config !== 'object') {
        return NextResponse.json({ error: 'Each action must have a config object' }, { status: 400 });
      }
    }

    const workflow = await db.workflow.create({
      data: {
        userId: session.user.id,
        name,
        trigger,
        triggerConfig: triggerConfig ?? null,
        actions: {
          create: actions.map((action: { type: string; config: Record<string, unknown> }, index: number) => ({
            type: action.type,
            config: action.config as object,
            order: index,
          })),
        },
      },
      include: {
        actions: {
          orderBy: { order: 'asc' },
        },
      },
    });

    return NextResponse.json({ data: workflow }, { status: 201 });
  } catch (error) {
    console.error('Error creating workflow:', error);
    return NextResponse.json({ error: 'Failed to create workflow' }, { status: 500 });
  }
}
