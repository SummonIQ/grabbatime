#!/usr/bin/env node

/**
 * AI-powered changelog generator.
 * Runs after each commit. Analyzes the diff and adds user-friendly
 * changelog entries if the changes are significant enough.
 *
 * Usage: node scripts/generate-changelog.mjs
 * Requires: OPENAI_API_KEY in .env
 */

import { execSync } from 'child_process';
import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const CHANGELOG_PATH = resolve(ROOT, 'data/changelog.json');

// Load .env manually (no dotenv dependency needed)
function loadEnv() {
  try {
    const envContent = readFileSync(resolve(ROOT, '.env'), 'utf-8');
    for (const line of envContent.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[key]) process.env[key] = val;
    }
  } catch {
    // .env might not exist
  }
  // Also try .env.local
  try {
    const envContent = readFileSync(resolve(ROOT, '.env.local'), 'utf-8');
    for (const line of envContent.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[key]) process.env[key] = val;
    }
  } catch {
    // ignore
  }
}

loadEnv();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_API_KEY) {
  console.log('No OPENAI_API_KEY found, skipping changelog generation.');
  process.exit(0);
}

function getLastCommitInfo() {
  const message = execSync('git log -1 --pretty=%B', { cwd: ROOT, encoding: 'utf-8' }).trim();
  const diff = execSync('git diff HEAD~1 HEAD --stat --no-color', { cwd: ROOT, encoding: 'utf-8' }).trim();
  const diffContent = execSync('git diff HEAD~1 HEAD --no-color -- "*.tsx" "*.ts" "*.json" "*.css" | head -500', {
    cwd: ROOT,
    encoding: 'utf-8',
    maxBuffer: 1024 * 1024,
  }).trim();
  return { message, diff, diffContent };
}

async function generateEntry(commitInfo) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.3,
      messages: [
        {
          role: 'system',
          content: `You analyze git commits for a scheduling app called GrabbaTime and decide if they warrant a changelog entry visible to end users of the booking product.

The audience is people who USE GrabbaTime to accept bookings. They care about:
- New things they can now do in the product
- Bugs they may have hit that are fixed
- Behavior changes they would notice

They do NOT care about marketing copy, SEO tweaks, feature gating documentation, internal refactors, changelog formatting, category colors, style touch-ups, or anything a non-technical end user wouldn't distinguish from "nothing changed".

STRICT rules — ALWAYS return worthy=false if the commit is ONLY:
- Marketing page copy, pricing page copy, feature descriptions, hero text, SEO metadata, JSON-LD, keywords, canonical URLs
- Feature gating corrections where the CODE already gated correctly and only the marketing copy was wrong
- Changelog generator changes, changelog page rendering changes, category/taxonomy changes
- Refactors, shared module extraction, dev tooling, test changes, dependency updates, CI/config
- Visual refreshes on internal or marketing pages with no new functionality
- Icon swaps, label padding, nudging elements by a few pixels
- Type-only changes, Prisma schema column additions with no UI consequence yet

NEVER write entries like:
- "Upgrade to Pro for X" (this is a gating doc, not a feature)
- "Webhooks now Pro feature" (correcting marketing is not a user change)
- "SEO improvements", "Marketing refresh", "Updated metadata"
- "Enhanced X display", "Improved Y consistency", "Updated card styles"
- "Better icon alignment", "Tweaked nav spacing"
- "Updated integration status cards", "New design for connection status"
- "Updated ... cards", "Redesigned ... cards", "New card style for ..."
- "Notify users on ..." (generic toast additions are not features)
- "Return to X after Y" (routing fixes that only the person who hit it knew were broken)
- Anything that is "we changed how this LOOKS" or "we changed where a button GOES"
- "Implement Upstash Redis", "Use Redis for X", "Switch from memory to ..."
- ANY infrastructure / scaling / caching / pub-sub / storage backend change
- "Enhance accessibility", "Add aria-labels", "Improve screen reader support"
- ANY a11y / WCAG / focus ring / keyboard nav improvement (users don't read release notes about this)
- "Add tests", "Improve test coverage", "Fix flaky test"
- "Refactor X into shared module", "Extract ... helper"
- "Add type to ...", "Rename field to ..."

If the commit only includes visual/styling changes, card/layout changes, component refactors, routing polish, or feature-gating marketing corrections — return worthy=false. No exceptions.

GOOD entries describe what a user can DO or what problem is GONE:
- "Archive meeting types safely" (new capability)
- "Search and filter bookings" (new capability)
- "Bulk cancel matching bookings" (new capability)
- "Fix duplicate Stripe subscriptions" (real bug users hit)
- "Manage link survives host reschedules" (behavior change users noticed)

Format per entry:
- title: 3-7 words, action-oriented, concrete
- description: 1 sentence, user-visible benefit, no jargon
- size: "major" for a new feature/significant behavior change, "minor" for bug fixes or small improvements
- Bug fixes (fix/prevent/resolve/hydration/crash) are ALWAYS "minor"

Return JSON: { "worthy": boolean, "entries": [{ "title": "...", "description": "...", "size": "major" | "minor" }] }
If the commit is not user-facing, return { "worthy": false, "entries": [] }. Returning worthy=false is the RIGHT answer most of the time. Err on the side of NOT generating an entry.
Maximum 3 entries per commit.`,
        },
        {
          role: 'user',
          content: `Commit message: ${commitInfo.message}\n\nFiles changed:\n${commitInfo.diff}\n\nDiff (truncated):\n${commitInfo.diffContent.slice(0, 3000)}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    console.error('OpenAI API error:', response.status, await response.text());
    return null;
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) return null;

  try {
    // Extract JSON from potential markdown code blocks
    const jsonStr = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(jsonStr);
  } catch {
    console.error('Failed to parse AI response:', content);
    return null;
  }
}

function loadChangelog() {
  try {
    return JSON.parse(readFileSync(CHANGELOG_PATH, 'utf-8'));
  } catch {
    return [];
  }
}

function saveChangelog(changelog) {
  writeFileSync(CHANGELOG_PATH, JSON.stringify(changelog, null, 2) + '\n');
}

async function main() {
  let commitInfo;
  try {
    commitInfo = getLastCommitInfo();
  } catch {
    console.log('Could not get commit info (maybe first commit?), skipping.');
    process.exit(0);
  }

  console.log('Analyzing commit for changelog...');
  const result = await generateEntry(commitInfo);

  if (!result || !result.worthy || !result.entries?.length) {
    console.log('Commit not significant enough for changelog.');
    return;
  }

  const today = new Date().toISOString().split('T')[0];
  const changelog = loadChangelog();

  // Find or create today's entry
  let todayEntry = changelog.find((d) => d.date === today);
  if (!todayEntry) {
    todayEntry = { date: today, entries: [] };
    changelog.unshift(todayEntry);
  }

  // Add new entries, avoiding duplicates by title
  const existingTitles = new Set(todayEntry.entries.map((e) => e.title.toLowerCase()));
  let added = 0;
  for (const entry of result.entries) {
    if (!existingTitles.has(entry.title.toLowerCase())) {
      todayEntry.entries.push(entry);
      added++;
      console.log(`  Added: ${entry.title}`);
    }
  }

  if (added > 0) {
    saveChangelog(changelog);
    console.log(`Added ${added} changelog entries for ${today}.`);
  } else {
    console.log('All entries already exist, skipping.');
  }
}

main().catch((err) => {
  console.error('Changelog generation failed:', err);
  process.exit(0); // Don't block commits on failure
});
