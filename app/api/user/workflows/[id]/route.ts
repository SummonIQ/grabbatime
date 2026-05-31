import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';

async function getOwnedWorkflow(userId: string, id: string) {
  return db.workflow.findFirst({
    where: {
      id,
      userId,
    },
    select: {
      id: true,
    },
  });
}

// GET /api/user/workflows/[id] - get a single workflow with actions
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workflow = await db.workflow.findFirst({
      where: { id: params.id, userId: session.user.id },
      include: {
        actions: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!workflow) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json({ data: workflow });
  } catch (error) {
    console.error('Error fetching workflow:', error);
    return NextResponse.json({ error: 'Failed to fetch workflow' }, { status: 500 });
  }
}

// PATCH /api/user/workflows/[id] - update a workflow
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const existing = await getOwnedWorkflow(session.user.id, params.id);
    if (!existing) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const body = await req.json();
    const { name, isActive, trigger, triggerConfig, actions } = body;

    const validTriggers = ['booking.created', 'booking.cancelled', 'booking.rescheduled'];
    if (trigger !== undefined && !validTriggers.includes(trigger)) {
      return NextResponse.json({ error: 'Invalid trigger' }, { status: 400 });
    }

    // If actions are provided, replace them all
    if (actions !== undefined) {
      if (!Array.isArray(actions)) {
        return NextResponse.json({ error: 'Actions must be an array' }, { status: 400 });
      }

      const validActionTypes = ['send_email', 'send_sms', 'call_webhook'];
      for (const action of actions) {
        if (!validActionTypes.includes(action.type)) {
          return NextResponse.json({ error: `Invalid action type: ${action.type}` }, { status: 400 });
        }
      }

      // Delete existing actions and recreate
      await db.workflowAction.deleteMany({
        where: { workflowId: params.id },
      });

      if (actions.length > 0) {
        await db.workflowAction.createMany({
          data: actions.map((action: { type: string; config: Record<string, unknown> }, index: number) => ({
            workflowId: params.id,
            type: action.type,
            config: action.config as object,
            order: index,
          })),
        });
      }
    }

    const workflow = await db.workflow.update({
      where: { id: params.id },
      data: {
        ...(name !== undefined && { name }),
        ...(isActive !== undefined && { isActive }),
        ...(trigger !== undefined && { trigger }),
        ...(triggerConfig !== undefined && { triggerConfig }),
      },
      include: {
        actions: {
          orderBy: { order: 'asc' },
        },
      },
    });

    return NextResponse.json({ data: workflow });
  } catch (error) {
    console.error('Error updating workflow:', error);
    return NextResponse.json({ error: 'Failed to update workflow' }, { status: 500 });
  }
}

// DELETE /api/user/workflows/[id] - delete a workflow
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const existing = await getOwnedWorkflow(session.user.id, params.id);
    if (!existing) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    await db.workflow.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting workflow:', error);
    return NextResponse.json({ error: 'Failed to delete workflow' }, { status: 500 });
  }
}
