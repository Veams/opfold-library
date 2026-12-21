# Finding and Card Format

Reference for the `pr-code-review` skill: how to structure findings and render GitHub-postable `pr-comment` cards.

### Finding format
```text
(Rest of the finding format remains the same...)
```

---

## Finding format

Every finding should contain review metadata plus a GitHub-postable comment card.

### Review metadata

Every finding should capture:

- reviewer
- supporting reviewers (if multiple reviewers found the same issue)
- category
- severity
- file
- line or area
- title
- evidence
- why it matters
- recommendation
- confidence

### Severity levels

Use these levels. Pick the highest level whose condition applies.

| Level | Condition | Examples |
|---|---|---|
| critical | A security problem, a loss of data, or an outage in production. | A secret in a log. A migration that deletes rows. |
| high | A defect or a cost that every user gets, or a defect that blocks the release. | A dependency that grows the entry chunk of every route. A broken main flow. |
| medium | A defect in one flow. A break of a strict persona rule. A feature that changes a shared component from outside. | A new custom hook when the persona forbids hooks. A feature rule that styles a shared component. |
| low | A break of a persona rule or a guideline with a local effect. | A raw element instead of the shared component. Sizes in `:root` properties. A UI text with a wrong word. |
| note | A small break of a convention, or a point for the reader. | A long modifier name. A test title that promises more than the test checks. |

- When a persona sets the severity of a rule, use that severity.
- A break of a rule has at least the severity `note`. The noise limit never removes it.
- Do not lower a severity because the fix is small. Do not lower it because an earlier review accepted the same pattern.

### Priority levels

Use these levels. The priority tells the author when to fix the finding.

| Level | Condition |
|---|---|
| must fix | The PR must not merge before the fix. |
| should fix | Fix the finding in this PR. |
| optional | A follow-up, or a decision of the author. |

A finding with the priority `must fix` makes the verdict `changes`. See `references/review-note-structure.md`.

### Confidence levels
Use:
- high
- medium
- low

### Categories
Use one of:
- correctness
- architecture
- maintainability
- complexity
- performance
- security
- accessibility
- testing
- developer-experience
- documentation
- consistency

### PR comment card requirement

Every actionable file-specific finding must include a fenced `pr-comment` block in this exact shape so the plugin PR Reviews can render it as a card and post it to GitHub later:

~~~~text
~~~pr-comment
repo: owner/repo
pr: 123
kind: review
id: 1
title: Short title of the finding
severity: medium
priority: must fix
category: correctness
confidence: high
author: Reviewer Name
path: path/to/file.ts
line: 42
side: RIGHT
---
Direct, GitHub-ready review comment body.
```suggestion
replacement();
```
---
@@ -1,3 +1,3 @@
 context diff hunk
~~~
~~~~

Rules:
- use `kind: review` for diff comments tied to `path` and `line`
- use `kind: issue` for general PR comments that should be posted to the PR conversation instead of a diff line
- keep the comment body ready to post as-is to GitHub; do not rely on extra prose outside the block to make it understandable
- keep the comment body short, precise, and actionable
- write the body like a human reviewer talking to the author, not like a detached report
- **you MUST read `references/card-comment-style.md` before drafting any comment body** — it is a required precondition, not an optional reference
- prefer one clear action or question in natural language, ideally within the first sentence
- opener-led phrasing is encouraged when it sounds natural, for example `Why not use...`, `Can we move...`, `I think we could...`, or `I would just...`
- prefer short reviewer voice over explanatory report voice; after the action, keep the evidence and the effect in at most two sentences

#### Inline style examples (from card-comment-style.md)

Good — short, direct, one issue:
```text
Why not use `setErrors` + inline display here like `CreditEditForm` does? Shows a toast for the same validation, which makes the UX inconsistent.
```

```text
I would add tests for the `<1000` and `>=1000` paths here as well. This guard changes submission behavior and only one flow is covered right now.
```

Bad — report voice, too long:
```text
This change introduces an inconsistency in the validation approach between the leasing and credit forms. The current implementation should likely be revisited to align both patterns.
```

