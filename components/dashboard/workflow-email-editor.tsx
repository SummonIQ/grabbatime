'use client';

import { useMemo, useRef, useState } from 'react';
import { Eye, Code2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

interface WorkflowEmailEditorProps {
  index: number;
  config: Record<string, string>;
  onChange: (config: Record<string, string>) => void;
}

const VARIABLES: { token: string; label: string; example: string }[] = [
  { token: '{{guestName}}', label: 'Guest name', example: 'Jane Cooper' },
  { token: '{{guestEmail}}', label: 'Guest email', example: 'jane@example.com' },
  { token: '{{meetingType}}', label: 'Meeting type', example: 'Intro call' },
  { token: '{{startTime}}', label: 'Start time', example: 'Tue, Apr 14 at 2:00 PM EDT' },
  { token: '{{endTime}}', label: 'End time', example: 'Tue, Apr 14 at 2:30 PM EDT' },
  { token: '{{duration}}', label: 'Duration', example: '30 min' },
  { token: '{{timezone}}', label: 'Timezone', example: 'America/New_York' },
  { token: '{{guestNotes}}', label: 'Guest notes', example: 'Looking forward to it!' },
];

const EXAMPLE_VALUES: Record<string, string> = Object.fromEntries(
  VARIABLES.map((v) => [v.token, v.example])
);

function renderTemplate(template: string): string {
  let out = template;
  for (const [token, value] of Object.entries(EXAMPLE_VALUES)) {
    out = out.split(token).join(value);
  }
  return out;
}

export function WorkflowEmailEditor({ index, config, onChange }: WorkflowEmailEditorProps) {
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const [activeField, setActiveField] = useState<'subject' | 'body'>('body');
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');

  const subject = config.subject ?? '';
  const body = config.body ?? '';

  const insertToken = (token: string) => {
    if (activeField === 'subject') {
      onChange({ ...config, subject: (subject || '') + token });
      return;
    }
    const el = bodyRef.current;
    if (!el) {
      onChange({ ...config, body: (body || '') + token });
      return;
    }
    const start = el.selectionStart ?? body.length;
    const end = el.selectionEnd ?? body.length;
    const next = body.slice(0, start) + token + body.slice(end);
    onChange({ ...config, body: next });
    // Move caret to after the inserted token on next render
    requestAnimationFrame(() => {
      if (bodyRef.current) {
        bodyRef.current.focus();
        const caret = start + token.length;
        bodyRef.current.setSelectionRange(caret, caret);
      }
    });
  };

  const previewSubject = useMemo(() => renderTemplate(subject), [subject]);
  const previewBody = useMemo(() => renderTemplate(body), [body]);

  return (
    <div className="space-y-3">
      <div>
        <Label htmlFor={`action-${index}-to`}>To</Label>
        <Input
          id={`action-${index}-to`}
          placeholder="{{guestEmail}}"
          value={config.to ?? ''}
          onChange={(e) => onChange({ ...config, to: e.target.value })}
        />
      </div>

      <div>
        <Label htmlFor={`action-${index}-subject`}>Subject</Label>
        <Input
          id={`action-${index}-subject`}
          placeholder="Your booking with {{guestName}}"
          value={subject}
          onFocus={() => setActiveField('subject')}
          onChange={(e) => onChange({ ...config, subject: e.target.value })}
        />
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <Label htmlFor={`action-${index}-body`}>Body (HTML)</Label>
          <div className="flex items-center gap-1 rounded-md border border-border/60 bg-muted/30 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setMode('edit')}
              className={`flex items-center gap-1 rounded px-2 py-0.5 transition-colors ${
                mode === 'edit'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Code2 className="h-3 w-3" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => setMode('preview')}
              className={`flex items-center gap-1 rounded px-2 py-0.5 transition-colors ${
                mode === 'preview'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Eye className="h-3 w-3" />
              Preview
            </button>
          </div>
        </div>

        {mode === 'edit' ? (
          <textarea
            ref={bodyRef}
            id={`action-${index}-body`}
            className="flex min-h-[140px] w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            placeholder="<p>Hello {{guestName}}, your {{meetingType}} is confirmed for {{startTime}}.</p>"
            value={body}
            onFocus={() => setActiveField('body')}
            onChange={(e) => onChange({ ...config, body: e.target.value })}
          />
        ) : (
          <div className="rounded-md border border-border/60 bg-background">
            <div className="border-b border-border/40 bg-muted/30 px-4 py-2 text-xs">
              <div className="text-muted-foreground">Subject</div>
              <div className="font-medium">{previewSubject || <span className="italic text-muted-foreground">(empty)</span>}</div>
            </div>
            <div
              className="prose prose-sm max-w-none px-4 py-3 text-sm dark:prose-invert"
              // eslint-disable-next-line react/no-danger
              dangerouslySetInnerHTML={{ __html: previewBody || '<p class="text-muted-foreground italic">(empty)</p>' }}
            />
          </div>
        )}
      </div>

      <div>
        <div className="text-muted-foreground mb-1.5 text-[11px] font-medium uppercase tracking-wider">
          Insert variable
        </div>
        <div className="flex flex-wrap gap-1.5">
          {VARIABLES.map((v) => (
            <Button
              key={v.token}
              type="button"
              size="sm"
              variant="outline"
              className="h-6 px-2 font-mono text-[10px]"
              onClick={() => insertToken(v.token)}
              title={`${v.label} — ${v.example}`}
            >
              {v.token}
            </Button>
          ))}
        </div>
        <p className="text-muted-foreground mt-1.5 text-[10px]">
          Clicks insert into the{' '}
          {activeField === 'subject' ? <strong>subject</strong> : <strong>body</strong>} at the
          cursor. Preview shows sample values.
        </p>
      </div>
    </div>
  );
}
