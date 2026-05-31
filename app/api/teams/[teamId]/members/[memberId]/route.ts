import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { teamMemberUpdateSchema, formatZodError } from '@/lib/schemas';

type RouteContext = { params: Promise<{ teamId: string; memberId: string }> };

async function getTeamMembership(userId: string, teamId: string) {
  return db.teamMember.findUnique({
    where: {
      teamId_userId: {
        teamId,
        userId,
      },
    },
  });
}

// PATCH /api/teams/[teamId]/members/[memberId] - Update a member's role
export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { teamId, memberId } = await context.params;

    const currentMembership = await getTeamMembership(session.user.id, teamId);
    if (!currentMembership) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    }

    // Only owners can change roles
    if (currentMembership.role !== 'owner') {
      return NextResponse.json(
        { error: 'Only the team owner can change member roles' },
        { status: 403 }
      );
    }

    const targetMember = await db.teamMember.findUnique({
      where: { id: memberId },
    });

    if (!targetMember || targetMember.teamId !== teamId) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 });
    }

    // Cannot change the owner's role
    if (targetMember.role === 'owner') {
      return NextResponse.json({ error: "Cannot change the owner's role" }, { status: 400 });
    }

    const body = await req.json();

    const parseResult = teamMemberUpdateSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(formatZodError(parseResult.error), { status: 400 });
    }

    const { role } = parseResult.data;

    const updatedMember = await db.teamMember.update({
      where: { id: memberId },
      data: { role },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json(updatedMember);
  } catch (error) {
    console.error('Error updating team member:', error);
    return NextResponse.json({ error: 'Failed to update team member' }, { status: 500 });
  }
}

// DELETE /api/teams/[teamId]/members/[memberId] - Remove a member from the team
export async function DELETE(req: NextRequest, context: RouteContext) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { teamId, memberId } = await context.params;

    const currentMembership = await getTeamMembership(session.user.id, teamId);
    if (!currentMembership) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    }

    const targetMember = await db.teamMember.findUnique({
      where: { id: memberId },
      include: {
        user: {
          select: { id: true },
        },
      },
    });

    if (!targetMember || targetMember.teamId !== teamId) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 });
    }

    // Users can remove themselves (leave team)
    const isRemovingSelf = targetMember.user.id === session.user.id;

    // Owners cannot leave their own team
    if (isRemovingSelf && currentMembership.role === 'owner') {
      return NextResponse.json(
        { error: 'Team owner cannot leave. Transfer ownership or delete the team instead.' },
        { status: 400 }
      );
    }

    // Non-owners can only remove themselves
    if (
      !isRemovingSelf &&
      currentMembership.role !== 'owner' &&
      currentMembership.role !== 'admin'
    ) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Admins cannot remove other admins or owners
    if (!isRemovingSelf && currentMembership.role === 'admin' && targetMember.role !== 'member') {
      return NextResponse.json(
        { error: 'Admins can only remove regular members' },
        { status: 403 }
      );
    }

    // Owners cannot be removed
    if (targetMember.role === 'owner') {
      return NextResponse.json({ error: 'Cannot remove the team owner' }, { status: 400 });
    }

    await db.teamMember.delete({
      where: { id: memberId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error removing team member:', error);
    return NextResponse.json({ error: 'Failed to remove team member' }, { status: 500 });
  }
}
