# Review Note Structure

Reference for the `pr-code-review` skill: the output note layout, frontmatter, section content rules, and note-writing rules.

## Output note

Write the final review into the reviews folder of the project: `reviews.path` in the answer of `opfold kit resolve project`. When the action "Review a pull request" of the plugin PR Reviews started the review, the note exists already. Write into that note, and do not create another note.

The view PR Reviews lists the notes of the folders in its setting "Review folders". When the reviews folder of the project is not in this setting, tell the user to add the folder.

The note is a briefing that the reader reads from the top to the bottom. The findings follow the briefing, sorted by file. The reference sections come last, in closed cards.

### Suggested file name
```text
pr-review-{branch-slug}.md
```

or, if IDs exist in the project:
```text
review-{id}.md
```

Place it in the relevant project folder according to project conventions.

When the plugin PR Reviews created the note, keep its file name, its folder, and its frontmatter. Add the values that are missing.

### Frontmatter
Include:
- title
- status
- date
- project
- branch
- base_branch
- pr_number
- reviewers
- repository
- worktree
- related_task (if known)
- related_jira (if known)
- tags (always with `pr-review`)

---

## Review note structure

The note contains these parts, in this order:

1. The block `pr-review` (the briefing)
2. How the change works
3. Risks
4. Findings by file: the `pr-comment` cards
5. The block `pr-actions`
6. More: one `pr-details` block for each of these parts:
   1. Acceptance criteria
   2. Files changed
   3. Open questions
   4. Details

Do not add a reviewer checklist section. The persona checklists are evaluated in full, but the note does not list them.

Do not add a section "Summary" or a table "Recommended Actions". The block `pr-review` holds the summary. Each card holds the priority of its finding.

---

## Review note content rules

### The block `pr-review`

Put the block directly below the H1 heading. The plugin PR Reviews shows the block as the briefing of the note: a line with the facts of the pull request, the verdict with its text, and the three answers. The first part holds the fields. The verdict text and the three answers follow, each after a line with `---`.

~~~~text
~~~pr-review
repo: owner/repo
pr: 123
verdict: changes
branch: feat/cart-discount
base: main
author: octocat
files: 16
additions: 1219
deletions: 68
critical: 0
high: 0
medium: 1
low: 3
note: 6
---
One or two sentences with the main reason of the verdict. Name the most important finding.
---
- **Why is this PR necessary?** One or two sentences. Name the ticket or the trigger.
- **What problem does it solve?** One or two sentences. Name the user or system effect.
- **Is there a cheaper alternative?** One or two sentences. Name the alternative and say whether it covers the problem.
~~~
~~~~

Rules:
- `repo` and `pr` are the verified `repository` and `pr_number` of the review.
- `branch`, `base`, `author`, `files`, `additions`, and `deletions` are the facts of the pull request. Take them from the section `## Pull request` of the prompt, or from `gh pr view --json headRefName,baseRefName,author,changedFiles,additions,deletions`. Leave out a field that you cannot verify.
- `verdict` is one of these values:
  - `changes`: a finding has the priority `must fix`.
  - `comment`: the review has findings, but no finding has the priority `must fix`.
  - `approve`: no finding needs a change before the merge.
- `critical`, `high`, `medium`, `low`, and `note` are the counts of the `pr-comment` cards of each severity. Write `0` for a severity without a card.
- The verdict text has one or two sentences. Name the finding by its number, for example "Finding 1".
- Write "No. <reason>" as the third answer when the PR is the simplest fit.
- Keep each of the three answers short. They come from the PR description, the linked ticket, and the diff. Do not repeat the findings here.
- The verdict is a recommendation. Do not approve the pull request.

Do not mention merge commits from `main` or the base branch, the merge base, or the branch sync state anywhere in the note.

### How the change works

This section is mandatory. It gives the reader the shape of the change before the risks and the findings.

Always include:
- **One Mermaid flow diagram of the changed area after the PR.** Show the end-to-end path: upstream producers → the changed code → downstream consumers. Name real packages, files, services, and endpoints in the node labels. Put the payload or contract detail on the edge labels (for example `"JSON doc + returnedDirectDebit"`).

