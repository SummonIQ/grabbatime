'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Users,
  UserPlus,
  Crown,
  Shield,
  User,
  CirclePlus,
  Trash2,
  MoreVertical,
  LogOut,
  Pencil,
  ChevronDown,
  ChevronRight,
  ArrowUpRight,
  Calendar,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import Link from 'next/link';

type TeamMember = {
  id: string;
  role: string;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  };
};

type Team = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  role: string;
  memberCount: number;
  members?: TeamMember[];
  currentUserRole?: string;
};

function getRoleIcon(role: string) {
  switch (role) {
    case 'owner':
      return <Crown className="h-3.5 w-3.5" />;
    case 'admin':
      return <Shield className="h-3.5 w-3.5" />;
    default:
      return <User className="h-3.5 w-3.5" />;
  }
}

function getRoleBadgeVariant(role: string) {
  switch (role) {
    case 'owner':
      return 'default';
    case 'admin':
      return 'secondary';
    default:
      return 'outline';
  }
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function TeamClient({ userId }: { userId: string }) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [expandedTeamId, setExpandedTeamId] = useState<string | null>(null);
  const [teamDetails, setTeamDetails] = useState<Record<string, Team>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isInviting, setIsInviting] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showInviteFormForTeam, setShowInviteFormForTeam] = useState<string | null>(null);
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [editTeamName, setEditTeamName] = useState('');
  const [isUpdatingName, setIsUpdatingName] = useState(false);

  // Plan state
  const [userPlan, setUserPlan] = useState<string | null>(null);
  const [planLoading, setPlanLoading] = useState(true);

  // Form state
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamSlug, setNewTeamSlug] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'member' | 'admin'>('member');

  // Fetch user plan
  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const res = await fetch('/api/billing/subscription');
        if (res.ok) {
          const data = await res.json();
          setUserPlan(data.plan || 'free');
        } else {
          setUserPlan('free');
        }
      } catch {
        setUserPlan('free');
      } finally {
        setPlanLoading(false);
      }
    };
    fetchPlan();
  }, []);

  const fetchTeams = useCallback(async () => {
    try {
      const res = await fetch('/api/teams');
      if (!res.ok) throw new Error('Failed to fetch teams');
      const data = await res.json();
      setTeams(data);
    } catch {
      toast.error('Failed to load teams');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchTeamDetails = async (teamId: string) => {
    try {
      const res = await fetch(`/api/teams/${teamId}`);
      if (!res.ok) throw new Error('Failed to fetch team');
      const data = await res.json();
      setTeamDetails((prev) => ({ ...prev, [teamId]: data }));
    } catch {
      toast.error('Failed to load team details');
    }
  };

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  const handleToggleExpand = (teamId: string) => {
    if (expandedTeamId === teamId) {
      setExpandedTeamId(null);
    } else {
      setExpandedTeamId(teamId);
      if (!teamDetails[teamId]) {
        fetchTeamDetails(teamId);
      }
    }
  };

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);

    try {
      const res = await fetch('/api/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newTeamName, slug: newTeamSlug }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 403 && data.upgrade) {
          toast.error('Upgrade to the Team plan to create teams', {
            action: {
              label: 'Upgrade',
              onClick: () => (window.location.href = '/dashboard/billing'),
            },
          });
        } else if (data.fieldErrors?.slug) {
          toast.error(data.fieldErrors.slug[0]);
        } else {
          toast.error(data.error || 'Failed to create team');
        }
        return;
      }

      toast.success('Team created successfully');
      setShowCreateForm(false);
      setNewTeamName('');
      setNewTeamSlug('');
      await fetchTeams();
      setExpandedTeamId(data.id);
      fetchTeamDetails(data.id);
    } catch {
      toast.error('Failed to create team');
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateTeamName = async (teamId: string) => {
    if (!editTeamName.trim()) return;
    setIsUpdatingName(true);

    try {
      const res = await fetch(`/api/teams/${teamId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editTeamName }),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || 'Failed to update team name');
        return;
      }

      toast.success('Team name updated');
      setEditingTeamId(null);
      setEditTeamName('');
      fetchTeams();
      if (teamDetails[teamId]) {
        fetchTeamDetails(teamId);
      }
    } catch {
      toast.error('Failed to update team name');
    } finally {
      setIsUpdatingName(false);
    }
  };

  const handleInviteMember = async (e: React.FormEvent, teamId: string) => {
    e.preventDefault();
    setIsInviting(true);

    try {
      const res = await fetch(`/api/teams/${teamId}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors?.email) {
          toast.error(data.fieldErrors.email[0]);
        } else {
          toast.error(data.error || 'Failed to add member');
        }
        return;
      }

      toast.success('Member added successfully');
      setShowInviteFormForTeam(null);
      setInviteEmail('');
      setInviteRole('member');
      fetchTeamDetails(teamId);
      fetchTeams();
    } catch {
      toast.error('Failed to add member');
    } finally {
      setIsInviting(false);
    }
  };

  const handleRemoveMember = async (teamId: string, memberId: string, memberName: string) => {
    try {
      const res = await fetch(`/api/teams/${teamId}/members/${memberId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || 'Failed to remove member');
        return;
      }

      toast.success(`${memberName} has been removed from the team`);
      fetchTeamDetails(teamId);
      fetchTeams();
    } catch {
      toast.error('Failed to remove member');
    }
  };

  const handleUpdateRole = async (teamId: string, memberId: string, newRole: 'admin' | 'member') => {
    try {
      const res = await fetch(`/api/teams/${teamId}/members/${memberId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || 'Failed to update role');
        return;
      }

      toast.success('Role updated successfully');
      fetchTeamDetails(teamId);
    } catch {
      toast.error('Failed to update role');
    }
  };

  const handleLeaveTeam = async (teamId: string, memberId: string) => {
    try {
      const res = await fetch(`/api/teams/${teamId}/members/${memberId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || 'Failed to leave team');
        return;
      }

      toast.success('You have left the team');
      setExpandedTeamId(null);
      setTeamDetails((prev) => {
        const next = { ...prev };
        delete next[teamId];
        return next;
      });
      fetchTeams();
    } catch {
      toast.error('Failed to leave team');
    }
  };

  const handleDeleteTeam = async (teamId: string) => {
    try {
      const res = await fetch(`/api/teams/${teamId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || 'Failed to delete team');
        return;
      }

      toast.success('Team deleted successfully');
      if (expandedTeamId === teamId) {
        setExpandedTeamId(null);
      }
      setTeamDetails((prev) => {
        const next = { ...prev };
        delete next[teamId];
        return next;
      });
      fetchTeams();
    } catch {
      toast.error('Failed to delete team');
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  };

  const canCreateTeams = userPlan === 'team';

  if (isLoading || planLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-muted-foreground">Loading teams...</div>
      </div>
    );
  }

  return (
    <div className="space-y-5 px-4 pt-6 sm:px-7">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-medium">Team Management</h1>
          <p className="text-sm text-muted-foreground">
            Manage your teams, members, and their permissions
          </p>
        </div>
        <Button size="sm" onClick={() => setShowCreateForm(true)} disabled={!canCreateTeams}>
          <CirclePlus className="h-4 w-4" />
          Create Team
        </Button>
      </div>

      {/* Upgrade Prompt for free/pro users */}
      {!canCreateTeams && (
        <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-500/20 dark:bg-amber-500/5">
          <CardContent className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-500/10">
                <Users className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-sm font-medium">
                  Teams require the Team plan
                </p>
                <p className="text-muted-foreground text-xs">
                  Upgrade to create teams and collaborate with others on scheduling.
                </p>
              </div>
            </div>
            <Button size="sm" asChild>
              <Link href="/dashboard/billing">
                Upgrade
                <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Create Team Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Create a New Team</CardTitle>
            <CardDescription>Create a team to collaborate with others</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateTeam} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="teamName">Team Name</Label>
                <Input
                  id="teamName"
                  value={newTeamName}
                  onChange={(e) => {
                    setNewTeamName(e.target.value);
                    setNewTeamSlug(generateSlug(e.target.value));
                  }}
                  placeholder="My Awesome Team"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="teamSlug">URL Slug</Label>
                <Input
                  id="teamSlug"
                  value={newTeamSlug}
                  onChange={(e) => setNewTeamSlug(e.target.value)}
                  placeholder="my-awesome-team"
                  pattern="^[a-z0-9-]+$"
                  required
                />
                <p className="text-muted-foreground text-xs">
                  Only lowercase letters, numbers, and hyphens
                </p>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={isCreating}>
                  {isCreating ? 'Creating...' : 'Create Team'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowCreateForm(false);
                    setNewTeamName('');
                    setNewTeamSlug('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* No Teams State */}
      {teams.length === 0 && !showCreateForm && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="bg-muted mb-4 rounded-full p-3">
              <Users className="text-muted-foreground h-8 w-8" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">No Teams Yet</h3>
            <p className="text-muted-foreground mb-4 max-w-sm">
              Create a team to start collaborating with others on scheduling.
            </p>
            {canCreateTeams ? (
              <Button onClick={() => setShowCreateForm(true)}>
                <CirclePlus className="h-4 w-4" />
                Create Your First Team
              </Button>
            ) : (
              <Button asChild>
                <Link href="/dashboard/billing">
                  Upgrade to Team Plan
                  <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Team List */}
      {teams.length > 0 && (
        <div className="space-y-3">
          {teams.map((team) => {
            const isExpanded = expandedTeamId === team.id;
            const details = teamDetails[team.id];
            const currentUserRole = details?.currentUserRole || team.role;
            const isOwner = currentUserRole === 'owner';
            const isAdmin = currentUserRole === 'admin';
            const canManageTeam = isOwner || isAdmin;

            return (
              <Card key={team.id}>
                {/* Team Row */}
                <div
                  className="flex cursor-pointer items-center gap-3 p-4"
                  onClick={() => handleToggleExpand(team.id)}
                >
                  <div className="text-muted-foreground">
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {editingTeamId === team.id ? (
                        <form
                          className="flex items-center gap-2"
                          onSubmit={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleUpdateTeamName(team.id);
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Input
                            value={editTeamName}
                            onChange={(e) => setEditTeamName(e.target.value)}
                            className="h-7 w-48 text-sm"
                            autoFocus
                            required
                          />
                          <Button type="submit" size="sm" variant="default" className="h-7 text-xs" disabled={isUpdatingName}>
                            {isUpdatingName ? 'Saving...' : 'Save'}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-7 text-xs"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingTeamId(null);
                              setEditTeamName('');
                            }}
                          >
                            Cancel
                          </Button>
                        </form>
                      ) : (
                        <>
                          <span className="font-medium">{team.name}</span>
                          <Badge variant={getRoleBadgeVariant(team.role)}>
                            {getRoleIcon(team.role)}
                            <span className="ml-1 capitalize">{team.role}</span>
                          </Badge>
                        </>
                      )}
                    </div>
                    <div className="text-muted-foreground mt-0.5 flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {team.memberCount} member{team.memberCount !== 1 ? 's' : ''}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Created {formatDate(team.createdAt)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    {canManageTeam && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Team actions">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {canManageTeam && (
                            <DropdownMenuItem
                              onClick={() => {
                                setEditingTeamId(team.id);
                                setEditTeamName(team.name);
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                              Edit Name
                            </DropdownMenuItem>
                          )}
                          {isOwner && (
                            <>
                              <DropdownMenuSeparator />
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <DropdownMenuItem
                                    className="text-destructive focus:text-destructive"
                                    onSelect={(e) => e.preventDefault()}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    Delete Team
                                  </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Team</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete &quot;{team.name}&quot;? This
                                      action cannot be undone and will remove all team members.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleDeleteTeam(team.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      Delete Team
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>

                {/* Expanded Team Details */}
                {isExpanded && (
                  <div className="border-t px-4 pb-4 pt-3">
                    {!details ? (
                      <div className="text-muted-foreground py-4 text-center text-sm">
                        Loading members...
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {/* Members Header */}
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">
                            Members ({details.members?.length || 0})
                          </p>
                          {(details.currentUserRole === 'owner' ||
                            details.currentUserRole === 'admin') && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              onClick={() => setShowInviteFormForTeam(team.id)}
                            >
                              <UserPlus className="h-3.5 w-3.5" />
                              Add Member
                            </Button>
                          )}
                        </div>

                        {/* Invite Form */}
                        {showInviteFormForTeam === team.id && (
                          <form
                            onSubmit={(e) => handleInviteMember(e, team.id)}
                            className="border-muted space-y-3 rounded-lg border p-3"
                          >
                            <div className="space-y-2">
                              <Label htmlFor={`inviteEmail-${team.id}`}>Email Address</Label>
                              <Input
                                id={`inviteEmail-${team.id}`}
                                type="email"
                                value={inviteEmail}
                                onChange={(e) => setInviteEmail(e.target.value)}
                                placeholder="colleague@example.com"
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor={`inviteRole-${team.id}`}>Role</Label>
                              <Select
                                value={inviteRole}
                                onValueChange={(v) => setInviteRole(v as 'member' | 'admin')}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="member">Member</SelectItem>
                                  {details.currentUserRole === 'owner' && (
                                    <SelectItem value="admin">Admin</SelectItem>
                                  )}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="flex gap-2">
                              <Button type="submit" size="sm" disabled={isInviting}>
                                {isInviting ? 'Adding...' : 'Add Member'}
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setShowInviteFormForTeam(null);
                                  setInviteEmail('');
                                  setInviteRole('member');
                                }}
                              >
                                Cancel
                              </Button>
                            </div>
                          </form>
                        )}

                        {/* Members List */}
                        <div className="space-y-1.5">
                          {details.members?.map((member) => {
                            const isCurrentUser = member.user.id === userId;
                            const canManageMember =
                              details.currentUserRole === 'owner' ||
                              (details.currentUserRole === 'admin' && member.role === 'member');
                            const canChangeRole = details.currentUserRole === 'owner';

                            return (
                              <div
                                key={member.id}
                                className="flex items-center justify-between rounded-lg border p-2.5"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="bg-muted flex h-8 w-8 items-center justify-center overflow-hidden rounded-full">
                                    {member.user.image ? (
                                      // User avatars can come from arbitrary auth-provider hosts, so this stays
                                      // as a plain img instead of tightening Next image host allowlists incorrectly.
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img
                                        src={member.user.image}
                                        alt=""
                                        className="h-8 w-8 rounded-full object-cover"
                                        loading="lazy"
                                      />
                                    ) : (
                                      <User className="text-muted-foreground h-3.5 w-3.5" />
                                    )}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-sm font-medium">
                                        {member.user.name || member.user.email}
                                      </span>
                                      {isCurrentUser && (
                                        <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                          You
                                        </Badge>
                                      )}
                                    </div>
                                    <p className="text-muted-foreground text-xs">
                                      {member.user.email}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge variant={getRoleBadgeVariant(member.role)} className="text-xs">
                                    {getRoleIcon(member.role)}
                                    <span className="ml-1 capitalize">{member.role}</span>
                                  </Badge>
                                  {member.role !== 'owner' && (canManageMember || isCurrentUser) && (
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Member actions">
                                          <MoreVertical className="h-3.5 w-3.5" />
                                        </Button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align="end">
                                        {canChangeRole && (
                                          <>
                                            {member.role === 'member' && (
                                              <DropdownMenuItem
                                                onClick={() =>
                                                  handleUpdateRole(team.id, member.id, 'admin')
                                                }
                                              >
                                                <Shield className="h-4 w-4" />
                                                Make Admin
                                              </DropdownMenuItem>
                                            )}
                                            {member.role === 'admin' && (
                                              <DropdownMenuItem
                                                onClick={() =>
                                                  handleUpdateRole(team.id, member.id, 'member')
                                                }
                                              >
                                                <User className="h-4 w-4" />
                                                Make Member
                                              </DropdownMenuItem>
                                            )}
                                            <DropdownMenuSeparator />
                                          </>
                                        )}
                                        {isCurrentUser ? (
                                          <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                              <DropdownMenuItem
                                                className="text-destructive focus:text-destructive"
                                                onSelect={(e) => e.preventDefault()}
                                              >
                                                <LogOut className="h-4 w-4" />
                                                Leave Team
                                              </DropdownMenuItem>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                              <AlertDialogHeader>
                                                <AlertDialogTitle>Leave Team</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                  Are you sure you want to leave &quot;{team.name}
                                                  &quot;? You will need to be re-invited to rejoin.
                                                </AlertDialogDescription>
                                              </AlertDialogHeader>
                                              <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction
                                                  onClick={() =>
                                                    handleLeaveTeam(team.id, member.id)
                                                  }
                                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                >
                                                  Leave Team
                                                </AlertDialogAction>
                                              </AlertDialogFooter>
                                            </AlertDialogContent>
                                          </AlertDialog>
                                        ) : (
                                          <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                              <DropdownMenuItem
                                                className="text-destructive focus:text-destructive"
                                                onSelect={(e) => e.preventDefault()}
                                              >
                                                <Trash2 className="h-4 w-4" />
                                                Remove Member
                                              </DropdownMenuItem>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                              <AlertDialogHeader>
                                                <AlertDialogTitle>Remove Member</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                  Are you sure you want to remove{' '}
                                                  {member.user.name || member.user.email} from the
                                                  team?
                                                </AlertDialogDescription>
                                              </AlertDialogHeader>
                                              <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction
                                                  onClick={() =>
                                                    handleRemoveMember(
                                                      team.id,
                                                      member.id,
                                                      member.user.name || member.user.email
                                                    )
                                                  }
                                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                >
                                                  Remove
                                                </AlertDialogAction>
                                              </AlertDialogFooter>
                                            </AlertDialogContent>
                                          </AlertDialog>
                                        )}
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
