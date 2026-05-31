'use client';

import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Users } from 'lucide-react';
import { isBetaFeatureOptedIn, setBetaFeatureOptedIn } from '@/lib/beta';

export function BetaSettings() {
  const [teamsEnabled, setTeamsEnabled] = useState(() => isBetaFeatureOptedIn('teams'));

  const handleTeamsToggle = (enabled: boolean) => {
    setTeamsEnabled(enabled);
    setBetaFeatureOptedIn('teams', enabled);
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between rounded-xl border p-4">
        <div className="flex items-center gap-4">
          <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-lg">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <Label htmlFor="beta-teams" className="text-sm font-medium">
                Teams
              </Label>
              <Badge variant="secondary">Coming Soon</Badge>
            </div>
            <p className="text-muted-foreground text-sm">
              Enable team management, shared availability, and admin controls.
            </p>
          </div>
        </div>
        <Switch
          id="beta-teams"
          checked={teamsEnabled}
          onCheckedChange={handleTeamsToggle}
        />
      </div>
    </div>
  );
}
