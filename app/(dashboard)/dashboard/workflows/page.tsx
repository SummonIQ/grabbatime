'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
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
} from '@/components/ui/alert-dialog';
import { Zap, CirclePlus, Loader2, Trash2, Pencil, X } from 'lucide-react';
import { ProGate } from '@/components/dashboard/pro-gate';
import { WorkflowEmailEditor } from '@/components/dashboard/workflow-email-editor';
import { toast } from 'sonner';
import Link from 'next/link';

const TRIGGERS = [
  { value: 'booking.created', label: 'Booking Created' },
  { value: 'booking.cancelled', label: 'Booking Cancelled' },
  { value: 'booking.rescheduled', label: 'Booking Rescheduled' },
];

const ACTION_TYPES = [
  { value: 'send_email', label: 'Send Email' },
  { value: 'send_sms', label: 'Send SMS' },
  { value: 'call_webhook', label: 'Call Webhook' },
];

interface WorkflowAction {
  id?: string;
  type: string;
  config: Record<string, unknown>;
  order: number;
}

interface Workflow {
  id: string;
  name: string;
  isActive: boolean;
  trigger: string;
  triggerConfig: Record<string, unknown> | null;
  actions: WorkflowAction[];
  createdAt: string;
}

interface MeetingTypeOption {
  id: string;
  name: string;
}

type FormAction = {
  type: string;
  config: Record<string, string>;
};

type WorkflowConditions = {
  meetingTypeId: string;
  minLeadHours: string;
  maxLeadHours: string;
};

function getTriggerLabel(trigger: string) {
  return TRIGGERS.find((t) => t.value === trigger)?.label ?? trigger;
}

function getWorkflowConditionSummary(
  triggerConfig: Record<string, unknown> | null,
  meetingTypes: MeetingTypeOption[]
) {
  if (!triggerConfig) return 'Runs for every matching booking.';

  const parts: string[] = [];
  const config = triggerConfig as {
    meetingTypeIds?: string[];
    minLeadHours?: number;
    maxLeadHours?: number;
  };

  if (Array.isArray(config.meetingTypeIds) && config.meetingTypeIds.length > 0) {
    const label = meetingTypes.find((meetingType) => meetingType.id === config.meetingTypeIds?.[0])?.name;
    parts.push(label ? `Meeting type: ${label}` : 'Scoped to selected meeting type');
  }
  if (typeof config.minLeadHours === 'number') {
    parts.push(`Lead time at least ${config.minLeadHours}h`);
  }
  if (typeof config.maxLeadHours === 'number') {
    parts.push(`Lead time up to ${config.maxLeadHours}h`);
  }

  return parts.length > 0 ? parts.join(' · ') : 'Runs for every matching booking.';
}