The card body carries only what GitHub needs: the action, then at most two sentences with the evidence and the effect. Do not write text above a card or between two cards. A text between two cards of one file splits the box of the file in the note.
- include a `suggestion` block only when the fix is small, concrete, and safe
- include the diff hunk in the second `---` section when available; it gives the card context in Obsidian, but it is not posted to GitHub
- if a finding is not tied to a specific file/line, do not force it into a fake card; keep it under `Risks` or `Open questions`
- `author` is the reviewer that found the issue; the card shows it, and the actual GitHub author will be the token owner used by the plugin
- `kind` is descriptive metadata for the note; the plugin decides whether to call the review-comment or issue-comment API based on whether `path` and `line` are present
- never leave `repo` or `pr` blank in a `pr-comment` block
- if the repository slug or PR number cannot be verified, do not emit postable `pr-comment` blocks; stop and report the blocker instead of inventing placeholders
- always emit `side` for line comments
- use `side: RIGHT` for comments about the current/new version of the file, including added lines and unchanged context shown on the current diff side
- use `side: LEFT` only when the finding is explicitly about removed code on the old diff side

### Card field rules

- `repo` must be `owner/name`
- `pr` must be the numeric pull request id
- `path` must match the GitHub diff path exactly
- `line` must point to the changed line on the current diff side
- `side` must be set explicitly for line comments so GitHub can anchor the comment correctly
- `id` is the number of the finding in the note, from 1
- `title` is the short title of the finding, in STE, without a period; the card shows it as its title
- `severity`, `priority`, `category`, and `confidence` use the levels above; the card shows the severity and the priority below its title
- `reviewers` lists the supporting reviewers when more than one reviewer found the issue
- `startLine`, `side`, `startSide`, and `commitId` may be included when multi-line comments or explicit commit pinning are needed
- omit optional fields instead of inventing values

### General PR comment rules

- when a finding is about untouched files, dead code outside the diff, or a broader design concern that cannot be anchored to a valid changed line, emit a general PR comment card instead of fabricating `path`/`line`
- general PR comment cards must still include verified `repo` and `pr`
- for general PR comment cards:
  - omit `path`, `line`, `side`, `startLine`, and `startSide`
  - mention the relevant file path or code area explicitly in the comment body
  - keep `kind: issue` so the note communicates that this is intended for the PR conversation thread

Example:

~~~~text
~~~pr-comment
repo: owner/repo
pr: 123
kind: issue
id: 7
title: The new footer depends on dead code in the legacy module
severity: low
priority: optional
category: architecture
confidence: medium
author: Principal Architect
---
The PR does not modify `src/legacy/footer.ts`, but the new composition continues to depend on dead code in that module. If we keep this as-is, the new footer path will inherit an obsolete dependency boundary. Consider removing the dead code in a follow-up or explain why it still has to exist.
~~~
~~~~

### Repository and PR resolution rules

- always carry one canonical `repository` value through the whole review note and reuse it for every `pr-comment` block
- always carry one canonical `pr_number` value through the whole review note and reuse it for every `pr-comment` block
- when reviewing a branch that is not tied to a PR, either:
  - ask the user whether they want a branch review note without postable comment cards, or
  - wait until the PR number is known
- never use example placeholders like `owner/repo` or `123` in an actual review note

---

## Good finding example

~~~~text
### `src/features/review/runReview.ts`

`runReview` resolves the reviewers, runs the review, and writes the note. A change of the note format thus changes the review flow.

~~~pr-comment
repo: owner/repo
pr: 123
kind: review
id: 3
title: One function resolves the reviewers, runs the review, and writes the note
severity: medium
priority: should fix
category: architecture
confidence: high
author: Principal Architect
path: src/features/review/runReview.ts
line: 87
side: RIGHT
---
Can we extract note persistence behind a dedicated boundary here? This flow currently resolves reviewers, executes the review, and writes the note in one place.
---
@@ -80,7 +80,9 @@
relevant diff hunk
~~~
~~~~

---

## Bad finding example

```text
This feels a bit messy. Maybe refactor later.
```

Do not write vague findings like this.

---

## Consolidation rules

After all persona reviews:
- merge exact duplicates
- keep the strongest evidence wording
- preserve reviewer attribution
- note when multiple reviewers independently found the same issue

When multiple reviewers report the same problem:
- combine into one finding
- add a `reviewers:` field to the card, with all supporting reviewers