Include when applicable:
- **A before/after diagram** when the PR moves, extracts, merges, or deletes code. Use two subgraphs (`Before #<pr>` / `After #<pr>`). Show what the PR unified and what it left out. Mark a leftover with a dotted edge and a finding reference (for example `-.->|"not unified (Finding 6)"|`).
- **A sequence diagram** when the PR changes an ordered interaction (request flows, worker steps, retries).
- **A table or Mermaid chart** (`pie`, `xychart-beta`) when a finding rests on counts or a distribution worth a visual. Prefer a plain Markdown table when the numbers are few.
- **The table "New units"** when the PR adds a state handler, a component or a brick, a storage key, or an exported helper. This table is mandatory in that case. It holds the result of the necessity check, one row for each new unit:

  | New unit | Existing owner of the concern | Result |
  |---|---|---|

  - **New unit**: the name of the unit, as inline code.
  - **Existing owner of the concern**: the existing unit that the review found, or "None" with the reason.
  - **Result**: `necessary`, `Finding N`, or `Open Question N`.

Rules:
- Diagrams show the **merged state** of the PR branch, not a proposal.
- Keep each diagram under ~12 nodes. Split into two diagrams instead of overloading one.
- Use `<br/>` for line breaks inside node labels, never `\n`.
- Quote node and edge labels that contain spaces, slashes, or parentheses.
- Every element must map to something real in the diff, the ticket, or a named consumer. No decorative nodes.
- Diagrams inform the findings. They never replace a finding, and a defect visible in a diagram still needs its own finding with evidence.

### Risks

Write at most three risks, as a list. Each item starts with a short bold name. A risk is a concern that does not belong to one file only: a contract gap, a data flow risk, a rollout risk, missing tests across an area, or a design choice that affects more than one module. Reference the related findings by number. Write "None." when the review found no cross-cutting risk.

### Findings by file

Write the heading `## Findings by file`. Below the heading, put the `pr-comment` cards, sorted by file:
- Put the cards of one file directly after each other, sorted by line. Put only empty lines between them. The plugin shows the neighbor cards of one file as one box with the path of the file at the top.
- Put the file with the most severe finding first. Sort two files with the same severity by their path.
- Put the general PR comment cards last, also directly after each other. The plugin shows them as one box "General comments".
- Do not write a heading for a file. Do not write a sentence between two cards. A sentence or a heading between two cards of one file splits the box of the file.

Each actionable finding is one `pr-comment` card. See `references/finding-and-card-format.md` for the fields and the body of a card. The body of the card holds the evidence and the effect. Do not write severity, category, or confidence lines outside a card. The card holds them.

Number the findings from 1 in the order of the note. Write the number into the field `id` of the card. The verdict text, the risks, and the other sections reference a finding by this number.

When the review has no finding, write "The review found no problem." below the heading.

Every `pr-comment` block must repeat the resolved `repository` and `pr_number` values from the review metadata.
When a finding references untouched files or dead code outside the diff, emit it as a general PR comment card without `path`/`line`.

### The block `pr-actions`

After the findings, add one `pr-actions` block so the note renders an approval action beneath the review cards:

~~~~text
~~~pr-actions
repo: owner/repo
pr: 123
---
Optional approval summary that can be posted with the approval review.
~~~
~~~~

Rules:
- place this block once per review note, after all finding cards
- keep the body short and suitable as an approval note if the reviewer chooses to use it
- do not treat the existence of the block as an approval; it is only a manual action affordance

### More

Write the heading `## More`. Below the heading, put one `pr-details` block for each reference part, in this order: Acceptance criteria, Files changed, Open questions, Details. The plugin shows each block as a closed card. The reader opens a card to read it.

~~~~text
~~~pr-details
title: Acceptance criteria
summary: 3 of 5 met
---
| Criterion | Code path | Result |
|---|---|---|
| AC1. The lane checks a file again after 7 days. | `crawler/gazette/checks.ts` | met |
~~~
~~~~

Rules:
- `title` is the name of the part. `summary` is one short line that the closed card shows, for example `3 of 5 met`, `16 files, +1219 −68`, `2 questions`, or `None`.
- The part after the line `---` is Markdown. It can hold tables, lists, H3 headings, and code blocks.
- When the content holds a line with `~~~`, open and close the block with `~~~~`.
- Do not put a Mermaid diagram into a `pr-details` block. Diagrams belong in "How the change works".

### Acceptance criteria

Write this part when the ticket has acceptance criteria. Use one table with one row for each criterion:

| Criterion | Code path | Result |
|---|---|---|

- **Result**: `met`, `Finding N`, or `Open Question N`.

Write "The ticket has no acceptance criteria." when the ticket has none.

### Files changed

List the changed files, grouped by area. Use one table with the columns `Area`, `Files`, and `Lines`. Write the added and the removed lines, for example `+640 −52`.

### Open questions

Include genuine uncertainties only. Also include each conflict between a rule and KISS, and each conflict between two personas (see **Rule priority** in `SKILL.md`). When the review knows the failure and a repair, write a finding, not a question. Write "None." when the review has no open question.

### Details

The reader opens this part only to check the review. Use these H3 headings:

