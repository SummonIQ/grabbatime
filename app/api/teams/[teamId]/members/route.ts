import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { teamInviteSchema, formatZodError } from '@/lib/schemas';

type RouteContext = { params: Promise<{ teamId: string }> };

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

// GET /api/teams/[teamId]/members - Get all members of a team
export async function GET(req: NextRequest, context: RouteContext) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { teamId } = await context.params;

    const membership = await getTeamMembership(session.user.id, teamId);
    if (!membership) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    }

    const members = await db.teamMember.findMany({
      where: { teamId },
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
      orderBy: [{ role: 'asc' }, { createdAt: 'asc' }],
    });

    return NextResponse.json(members);
  } catch (error) {
    console.error('Error fetching team members:', error);
    return NextResponse.json({ error: 'Failed to fetch team members' }, { status: 500 });
  }
}

// POST /api/teams/[teamId]/members - Add a member to the team (by email)
export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { teamId } = await context.params;

    const membership = await getTeamMembership(session.user.id, teamId);
    if (!membership) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    }

    if (membership.role !== 'owner' && membership.role !== 'admin') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const body = await req.json();

    const parseResult = teamInviteSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(formatZodError(parseResult.error), { status: 400 });
    }

    const { email, role } = parseResult.data;

    // Find the user by email
    const userToAdd = await db.user.findUnique({
      where: { email },
    });

    if (!userToAdd) {
      return NextResponse.json(
        {
          error: 'User not found',
          fieldErrors: { email: ['No user found with this email address'] },
        },
        { status: 404 }
      );
    }

    // Check if user is already a member
    const existingMembership = await db.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId: userToAdd.id,
        },
      },
    });

    if (existingMembership) {
      return NextResponse.json(
        {
          error: 'User is already a member of this team',
          fieldErrors: { email: ['This user is already a team member'] },
        },
        { status: 400 }
      );
    }

    // Only owners can add admins
    if (role === 'admin' && membership.role !== 'owner') {
      return NextResponse.json({ error: 'Only team owners can add admins' }, { status: 403 });
    }

    const newMember = await db.teamMember.create({
      data: {
        teamId,
        userId: userToAdd.id,
        role,
      },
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

    return NextResponse.json(newMember, { status: 201 });
  } catch (error) {
    console.error('Error adding team member:', error);
    return NextResponse.json({ error: 'Failed to add team member' }, { status: 500 });
  }
}
