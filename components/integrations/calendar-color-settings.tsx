'use client';

import { useEffect, useState } from 'react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  CALENDAR_COLOR_STORAGE_KEY,
  type CalendarColorPreferences,
} from '@/lib/calendar-colors';

type AccountColorOption = {
  id: string;
  label: string;
  storageKey: string;
  defaultColor: string;
  description?: string;
};

type Props = {
  accounts: AccountColorOption[];
};

export function CalendarColorSettings({ accounts }: Props) {
  const [prefs, setPrefs] = useState<CalendarColorPreferences>({});

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CALENDAR_COLOR_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as CalendarColorPreferences;
      setPrefs(parsed);
    } catch {
      // Ignore malformed local settings.
    }
  }, []);

  const updatePreference = (storageKey: string, color: string) => {
    const next = { ...prefs, [storageKey]: color };
    setPrefs(next);
    window.localStorage.setItem(CALENDAR_COLOR_STORAGE_KEY, JSON.stringify(next));
  };

  const resetPreference = (storageKey: string) => {
    const next = { ...prefs };
    delete next[storageKey];
    setPrefs(next);
    window.localStorage.setItem(CALENDAR_COLOR_STORAGE_KEY, JSON.stringify(next));
  };

  if (accounts.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Event Colors</CardTitle>
        <CardDescription>
          Pick a color for each connected account. These colors are used on your dashboard
          calendar in this browser.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {accounts.map((account) => {
          const color = prefs[account.storageKey] || account.defaultColor;
          const isDefault = !prefs[account.storageKey];

          return (
            <div
              key={account.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{account.label}</div>
                {account.description ? (
                  <div className="text-muted-foreground truncate text-xs">{account.description}</div>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <label
                  className="flex h-9 w-12 cursor-pointer items-center justify-center rounded-md border"
                  style={{ backgroundColor: color }}
                >
                  <input
                    type="color"
                    className="sr-only"
                    value={color}
                    onChange={(e) => updatePreference(account.storageKey, e.target.value)}
                    aria-label={`Choose event color for ${account.label}`}
                  />
                </label>
                <div className="w-20 text-right font-mono text-xs uppercase text-muted-foreground">
                  {color}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => resetPreference(account.storageKey)}
                  disabled={isDefault}
                >
                  Reset
                </Button>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
