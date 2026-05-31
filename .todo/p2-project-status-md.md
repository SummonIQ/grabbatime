## P2 — Documentation site completeness

## Description:
Also reconcile repo status docs (several claim “complete” while key pages still use mock data):


- Make `PROJECT_STATUS.md` truthful: call out what is implemented vs mocked, and point readers to the real backlog instead of vague placeholders.
- Remove any “complete” claims that are still backed by mock data or unbuilt features.
- Add explicit links to the canonical tracker so contributors know where to work.

Tasks:

## Acceptance Criteria:
- [ ] Audit current state vs doc:
- [ ] Fix accuracy:
- [ ] Update statuses to reflect reality (call out mocks, blocked items, and completed items accurately)
- [ ] Rewrite any “complete” claims that still rely on mock data/placeholders to make them accurate.
- [ ] Point to source of truth:
- [ ] If some items moved to another tracker, note that explicitly
- [ ] Make it maintainable:
- [ ] Add a “How to update this doc” note (e.g., include guidance on when to update this doc (after releases/major feature changes))
- [ ] No sections claim features are complete while they remain mocked and unbuilt.
- [ ] Readers know where the canonical backlog lives and how to keep the status doc current
