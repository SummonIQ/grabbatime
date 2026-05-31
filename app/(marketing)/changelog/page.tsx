import type { Metadata } from 'next';
import changelog from '@/data/changelog.json';
import {
  getEntryCategory,
  isMinorEntry,
  isBugEntry,
  type ChangelogEntry,
} from '@/lib/changelog-categories';

export const metadata: Metadata = {
  title: 'Changelog | GrabbaTime',
  description: 'See what\'s new in GrabbaTime.',
};

type ChangelogDay = {
  date: string;
  entries: ChangelogEntry[];
};

function EntryIllustration({
  Icon,
  iconClass,
}: {
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean }>;
  iconClass: string;
}) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[inherit]">
      <div className="absolute inset-0 rounded-[inherit] bg-white/[0.015] shadow-[inset_0_1px_0_rgba(255,255,255,0.035)]" />
      <div className="absolute left-1/2 top-1/2 h-[1.5rem] w-[1.5rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.035] blur-[12px]" />
      <Icon
        aria-hidden
        strokeWidth={1.95}
        className={`absolute left-1/2 top-1/2 h-[0.9rem] w-[0.9rem] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_10px_24px_rgba(15,23,42,0.38)] ${iconClass}`}
      />
    </div>
  );
}

function MajorEntry({ entry, isFirst }: { entry: ChangelogEntry; isFirst: boolean }) {
  const category = getEntryCategory(entry);
  return (
    <div
      className={
        isFirst
          ? 'relative overflow-hidden px-5 py-4'
          : 'relative overflow-hidden border-t border-border/45 px-5 py-4'
      }
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-28 w-48"
        style={{
          background: `radial-gradient(ellipse at top left, ${category.glow} 0%, transparent 78%)`,
        }}
      />
      <div className="relative flex items-start gap-3.5">
        <div
          className={`relative mt-0.5 flex h-[2.3rem] w-[2.3rem] shrink-0 items-center justify-center overflow-hidden rounded-[0.72rem] border shadow-[inset_0_1px_0_rgba(255,255,255,0.03),0_10px_24px_rgba(2,6,23,0.18)] ${category.iconTileClass}`}
        >
          <EntryIllustration Icon={category.icon} iconClass={category.iconClass} />
        </div>
        <div className="min-w-0 flex-1 pt-0.5">
          <div className="mb-0.5">
            <h3 className="pt-0.5 text-[0.96rem] font-semibold">{entry.title}</h3>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed">{entry.description}</p>
          <div className="mt-2">
            <span
              className={`inline-flex rounded-full border px-2 py-[0.22rem] text-[8px] font-semibold uppercase tracking-[0.17em] backdrop-blur-sm ${category.badgeClass}`}
            >
              {category.label}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function CompactSection({
  title,
  entries,
  hasContentAbove,
}: {
  title: string;
  entries: ChangelogEntry[];
  hasContentAbove: boolean;
}) {
  if (entries.length === 0) return null;
  return (
    <div
      className={
        hasContentAbove
          ? 'border-t border-border/45 bg-white/[0.015] px-5 py-3'
          : 'bg-white/[0.015] px-5 py-3'
      }
    >
      <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        {title}
      </div>
      <ul className="list-disc space-y-1.5 pl-4 marker:text-foreground">
        {entries.map((entry, i) => {
          return (
            <li key={i} className="text-xs leading-snug">
              <div>
                <span className="text-foreground/88 font-medium">{entry.title}</span>
                <span className="text-muted-foreground"> — {entry.description}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function ChangelogPage() {
  const days = changelog as ChangelogDay[];

  return (
    <div className="container mx-auto max-w-6xl px-6 py-20">
      <h1 className="mb-2 text-3xl font-bold">Changelog</h1>
      <p className="text-muted-foreground mb-12 text-lg">
        New features, improvements, and fixes.
      </p>

      <div className="space-y-12">
        {days.map((day) => {
          const major = day.entries.filter((e) => !isMinorEntry(e));
          const minor = day.entries.filter((e) => isMinorEntry(e));

          const fixes = minor.filter(isBugEntry);
          const other = minor.filter((e) => !isBugEntry(e));
          return (
            <div key={day.date}>
              <time className="text-foreground/62 mb-5 block text-lg font-semibold tracking-tight">
                {new Date(day.date + 'T00:00:00').toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </time>
              <div className="rounded-2xl bg-[linear-gradient(135deg,rgba(56,189,248,0.42)_0%,rgba(37,99,235,0.36)_14%,rgba(59,130,246,0.34)_26%,rgba(99,102,241,0.32)_40%,rgba(124,58,237,0.31)_54%,rgba(147,51,234,0.32)_68%,rgba(168,85,247,0.33)_82%,rgba(217,70,239,0.38)_100%)] p-px">
                <div className="bg-background/92 overflow-hidden rounded-[calc(1rem-1px)] backdrop-blur-sm">
                  {major.map((entry, i) => (
                    <MajorEntry key={`major-${i}`} entry={entry} isFirst={i === 0} />
                  ))}
                  <CompactSection
                    title="Fixes"
                    entries={fixes}
                    hasContentAbove={major.length > 0}
                  />
                  <CompactSection
                    title="Other"
                    entries={other}
                    hasContentAbove={major.length > 0 || fixes.length > 0}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
