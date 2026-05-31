'use client';

import { useState, useTransition } from 'react';
import { Brain, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import {
  aiSuggestionPromptSuggestions,
  type AiSuggestionPreferences,
} from '@/lib/ai-suggestion-preferences';

interface Props {
  initialPreferences: AiSuggestionPreferences;
}

type BooleanPreferenceKey = Exclude<keyof AiSuggestionPreferences, 'customInstructions'>;

const preferenceRows: Array<{
  key: BooleanPreferenceKey;
  label: string;
  description: string;
}> = [
  {
    key: 'avoidBackToBack',
    label: 'Avoid back-to-back meetings',
    description: 'Down-rank suggested times that sit right next to another booking on the same day.',
  },
  {
    key: 'keepMorningsClear',
    label: 'Keep mornings clear',
    description: 'Steer suggestions away from the first half of the day when there are other options.',
  },
  {
    key: 'keepAfternoonsClear',
    label: 'Keep afternoons clear',
    description: 'Push suggested times toward the morning instead of filling the back half of the day.',
  },
  {
    key: 'preferEarlierHours',
    label: 'Prefer earlier hours',
    description: 'Bias suggestions toward earlier bookable times when your historical patterns are close.',
  },
  {
    key: 'preferLaterHours',
    label: 'Prefer later hours',
    description: 'Bias suggestions toward later bookable times when your historical patterns are close.',
  },
];

export function AiSuggestionPreferencesForm({ initialPreferences }: Props) {
  const [preferences, setPreferences] = useState(initialPreferences);
  const [isPending, startTransition] = useTransition();

  const setPreference = (key: keyof AiSuggestionPreferences, value: boolean) => {
    setPreferences((current) => ({ ...current, [key]: value }));
  };

  const applySuggestion = (suggestion: string) => {
    setPreferences((current) => {
      const currentText = current.customInstructions.trim();
      if (!currentText) {
        return { ...current, customInstructions: suggestion };
      }

      if (currentText.toLowerCase().includes(suggestion.toLowerCase())) {
        return current;
      }

      return {
        ...current,
        customInstructions: `${currentText}\n${suggestion}`,
      };
    });
  };

  const handleSave = () => {
    startTransition(async () => {
      try {
        const response = await fetch('/api/user/ai-suggestion-preferences', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(preferences),
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(data?.error || 'Failed to save AI preferences');
        }

        setPreferences(data.preferences ?? preferences);
        toast.success('AI scheduling preferences saved');
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Failed to save AI preferences');
      }
    });
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border/50 p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-300">
            <Brain className="h-4.5 w-4.5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-medium">How suggestions should behave</h3>
            <p className="text-muted-foreground max-w-2xl text-sm">
              These settings shape which times get surfaced first on your booking pages when AI suggestions
              are available. They guide ranking, not availability itself.
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border/60">
        {preferenceRows.map((row, index) => (
          <div key={row.key}>
            <div className="flex items-start justify-between gap-4 p-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{row.label}</span>
                  {(row.key === 'preferEarlierHours' || row.key === 'preferLaterHours') && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-violet-500/20 bg-violet-500/10 px-2 py-0.5 text-[10px] font-medium text-violet-300">
                      <Sparkles className="h-2.5 w-2.5" />
                      Preference
                    </span>
                  )}
                </div>
                <p className="text-muted-foreground max-w-xl text-sm">{row.description}</p>
              </div>
              <Switch
                checked={preferences[row.key]}
                onCheckedChange={(checked) => setPreference(row.key, checked)}
                disabled={isPending}
              />
            </div>
            {index < preferenceRows.length - 1 && <Separator className="bg-border" />}
          </div>
        ))}
      </div>

      <div className="space-y-3 rounded-xl border border-border/60 p-4">
        <div className="space-y-1">
          <h4 className="text-sm font-medium">Suggested instructions</h4>
          <p className="text-muted-foreground text-sm">
            Start from one of these, then edit the details however you want.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {aiSuggestionPromptSuggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => applySuggestion(suggestion)}
              className="rounded-full border border-violet-500/20 bg-violet-500/8 px-3 py-1.5 text-xs font-medium text-violet-200 transition-colors hover:bg-violet-500/14"
              disabled={isPending}
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-border/60 p-4">
        <div className="space-y-1">
          <h4 className="text-sm font-medium">Custom scheduling instructions</h4>
          <p className="text-muted-foreground text-sm">
            Write your own preferences in plain language. These are host-side rules for ranking suggestions,
            not something guests see.
          </p>
        </div>
        <Textarea
          value={preferences.customInstructions}
          onChange={(event) =>
            setPreferences((current) => ({
              ...current,
              customInstructions: event.target.value,
            }))
          }
          disabled={isPending}
          rows={5}
          maxLength={500}
          placeholder="Examples: Keep Fridays light. Avoid booking over lunch. Prefer Tue-Thu afternoons for longer meetings."
          className="resize-none"
        />
        <div className="text-muted-foreground text-right text-xs">
          {preferences.customInstructions.length}/500
        </div>
      </div>

      <Button size="sm" onClick={handleSave} disabled={isPending}>
        {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        Save AI Preferences
      </Button>
    </div>
  );
}