function ActionConfigFields({
  action,
  index,
  onChange,
}: {
  action: FormAction;
  index: number;
  onChange: (index: number, config: Record<string, string>) => void;
}) {
  if (action.type === 'send_email') {
    return (
      <WorkflowEmailEditor
        index={index}
        config={action.config}
        onChange={(config) => onChange(index, config)}
      />
    );
  }

  if (action.type === 'send_sms') {
    return (
      <div className="space-y-2">
        <div>
          <Label htmlFor={`action-${index}-to`}>Phone Number</Label>
          <Input
            id={`action-${index}-to`}
            placeholder="+1234567890"
            value={action.config.to ?? ''}
            onChange={(e) => onChange(index, { ...action.config, to: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor={`action-${index}-message`}>Message</Label>
          <textarea
            id={`action-${index}-message`}
            className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            placeholder="New booking from {{guestName}} for {{meetingType}}"
            value={action.config.message ?? ''}
            onChange={(e) => onChange(index, { ...action.config, message: e.target.value })}
          />
        </div>
      </div>
    );
  }

  if (action.type === 'call_webhook') {
    return (
      <div>
        <Label htmlFor={`action-${index}-url`}>Webhook URL</Label>
        <Input
          id={`action-${index}-url`}
          placeholder="https://example.com/webhook"
          value={action.config.url ?? ''}
          onChange={(e) => onChange(index, { ...action.config, url: e.target.value })}
        />
      </div>
    );
  }

  return null;
}

export function WorkflowsContent() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [meetingTypes, setMeetingTypes] = useState<MeetingTypeOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [needsUpgrade, setNeedsUpgrade] = useState(false);
  const [smsConfigured, setSmsConfigured] = useState(false);

  // Form state
  const [formName, setFormName] = useState('');
  const [formTrigger, setFormTrigger] = useState('booking.created');
  const [formConditions, setFormConditions] = useState<WorkflowConditions>({
    meetingTypeId: 'all',
    minLeadHours: '',
    maxLeadHours: '',
  });
  const [formActions, setFormActions] = useState<FormAction[]>([
    { type: 'send_email', config: {} },
  ]);

  async function fetchWorkflows() {
    try {
      const [workflowsRes, meetingTypesRes] = await Promise.all([
        fetch('/api/user/workflows'),
        fetch('/api/meeting-types'),
      ]);

      if (workflowsRes.status === 403) {
        setNeedsUpgrade(true);
        return;
      }
      if (!workflowsRes.ok) throw new Error('Failed to fetch');
      const data = await workflowsRes.json();
      setWorkflows(data.data);
      setSmsConfigured(!!data.smsConfigured);

      if (meetingTypesRes.ok) {
        const meetingTypesData = (await meetingTypesRes.json()) as Array<{ id: string; name: string }>;
        setMeetingTypes(meetingTypesData.map((meetingType) => ({ id: meetingType.id, name: meetingType.name })));
      }
    } catch {
      toast.error('Failed to load workflows');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchWorkflows();
  }, []);

  function resetForm() {
    setFormName('');
    setFormTrigger('booking.created');
    setFormConditions({
      meetingTypeId: 'all',
      minLeadHours: '',
      maxLeadHours: '',
    });
    setFormActions([{ type: 'send_email', config: {} }]);
    setEditingId(null);
    setShowForm(false);
  }

  function startEdit(workflow: Workflow) {
    const triggerConfig = (workflow.triggerConfig ?? {}) as {
      meetingTypeIds?: string[];
      minLeadHours?: number;
      maxLeadHours?: number;
    };
    setFormName(workflow.name);
    setFormTrigger(workflow.trigger);
    setFormConditions({
      meetingTypeId: triggerConfig.meetingTypeIds?.[0] ?? 'all',
      minLeadHours:
        typeof triggerConfig.minLeadHours === 'number' ? String(triggerConfig.minLeadHours) : '',
      maxLeadHours:
        typeof triggerConfig.maxLeadHours === 'number' ? String(triggerConfig.maxLeadHours) : '',
    });
    setFormActions(
      workflow.actions.map((a) => ({
        type: a.type,
        config: a.config as Record<string, string>,
      }))
    );
    setEditingId(workflow.id);
    setShowForm(true);
  }

  function addAction() {
    setFormActions([...formActions, { type: 'send_email', config: {} }]);
  }

  function removeAction(index: number) {
    setFormActions(formActions.filter((_, i) => i !== index));
  }

  function updateActionType(index: number, type: string) {
    const updated = [...formActions];
    updated[index] = { type, config: {} };
    setFormActions(updated);
  }

  function updateActionConfig(index: number, config: Record<string, string>) {
    const updated = [...formActions];
    updated[index] = { ...updated[index], config };
    setFormActions(updated);
  }

  async function handleSubmit() {
    if (!formName.trim()) {
      toast.error('Workflow name is required');
      return;
    }
    if (formActions.length === 0) {
      toast.error('At least one action is required');
      return;
    }

    const minLeadHours = formConditions.minLeadHours ? Number(formConditions.minLeadHours) : null;
    const maxLeadHours = formConditions.maxLeadHours ? Number(formConditions.maxLeadHours) : null;

    if (
      (minLeadHours !== null && Number.isNaN(minLeadHours)) ||
      (maxLeadHours !== null && Number.isNaN(maxLeadHours))
    ) {
      toast.error('Lead time conditions must be numbers');
      return;
    }

    if (
      minLeadHours !== null &&
      maxLeadHours !== null &&
      minLeadHours > maxLeadHours
    ) {
      toast.error('Minimum lead time cannot exceed maximum lead time');
      return;
    }

    setSaving(true);
    try {
      const triggerConfig = {
        meetingTypeIds: formConditions.meetingTypeId === 'all' ? [] : [formConditions.meetingTypeId],
        minLeadHours,
        maxLeadHours,
      };
      const payload = {
        name: formName,
        trigger: formTrigger,
        triggerConfig,
        actions: formActions.map((a) => ({ type: a.type, config: a.config })),
      };

      let res: Response;
      if (editingId) {
        res = await fetch(`/api/user/workflows/${editingId}`, {
          method: 'PATCH',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/user/workflows', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (res.status === 403) {
        setNeedsUpgrade(true);
        return;
      }
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? 'Failed to save');
      }

      toast.success(editingId ? 'Workflow updated' : 'Workflow created');
      resetForm();
      fetchWorkflows();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to save workflow');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(workflow: Workflow) {
    try {
      const res = await fetch(`/api/user/workflows/${workflow.id}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ isActive: !workflow.isActive }),
      });

      if (!res.ok) throw new Error('Failed to update');

      setWorkflows((prev) =>
        prev.map((w) => (w.id === workflow.id ? { ...w, isActive: !w.isActive } : w))
      );
    } catch {
      toast.error('Failed to toggle workflow');
    }
  }

  async function handleDelete() {
    if (!deleteId) return;

    try {
      const res = await fetch(`/api/user/workflows/${deleteId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');

      toast.success('Workflow deleted');
      setWorkflows((prev) => prev.filter((w) => w.id !== deleteId));
    } catch {
      toast.error('Failed to delete workflow');
    } finally {
      setDeleteId(null);
    }
  }

  if (needsUpgrade) {
    return (
      <ProGate feature="Workflows" description="Automate emails, SMS, and webhook notifications on booking events.">
        <div className="px-4 pt-6 sm:px-7">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-base font-medium">Workflows</h1>
              <p className="text-sm text-muted-foreground">
                Automate actions when bookings are created, cancelled, or rescheduled.
              </p>
            </div>
            <Button disabled><CirclePlus className="h-4 w-4" /> Create Workflow</Button>
          </div>
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-10">
              <Zap className="text-muted-foreground mb-3 h-10 w-10" />
              <h3 className="mb-1 text-base font-semibold">No workflows yet</h3>
              <p className="text-muted-foreground max-w-sm text-center text-sm">
                Create your first workflow to automate booking notifications.
              </p>
            </CardContent>
          </Card>
        </div>
      </ProGate>
    );
  }

  return (
    <div className="px-4 pt-6 sm:px-7">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-base font-medium">Workflows</h1>
          <p className="text-sm text-muted-foreground">
            Automate actions when bookings are created, cancelled, or rescheduled.
          </p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <CirclePlus className="h-4 w-4" />
            Create Workflow
          </Button>
        )}
      </div>

      {showForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{editingId ? 'Edit Workflow' : 'Create Workflow'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="workflow-name">Name</Label>
              <Input
                id="workflow-name"
                placeholder="e.g. Send confirmation email"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
              />
            </div>

            <div>
              <Label>Trigger</Label>
              <Select value={formTrigger} onValueChange={setFormTrigger}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TRIGGERS.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4 rounded-lg border border-border/60 p-4">
              <div>
                <Label>Conditions</Label>
                <p className="text-xs text-muted-foreground">
                  Limit this workflow to a meeting type or a booking lead-time window.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <Label>Meeting Type</Label>
                  <Select
                    value={formConditions.meetingTypeId}
                    onValueChange={(value) =>
                      setFormConditions((prev) => ({ ...prev, meetingTypeId: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All meeting types</SelectItem>
                      {meetingTypes.map((meetingType) => (
                        <SelectItem key={meetingType.id} value={meetingType.id}>
                          {meetingType.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="workflow-min-lead">Min lead hours</Label>
                  <Input
                    id="workflow-min-lead"
                    type="number"
                    min="0"
                    placeholder="Any"
                    value={formConditions.minLeadHours}
                    onChange={(e) =>
                      setFormConditions((prev) => ({ ...prev, minLeadHours: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="workflow-max-lead">Max lead hours</Label>
                  <Input
                    id="workflow-max-lead"
                    type="number"
                    min="0"
                    placeholder="Any"
                    value={formConditions.maxLeadHours}
                    onChange={(e) =>
                      setFormConditions((prev) => ({ ...prev, maxLeadHours: e.target.value }))
                    }
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <Label>Actions</Label>
                <Button type="button" variant="outline" size="sm" onClick={addAction}>
                  <CirclePlus className="h-3 w-3" />
                  Add Action
                </Button>
              </div>
              <div className="space-y-4">
                {formActions.map((action, index) => (
                  <Card key={index}>
                    <CardContent className="pt-4">
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">#{index + 1}</Badge>
                          <Select
                            value={action.type}
                            onValueChange={(val) => updateActionType(index, val)}
                          >
                            <SelectTrigger className="w-[180px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {ACTION_TYPES.map((t) => (
                                <SelectItem
                                  key={t.value}
                                  value={t.value}
                                  disabled={t.value === 'send_sms' && !smsConfigured}
                                >
                                  {t.label}
                                  {t.value === 'send_sms' && !smsConfigured && ' (not configured)'}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        {formActions.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeAction(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <ActionConfigFields
                        action={action}
                        index={index}
                        onChange={updateActionConfig}
                      />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSubmit} disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingId ? 'Update Workflow' : 'Create Workflow'}
              </Button>
              <Button variant="outline" onClick={resetForm}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : workflows.length === 0 && !showForm ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Zap className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="mb-1 text-lg font-medium">No workflows yet</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Create your first workflow to automate actions on booking events.
            </p>
            <Button onClick={() => setShowForm(true)}>
              <CirclePlus className="h-4 w-4" />
              Create Workflow
            </Button>
          </CardContent>
        </Card>
      ) : (
        /* Workflow list — stat-tile style, emerald glow when active */
        <div className="space-y-3">
          {workflows.map((workflow) => {
            const glowColor = workflow.isActive
              ? 'rgba(16, 185, 129, 0.22)'
              : 'rgba(139, 92, 246, 0.14)';
            const gradient = workflow.isActive
              ? 'from-emerald-500/14 via-emerald-400/6 to-transparent'
              : 'from-violet-500/10 via-violet-400/4 to-transparent';
            return (
              <div
                key={workflow.id}
                className="relative overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 shadow-md dark:bg-white/[0.015]"
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-80"
                  style={{
                    background: `radial-gradient(70% 72% at 0% 0%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 42%, transparent 78%), radial-gradient(58% 68% at 100% 0%, ${glowColor} 0%, transparent 76%)`,
                  }}
                />
                <div className={`pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,var(--tw-gradient-stops))] ${gradient}`} />
                <div className="relative flex items-center justify-between py-4 px-5">
                  <div className="flex items-center gap-4">
                    <Switch
                      checked={workflow.isActive}
                      onCheckedChange={() => handleToggleActive(workflow)}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{workflow.name}</span>
                        <Badge variant="secondary">{getTriggerLabel(workflow.trigger)}</Badge>
                        <Badge variant="outline">
                          {workflow.actions.length} action{workflow.actions.length !== 1 ? 's' : ''}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {workflow.actions.map((a) => ACTION_TYPES.find((t) => t.value === a.type)?.label ?? a.type).join(', ')}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {getWorkflowConditionSummary(workflow.triggerConfig as Record<string, unknown> | null, meetingTypes)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={() => startEdit(workflow)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteId(workflow.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete workflow?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this workflow and all its actions. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function WorkflowsPage() {
  return <WorkflowsContent />;
}
