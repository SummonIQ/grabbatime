'use client';

import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

interface Suggestion {
  time: string;
  score: number;
  reason: string;
}

interface AiSuggestionsProps {
  meetingTypeId: string;
  date: string;
  availableTimes: string[];
  onSelect: (time: string) => void;
}

export function AiSuggestions({ meetingTypeId, date, availableTimes, onSelect }: AiSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);

  useEffect(() => {
    if (!meetingTypeId || !date) {
      setSuggestions([]);
      return;
    }

    const params = new URLSearchParams({ meetingTypeId, date });

    fetch(`/api/ai/suggestions?${params}`)
      .then((res) => {
        if (!res.ok) return { suggestions: [] };
        return res.json();
      })
      .then((data) => setSuggestions(data.suggestions ?? []))
      .catch(() => setSuggestions([]));
  }, [meetingTypeId, date]);

  const visibleSuggestions = suggestions.filter((suggestion) => availableTimes.includes(suggestion.time));

  if (visibleSuggestions.length === 0) return null;

  return (
    <div className="space-y-1.5">
      <div className="text-muted-foreground flex items-center gap-1 text-xs font-medium">
        <Sparkles className="h-3 w-3" />
        Suggested
      </div>
      <div className="flex flex-wrap gap-1.5">
        {visibleSuggestions.map((s) => (
          <button
            key={s.time}
            type="button"
            onClick={() => onSelect(s.time)}
            title={s.reason}
            className="bg-primary/5 hover:bg-primary/10 text-primary border-primary/20 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors"
          >
            <Sparkles className="h-3 w-3" />
            {s.time}
          </button>
        ))}
      </div>
    </div>
  );
}
