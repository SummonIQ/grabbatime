import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { teamCreateSchema, formatZodError } from '@/lib/schemas';
import { getUserPlan } from '@/lib/stripe';

// GET /api/teams - Get all teams for the authenticated user
export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const teamMembers = await db.teamMember.findMany({
      where: {
        userId: session.user.id,
      },
      include: {
        team: {
          include: {
            members: {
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
            },
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    const teams = teamMembers.map((tm) => ({
      ...tm.team,
      role: tm.role,
      memberCount: tm.team.members.length,
    }));

    return NextResponse.json(teams);
  } catch (error) {
    console.error('Error fetching teams:', error);
    return NextResponse.json({ error: 'Failed to fetch teams' }, { status: 500 });
  }
}

// POST /api/teams - Create a new team
export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();

    const parseResult = teamCreateSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(formatZodError(parseResult.error), { status: 400 });
    }

    const { name, slug } = parseResult.data;

    // Check plan limits — teams require Team plan
    const { limits } = await getUserPlan(session.user.id);
    if (limits.teams === 0) {
      return NextResponse.json(
        {
          error: 'Plan limit reached',
          message: 'Upgrade to the Team plan to create teams',
          upgrade: true,
        },
        { status: 403 }
      );
    }

    // Check if slug already exists
    const existing = await db.team.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        {
          error: 'A team with this slug already exists',
          fieldErrors: { slug: ['This slug is already in use'] },
        },
        { status: 400 }
      );
    }

    const team = await db.$transaction(async (tx) => {
      const newTeam = await tx.team.create({
        data: {
          name,
          slug,
        },
      });

      // Add the creator as owner
      await tx.teamMember.create({
        data: {
          teamId: newTeam.id,
          userId: session.user.id,
          role: 'owner',
        },
      });

      return newTeam;
    });

    return NextResponse.json(team, { status: 201 });
  } catch (error) {
    console.error('Error creating team:', error);
    return NextResponse.json({ error: 'Failed to create team' }, { status: 500 });
  }
}