- **PR context**: the PR title and number, a short summary of the PR description, the linked references that this review fetched in full, the blocked or inaccessible links, and the rollout notes or constraints from Jira or the docs. Put a named link that the review did not fetch under the blocked links.
- **Review scope**: what the review read. List the PR description and the linked context, the diff against the base branch, the nearby impacted code, and the architectural implications.
- **Reviewer lineup**: all project personas used, the principal architect, the Coding Guidelines reviewer, and the UI copy check.
- **Review metadata**: the review timestamp, the repository, the PR number, the PR URL, the branch, the base branch, the worktree path, the compared commit range, the count of the changed files, and the count of the findings.
- **Notes**: freeform supporting notes. Do not list a point here that a persona rule or a Coding Guideline covers. That point is a finding, also when it is small.

---

## Note-writing rules

- **Write the whole note in ASD-STE100** (ruleset in [[CLAUDE]] under "Writing — ASD-STE100"). Short sentences, maximum 20 words for an instruction and 25 for a description. One idea per sentence. Active voice with a named actor. No metaphors, no idioms, no em dashes. One meaning per word. The rule covers every section, the `pr-review` block, and every `pr-comment` body. Exempt: quoted error text, ticket quotes, code, identifiers, and diagram labels.
- **Run the STE pass before you save the note.** See "STE pass" below.
- Always write the review note after findings are consolidated.
- Do not mark the review as approved automatically.
- Do not mark issues as fixed.
- Do not rewrite task notes unless explicitly requested.
- If the review is linked to an existing task, reference it rather than replacing it.
- Preserve project naming and formatting conventions where known.
- Record which PR-description links were reviewed and which remained inaccessible.
- Do not dump large ticket or spec excerpts into the note; summarize only the constraints that matter for the review.
- If a finding should be posted to GitHub later, ensure the note already contains the exact `pr-comment` block for it rather than requiring manual reformatting later.
- Do not emit placeholder repo or PR values in review notes. Missing review metadata is a blocker, not a fill-in-later field.
- If a finding cannot be mapped to a valid diff line, downgrade it to a general PR comment card instead of inventing line metadata.
- **Always use fenced code blocks with the correct language identifier for any code, diffs, shell commands, or config snippets.** Never use plain/untyped fences. Examples:
  - `typescript` / `javascript` / `go` / `python` for source code
  - `diff` for inline diff excerpts
  - `bash` / `sh` for shell commands
  - `json` / `yaml` / `toml` for config files
  - `text` only as a last resort when no language applies
  This applies everywhere in the review note: findings, evidence blocks, examples, and metadata snippets.

---

## STE pass

Run this pass over the complete note after you write it and before you save it. Read every sentence. Rewrite every sentence that fails one check. Do not skip a section. Do not skip the `pr-comment` bodies.

Checks per sentence:
- Maximum 20 words for an instruction. Maximum 25 words for a description. Split a longer sentence.
- One idea per sentence. Split a sentence with "and", "but", "which", or "while" when it joins two ideas.
- Active voice with a named actor. Rewrite "the row is created" as "the sync creates the row".
- Present, past, or future tense only. Rewrite "has been added" as "the PR adds".
- No -ing form as a noun or a modifier. Rewrite "the handler being called" as "when the form calls the handler".
- Articles and helper words stay in place. Rewrite "Form sends changed fields only" as "The form sends only the changed fields".
- Maximum 3 nouns in a row. Rewrite "person edit form state handler" as "the state handler of the person edit form".
- A noun, not an unclear pronoun. Rewrite "it breaks" as "the query breaks" when "it" has two possible referents.
- No em dash. Use a period, a comma, or a colon.
- No metaphor, no idiom, no slang. Rewrite "the guard gates the save", "the copy drifts", "this smells", "nail down", "under the hood", and "on the fly". Domain terms such as "edge case" or "race condition" stay.
- One meaning per word. The same thing has the same name in every sentence. Do not alternate "drawer" and "overlay" for one element.
- Condition first. Rewrite "Save the form when all fields are valid" as "When all fields are valid, save the form".
- More than two steps or conditions: use a vertical list.
- Paragraph maximum 6 sentences.

Sections the pass must cover, in order:
1. The `pr-review` block: the verdict text and the three answers
2. How the change works (text only, not the diagram labels)
3. Risks
4. Every finding: the card title and the `pr-comment` body (conversational voice and STE are compatible: short, direct, named actor)
5. The `pr-actions` body
6. The `pr-details` blocks: Acceptance criteria, Files changed, Open questions, and Details

Exempt from the pass: quoted error text, ticket quotes, code, identifiers, diagram labels, and German copy.
