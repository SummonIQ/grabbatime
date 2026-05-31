'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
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
import {
  Webhook,
  CirclePlus,
  Loader2,
  Trash2,
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  RotateCw,
  Zap,
  KeyRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import { ProGate } from '@/components/dashboard/pro-gate';

interface WebhookDelivery {
  id: string;
  eventType: string;
  deliveryId: string;
  status: string;
  responseStatus: number | null;
  durationMs: number | null;
  error: string | null;
  createdAt: string;
}

interface WebhookEndpoint {
  id: string;
  url: string;
  description: string | null;
  events: string[];
  isActive: boolean;
  lastDeliveredAt: string | null;
  lastErrorAt: string | null;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
  deliveries: WebhookDelivery[];
}

interface ApiKey {
  id: string;
  name: string;
  scopes: string[];
  createdAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

const EVENT_TYPES = ['booking.created', 'booking.cancelled', 'booking.rescheduled'];
const API_KEY_SCOPES = ['read:bookings', 'write:bookings', 'read:meeting-types', 'write:meeting-types'];

function DeliveryStatusIcon({ status }: { status: string }) {
  if (status === 'success') return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />;
  if (status === 'failed') return <XCircle className="h-3.5 w-3.5 text-red-500" />;
  return <Clock className="h-3.5 w-3.5 text-amber-500" />;
}

export function DeveloperContent() {
  const [endpoints, setEndpoints] = useState<WebhookEndpoint[]>([]);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [creatingApiKey, setCreatingApiKey] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showApiKeyForm, setShowApiKeyForm] = useState(false);
  const [expandedEndpoint, setExpandedEndpoint] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteApiKeyId, setDeleteApiKeyId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deletingApiKey, setDeletingApiKey] = useState(false);
  const [needsUpgrade, setNeedsUpgrade] = useState(false);
  const [newEndpoint, setNewEndpoint] = useState({
    url: '',
    description: '',
    events: [...EVENT_TYPES],
  });
  const [newApiKey, setNewApiKey] = useState({
    name: '',
    scopes: ['read:bookings'],
  });
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [newSecret, setNewSecret] = useState<string | null>(null);
  const [copiedApiKeyToken, setCopiedApiKeyToken] = useState(false);
  const [newApiKeyToken, setNewApiKeyToken] = useState<string | null>(null);
  const [retryingDeliveryId, setRetryingDeliveryId] = useState<string | null>(null);
  const [testingEndpointId, setTestingEndpointId] = useState<string | null>(null);

  const fetchDeveloperData = async () => {
    try {
      const [webhookRes, apiKeysRes] = await Promise.all([
        fetch('/api/user/webhooks'),
        fetch('/api/user/api-keys'),
      ]);

      if (webhookRes.ok) {
        const data = await webhookRes.json();
        setEndpoints(data.data || []);
      }

      if (apiKeysRes.ok) {
        const data = await apiKeysRes.json();
        setApiKeys(data.data || []);
      }
    } catch {
      toast.error('Failed to load developer settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeveloperData();
  }, []);

  const handleSendTest = async (endpointId: string) => {
    setTestingEndpointId(endpointId);
    try {
      const res = await fetch(`/api/user/webhooks/${endpointId}/test`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Test failed');
      if (data.ok) {
        toast.success(`Test delivered (${data.status})`);
      } else {
        toast.error(`Test failed (${data.status || 'error'})`);
      }
      await fetchDeveloperData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Test failed');
    } finally {
      setTestingEndpointId(null);
    }
  };

  const handleRetryDelivery = async (deliveryId: string) => {
    setRetryingDeliveryId(deliveryId);
    try {
      const res = await fetch(
        `/api/user/webhooks/deliveries/${deliveryId}/retry`,
        { method: 'POST' }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Retry failed');
      }
      if (data.ok) {
        toast.success(`Delivered (${data.status})`);
      } else {
        toast.error(`Retry failed (${data.status || 'error'})`);
      }
      await fetchDeveloperData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Retry failed');
    } finally {
      setRetryingDeliveryId(null);
    }
  };

  const handleCreate = async () => {
    if (!newEndpoint.url) {
      toast.error('URL is required');
      return;
    }
    setCreating(true);
    try {
      const res = await fetch('/api/user/webhooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEndpoint),
      });
      if (res.status === 403) {
        setNeedsUpgrade(true);
        return;
      }
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to create webhook');
      }
      const data = await res.json();
      setNewSecret(data.signingSecret);
      toast.success('Webhook endpoint created');
      setShowCreateForm(false);
      setNewEndpoint({ url: '', description: '', events: [...EVENT_TYPES] });
      fetchDeveloperData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create webhook');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/user/webhooks/${deleteId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      toast.success('Webhook deleted');
      setEndpoints((prev) => prev.filter((e) => e.id !== deleteId));
    } catch {
      toast.error('Failed to delete webhook');
    } finally {
      setDeleting(false);
      setDeleteId(null);
    }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      const res = await fetch(`/api/user/webhooks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive }),
      });
      if (!res.ok) throw new Error('Failed to update');
      setEndpoints((prev) =>
        prev.map((e) => (e.id === id ? { ...e, isActive } : e))
      );
    } catch {
      toast.error('Failed to update webhook');
    }
  };

  const copySecret = () => {
    if (!newSecret) return;
    navigator.clipboard.writeText(newSecret);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  const copyApiKeyToken = () => {
    if (!newApiKeyToken) return;
    navigator.clipboard.writeText(newApiKeyToken);
    setCopiedApiKeyToken(true);
    setTimeout(() => setCopiedApiKeyToken(false), 2000);
  };

  const toggleApiKeyScope = (scope: string, checked: boolean) => {
    setNewApiKey((prev) => ({
      ...prev,
      scopes: checked
        ? Array.from(new Set([...prev.scopes, scope]))
        : prev.scopes.filter((existingScope) => existingScope !== scope),
    }));
  };

  const handleCreateApiKey = async () => {
    if (!newApiKey.name.trim()) {
      toast.error('API key name is required');
      return;
    }

    if (newApiKey.scopes.length === 0) {
      toast.error('Select at least one scope');
      return;
    }

    setCreatingApiKey(true);
    try {
      const res = await fetch('/api/user/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newApiKey),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create API key');
      }

      setApiKeys((prev) => [data.apiKey, ...prev]);
      setNewApiKeyToken(data.token);
      setNewApiKey({ name: '', scopes: ['read:bookings'] });
      setShowApiKeyForm(false);
      toast.success('API key created');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create API key');
    } finally {
      setCreatingApiKey(false);
    }
  };

  const handleDeleteApiKey = async () => {
    if (!deleteApiKeyId) return;
    setDeletingApiKey(true);
    try {
      const res = await fetch(`/api/user/api-keys/${deleteApiKeyId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to revoke API key');

      setApiKeys((prev) =>
        prev.map((apiKey) =>
          apiKey.id === deleteApiKeyId
            ? { ...apiKey, revokedAt: new Date().toISOString() }
            : apiKey
        )
      );
      toast.success('API key revoked');
    } catch {
      toast.error('Failed to revoke API key');
    } finally {
      setDeletingApiKey(false);
      setDeleteApiKeyId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center px-7 pt-6 py-20">
        <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (needsUpgrade) {
    return (
      <ProGate feature="Developer Tools" description="Webhooks, API keys, and integrations for real-time booking notifications.">
        <div className="space-y-5 px-4 pt-6 sm:px-7">
          <div>
            <h1 className="text-base font-medium">Developer</h1>
            <p className="text-sm text-muted-foreground">Webhooks, API keys, and integrations</p>
          </div>
          <Card>
            <CardHeader><CardTitle>Webhooks</CardTitle></CardHeader>
            <CardContent className="flex flex-col items-center justify-center py-10">
              <Webhook className="text-muted-foreground mb-3 h-10 w-10" />
              <h3 className="mb-1 text-base font-semibold">No webhooks configured</h3>
              <p className="text-muted-foreground max-w-sm text-center text-sm">
                Add a webhook to receive real-time notifications.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>API Keys</CardTitle></CardHeader>
            <CardContent className="flex flex-col items-center justify-center py-10">
              <p className="text-muted-foreground text-sm">No API keys created yet.</p>
            </CardContent>
          </Card>
        </div>
      </ProGate>
    );
  }

  return (
    <div className="space-y-5 px-4 pt-6 sm:px-7">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">API Keys</h1>
          <p className="text-muted-foreground text-sm">
            Create and manage scoped tokens for server-to-server integrations.
          </p>
        </div>
        {!showApiKeyForm && (
          <Button size="sm" onClick={() => setShowApiKeyForm(true)}>
            <CirclePlus className="h-4 w-4" />
            New API Key
          </Button>
        )}
      </div>

      {/* New signing secret banner */}
      {newSecret && (
        <Card className="border-amber-500/40 bg-amber-500/5">
          <CardContent className="flex items-center justify-between py-4">
            <div className="space-y-1">
              <p className="text-sm font-medium">Signing Secret</p>
              <p className="text-muted-foreground text-xs">
                Copy this now — it won&apos;t be shown again.
              </p>
              <code className="block rounded bg-muted px-2 py-1 font-mono text-xs">
                {newSecret}
              </code>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={copySecret}>
                {copiedSecret ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setNewSecret(null)}>
                Dismiss
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {newApiKeyToken && (
        <Card className="border-sky-500/40 bg-sky-500/5">
          <CardContent className="flex items-center justify-between py-4">
            <div className="space-y-1">
              <p className="text-sm font-medium">API Key Token</p>
              <p className="text-muted-foreground text-xs">
                Copy this now — the raw token is only shown once.
              </p>
              <code className="block rounded bg-muted px-2 py-1 font-mono text-xs">
                {newApiKeyToken}
              </code>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={copyApiKeyToken}>
                {copiedApiKeyToken ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setNewApiKeyToken(null)}>
                Dismiss
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="space-y-4 py-6">

          {showApiKeyForm && (
            <div className="space-y-4 rounded-lg border border-border/60 p-4">
              <div className="space-y-2">
                <Label htmlFor="api-key-name">Name</Label>
                <Input
                  id="api-key-name"
                  placeholder="Production integration"
                  value={newApiKey.name}
                  onChange={(e) => setNewApiKey((prev) => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Scopes</Label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {API_KEY_SCOPES.map((scope) => (
                    <label
                      key={scope}
                      className="flex items-center gap-2 rounded-md border border-border/60 px-3 py-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={newApiKey.scopes.includes(scope)}
                        onChange={(e) => toggleApiKeyScope(scope, e.target.checked)}
                        className="rounded"
                      />
                      <span className="font-mono text-xs">{scope}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleCreateApiKey} disabled={creatingApiKey}>
                  {creatingApiKey && <Loader2 className="h-4 w-4 animate-spin" />}
                  Create API Key
                </Button>
                <Button variant="outline" onClick={() => setShowApiKeyForm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {apiKeys.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10">
              <KeyRound className="text-muted-foreground mb-3 h-10 w-10" />
              <p className="text-sm font-medium">No API keys created yet.</p>
              <p className="text-muted-foreground mt-1 max-w-sm text-center text-sm">
                Create an API key for server-to-server integrations with scoped access.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {apiKeys.map((apiKey) => (
                <div
                  key={apiKey.id}
                  className="flex items-start justify-between rounded-lg border border-border/60 px-4 py-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{apiKey.name}</span>
                      {apiKey.revokedAt ? (
                        <Badge variant="secondary">Revoked</Badge>
                      ) : (
                        <Badge variant="outline">Active</Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {apiKey.scopes.map((scope) => (
                        <Badge key={scope} variant="outline" className="font-mono text-[10px]">
                          {scope}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Created {formatDistanceToNow(new Date(apiKey.createdAt), { addSuffix: true })}
                      {apiKey.lastUsedAt
                        ? ` · last used ${formatDistanceToNow(new Date(apiKey.lastUsedAt), { addSuffix: true })}`
                        : ' · never used'}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={!!apiKey.revokedAt}
                    onClick={() => setDeleteApiKeyId(apiKey.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between pt-1">
        <div>
          <h2 className="text-lg font-semibold">Webhooks</h2>
          <p className="text-muted-foreground text-sm">
            Send booking events to your own endpoints in real time.
          </p>
        </div>
        <Button size="sm" onClick={() => setShowCreateForm(true)}>
          <CirclePlus className="h-4 w-4" />
          Add Endpoint
        </Button>
      </div>

      {/* Create form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">New Webhook Endpoint</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="webhook-url">Endpoint URL</Label>
              <Input
                id="webhook-url"
                placeholder="https://example.com/webhooks"
                value={newEndpoint.url}
                onChange={(e) => setNewEndpoint({ ...newEndpoint, url: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="webhook-desc">Description (optional)</Label>
              <Input
                id="webhook-desc"
                placeholder="Production webhook"
                value={newEndpoint.description}
                onChange={(e) => setNewEndpoint({ ...newEndpoint, description: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Events</Label>
              <div className="flex flex-wrap gap-2">
                {EVENT_TYPES.map((event) => (
                  <label key={event} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={newEndpoint.events.includes(event)}
                      onChange={(e) => {
                        setNewEndpoint({
                          ...newEndpoint,
                          events: e.target.checked
                            ? [...newEndpoint.events, event]
                            : newEndpoint.events.filter((ev) => ev !== event),
                        });
                      }}
                      className="rounded"
                    />
                    <code className="text-xs">{event}</code>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleCreate} disabled={creating}>
                {creating && <Loader2 className="h-4 w-4 animate-spin" />}
                Create
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Endpoints list */}
      {endpoints.length === 0 && !showCreateForm ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <Webhook className="text-muted-foreground mb-3 h-10 w-10" />
            <h3 className="mb-1 text-base font-semibold">No webhook endpoints</h3>
            <p className="text-muted-foreground mb-3 max-w-sm text-center text-sm">
              Add an endpoint to receive real-time notifications when bookings are created, cancelled, or rescheduled.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {endpoints.map((endpoint) => {
            const isExpanded = expandedEndpoint === endpoint.id;
            const glowColor = endpoint.isActive
              ? 'rgba(6, 182, 212, 0.22)'
              : 'rgba(139, 92, 246, 0.14)';
            const gradient = endpoint.isActive
              ? 'from-cyan-500/14 via-cyan-400/6 to-transparent'
              : 'from-violet-500/10 via-violet-400/4 to-transparent';
            return (
              <div
                key={endpoint.id}
                className="relative overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 shadow-md dark:bg-white/[0.015]"
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-80"
                  style={{
                    background: `radial-gradient(70% 72% at 0% 0%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 42%, transparent 78%), radial-gradient(58% 68% at 100% 0%, ${glowColor} 0%, transparent 76%)`,
                  }}
                />
                <div className={`pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,var(--tw-gradient-stops))] ${gradient}`} />
                <div className="relative">
                  {/* Endpoint header */}
                  <div className="flex items-center gap-3 p-4">
                    <button
                      type="button"
                      className="shrink-0"
                      onClick={() =>
                        setExpandedEndpoint(isExpanded ? null : endpoint.id)
                      }
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <code className="truncate text-sm font-medium">{endpoint.url}</code>
                        <Badge variant={endpoint.isActive ? 'default' : 'secondary'} className="shrink-0">
                          {endpoint.isActive ? 'Active' : 'Disabled'}
                        </Badge>
                        {endpoint.lastErrorAt && !endpoint.lastDeliveredAt && (
                          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-500" />
                        )}
                      </div>
                      {endpoint.description && (
                        <p className="text-muted-foreground text-xs mt-0.5">{endpoint.description}</p>
                      )}
                      <div className="mt-1 flex flex-wrap gap-1">
                        {endpoint.events.map((event) => (
                          <Badge key={event} variant="outline" className="text-[10px] px-1.5 py-0">
                            {event}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSendTest(endpoint.id)}
                        disabled={!endpoint.isActive || testingEndpointId === endpoint.id}
                        title="Send a synthetic booking.created event to this endpoint"
                      >
                        {testingEndpointId === endpoint.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Zap className="h-3.5 w-3.5" />
                        )}
                        Test
                      </Button>
                      <Switch
                        checked={endpoint.isActive}
                        onCheckedChange={(checked) => handleToggleActive(endpoint.id, checked)}
                      />
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-destructive"
                        onClick={() => setDeleteId(endpoint.id)}
                        aria-label="Delete endpoint"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Delivery history */}
                  {isExpanded && (
                    <div className="border-t">
                      <div className="px-4 py-2 text-xs font-medium text-muted-foreground">
                        Recent Deliveries
                      </div>
                      {endpoint.deliveries.length === 0 ? (
                        <div className="px-4 pb-4 text-sm text-muted-foreground">
                          No deliveries yet
                        </div>
                      ) : (
                        <div className="divide-y">
                          {endpoint.deliveries.map((delivery) => (
                            <div
                              key={delivery.id}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm"
                            >
                              <DeliveryStatusIcon status={delivery.status} />
                              <code className="text-xs text-muted-foreground w-36 shrink-0">
                                {delivery.eventType}
                              </code>
                              <span className="text-muted-foreground text-xs">
                                {delivery.responseStatus
                                  ? `${delivery.responseStatus}`
                                  : delivery.error
                                    ? 'Error'
                                    : '—'}
                              </span>
                              {delivery.durationMs != null && (
                                <span className="text-muted-foreground text-xs">
                                  {delivery.durationMs}ms
                                </span>
                              )}
                              <span className="ml-auto text-muted-foreground text-xs">
                                {formatDistanceToNow(new Date(delivery.createdAt), {
                                  addSuffix: true,
                                })}
                              </span>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-6 w-6"
                                disabled={retryingDeliveryId === delivery.id}
                                onClick={() => handleRetryDelivery(delivery.id)}
                                title="Retry delivery"
                                aria-label="Retry delivery"
                              >
                                {retryingDeliveryId === delivery.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <RotateCw className="h-3 w-3" />
                                )}
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete webhook endpoint?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this endpoint and all its delivery history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deleteApiKeyId} onOpenChange={() => setDeleteApiKeyId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revoke API key?</AlertDialogTitle>
            <AlertDialogDescription>
              This key will stop working immediately. Replace it anywhere you are currently using it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletingApiKey}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteApiKey}
              disabled={deletingApiKey}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deletingApiKey ? 'Revoking...' : 'Revoke'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function DeveloperPage() {
  return <DeveloperContent />;
}
