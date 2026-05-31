'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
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
import { Globe, CirclePlus, Loader2, Trash2, RefreshCw, CheckCircle2, Clock, XCircle, Copy } from 'lucide-react';
import { ProGate } from '@/components/dashboard/pro-gate';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

interface CustomDomain {
  id: string;
  domain: string;
  status: string;
  verifiedAt: string | null;
  createdAt: string;
}

interface DomainConfigRecord {
  type: string;
  value: string;
}

interface DomainDetail {
  status: string;
  dns?: {
    ok: boolean;
    configured: boolean;
    error?: string;
    cnames?: DomainConfigRecord[];
  };
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'active') return <Badge className="bg-emerald-500/10 text-emerald-500 border-transparent"><CheckCircle2 className="mr-1 h-3 w-3" />Active</Badge>;
  if (status === 'failed') return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3" />Failed</Badge>;
  return <Badge variant="secondary"><Clock className="mr-1 h-3 w-3" />Pending</Badge>;
}

export function DomainsContent() {
  const [domains, setDomains] = useState<CustomDomain[]>([]);
  const [domainDetails, setDomainDetails] = useState<Record<string, DomainDetail>>({});
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [newDomain, setNewDomain] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [verifying, setVerifying] = useState<string | null>(null);
  const [needsUpgrade, setNeedsUpgrade] = useState(false);

  const fetchDomains = async () => {
    try {
      const res = await fetch('/api/user/domains');
      if (res.status === 403) {
        setNeedsUpgrade(true);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setDomains(data.data || []);
      }
    } catch {
      toast.error('Failed to load domains');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDomains(); }, []);

  const fetchDomainDetail = async (id: string) => {
    try {
      const res = await fetch(`/api/user/domains/${id}`);
      if (!res.ok) return;
      const data = await res.json();
      setDomainDetails((prev) => ({ ...prev, [id]: data.data }));
      setDomains((prev) =>
        prev.map((domain) =>
          domain.id === id ? { ...domain, status: data.data.status, verifiedAt: data.data.verifiedAt ?? domain.verifiedAt } : domain
        )
      );
    } catch {
      // Ignore auto-refresh failures and keep the last known state.
    }
  };

  useEffect(() => {
    const pendingDomainIds = domains.filter((domain) => domain.status !== 'active').map((domain) => domain.id);
    if (pendingDomainIds.length === 0) return;

    pendingDomainIds.forEach((id) => {
      if (!domainDetails[id]) {
        void fetchDomainDetail(id);
      }
    });

    const interval = setInterval(() => {
      pendingDomainIds.forEach((id) => {
        void fetchDomainDetail(id);
      });
    }, 15_000);

    return () => clearInterval(interval);
  }, [domainDetails, domains]);

  const handleAdd = async () => {
    if (!newDomain.trim()) return;
    setAdding(true);
    try {
      const res = await fetch('/api/user/domains', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: newDomain.trim() }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to add domain');
      }
      toast.success('Domain added — configure DNS to verify');
      setNewDomain('');
      fetchDomains();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to add domain');
    } finally {
      setAdding(false);
    }
  };

  const handleVerify = async (id: string) => {
    setVerifying(id);
    try {
      const res = await fetch(`/api/user/domains/${id}`);
      if (res.ok) {
        const data = await res.json();
        setDomainDetails((prev) => ({ ...prev, [id]: data.data }));
        setDomains((prev) => prev.map((d) => (d.id === id ? { ...d, status: data.data.status } : d)));
        if (data.data.status === 'active') {
          toast.success('Domain verified!');
        } else {
          toast.info(data.data.dns?.error || 'DNS not yet configured. Check your records and try again.');
        }
      }
    } catch {
      toast.error('Failed to verify domain');
    } finally {
      setVerifying(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/user/domains/${deleteId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      toast.success('Domain removed');
      setDomains((prev) => prev.filter((d) => d.id !== deleteId));
      setDomainDetails((prev) => {
        const next = { ...prev };
        delete next[deleteId];
        return next;
      });
    } catch {
      toast.error('Failed to remove domain');
    } finally {
      setDeleting(false);
      setDeleteId(null);
    }
  };

  const copyValue = async (value: string) => {
    await navigator.clipboard.writeText(value);
    toast.success('Copied');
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
      <ProGate feature="Custom Domains" description="Use your own branded URL for booking pages.">
        <div className="space-y-5 px-4 pt-6 sm:px-7">
          <div>
            <h1 className="text-base font-medium">Custom Domains</h1>
            <p className="text-sm text-muted-foreground">Use your own domain for booking pages</p>
          </div>
          <Card>
            <CardContent className="flex items-end gap-3 py-4">
              <div className="flex-1 space-y-1.5">
                <label className="text-sm font-medium">Domain</label>
                <Input placeholder="book.yourdomain.com" disabled />
              </div>
              <Button disabled><CirclePlus className="h-4 w-4" /> Add Domain</Button>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-10">
              <Globe className="text-muted-foreground mb-3 h-10 w-10" />
              <h3 className="mb-1 text-base font-semibold">No custom domains</h3>
              <p className="text-muted-foreground max-w-sm text-center text-sm">
                Add a custom domain to use your own URL for booking pages.
              </p>
            </CardContent>
          </Card>
        </div>
      </ProGate>
    );
  }

  return (
    <div className="space-y-5 px-4 pt-6 sm:px-7">
      <div>
        <h1 className="text-base font-medium">Custom Domains</h1>
        <p className="text-sm text-muted-foreground">Use your own domain for booking pages</p>
      </div>

      {/* Add domain */}
      <Card>
        <CardContent className="flex items-end gap-3 py-4">
          <div className="flex-1 space-y-1.5">
            <label className="text-sm font-medium">Domain</label>
            <Input
              placeholder="book.yourdomain.com"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            />
          </div>
          <Button onClick={handleAdd} disabled={adding || !newDomain.trim()}>
            {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <CirclePlus className="h-4 w-4" />}
            Add Domain
          </Button>
        </CardContent>
      </Card>

      {/* Domains list */}
      {domains.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <Globe className="text-muted-foreground mb-3 h-10 w-10" />
            <h3 className="mb-1 text-base font-semibold">No custom domains</h3>
            <p className="text-muted-foreground max-w-sm text-center text-sm">
              Add a custom domain to use your own URL for booking pages.
            </p>
          </CardContent>
        </Card>
      ) : (
        /* Domains list — stat-tile with emerald glow when active */
        <div className="space-y-3">
          {domains.map((domain) => {
            const detail = domainDetails[domain.id];
            const dnsRecords = detail?.dns?.cnames ?? [];
            const glowColor =
              domain.status === 'active'
                ? 'rgba(16, 185, 129, 0.22)'
                : domain.status === 'failed'
                  ? 'rgba(239, 68, 68, 0.18)'
                  : 'rgba(245, 158, 11, 0.18)';
            const gradient =
              domain.status === 'active'
                ? 'from-emerald-500/14 via-emerald-400/6 to-transparent'
                : domain.status === 'failed'
                  ? 'from-rose-500/12 via-rose-400/5 to-transparent'
                  : 'from-amber-500/12 via-amber-400/5 to-transparent';
            return (
              <div
                key={domain.id}
                className="relative overflow-hidden rounded-xl border-x-0 border-t border-t-slate-800 border-b border-b-slate-900 bg-white/30 shadow-md dark:bg-white/[0.015]"
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-80"
                  style={{
                    background: `radial-gradient(70% 72% at 0% 0%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 42%, transparent 78%), radial-gradient(58% 68% at 100% 0%, ${glowColor} 0%, transparent 76%)`,
                  }}
                />
                <div className={`pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,var(--tw-gradient-stops))] ${gradient}`} />
                <div className="relative p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                      <span className="text-base font-mono font-medium">{domain.domain}</span>
                      <StatusBadge status={domain.status} />
                    </div>
                    <div className="flex items-center gap-2">
                      {domain.status !== 'active' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleVerify(domain.id)}
                          disabled={verifying === domain.id}
                        >
                          {verifying === domain.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <RefreshCw className="h-3.5 w-3.5" />
                          )}
                          Verify DNS
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-destructive"
                        onClick={() => setDeleteId(domain.id)}
                        aria-label="Delete domain"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {domain.status !== 'active' && (
                    <div className="mt-3">
                      <div className="rounded-lg border border-border/40 bg-black/5 p-3 text-sm backdrop-blur-sm dark:bg-black/15">
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <div>
                            <p className="font-medium">DNS Configuration</p>
                            <p className="text-muted-foreground text-xs">
                              Add these records at your DNS provider, then recheck verification.
                            </p>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleVerify(domain.id)}
                            disabled={verifying === domain.id}
                          >
                            {verifying === domain.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <RefreshCw className="h-3.5 w-3.5" />
                            )}
                            Recheck
                          </Button>
                        </div>
                        {dnsRecords.length > 0 ? (
                          <div className="space-y-2">
                            {dnsRecords.map((record, index) => (
                              <div
                                key={`${record.type}-${record.value}-${index}`}
                                className="grid gap-2 rounded-md border border-border/40 bg-background/50 px-3 py-2 text-xs md:grid-cols-[80px_1fr_auto]"
                              >
                                <div>
                                  <span className="text-muted-foreground">Type</span>
                                  <div className="font-mono">{record.type}</div>
                                </div>
                                <div className="min-w-0">
                                  <span className="text-muted-foreground">Value</span>
                                  <div className="truncate font-mono">{record.value}</div>
                                </div>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-7 w-7"
                                  onClick={() => copyValue(record.value)}
                                  aria-label="Copy record value"
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="grid gap-2 rounded-md border border-border/40 bg-background/50 px-3 py-2 text-xs md:grid-cols-[80px_1fr_auto]">
                            <div>
                              <span className="text-muted-foreground">Type</span>
                              <div className="font-mono">CNAME</div>
                            </div>
                            <div className="min-w-0">
                              <span className="text-muted-foreground">Value</span>
                              <div className="truncate font-mono">cname.vercel-dns.com</div>
                            </div>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7"
                              onClick={() => copyValue('cname.vercel-dns.com')}
                              aria-label="Copy record value"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        )}
                        {detail?.dns?.error && (
                          <p className="mt-2 text-xs text-amber-400">{detail.dns.error}</p>
                        )}
                      </div>
                      <p className="text-muted-foreground text-xs mt-2">
                        Added {formatDistanceToNow(new Date(domain.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove custom domain?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the domain from your project. Booking pages will no longer be accessible at this domain.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? 'Removing...' : 'Remove'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function DomainsPage() {
  return <DomainsContent />;
}
