---
name: pr-code-review
description: Review pull request code changes by checking out a branch in a git worktree, running the assigned project's generic and project-specific personas from its best-practices reference plus the principal architect as reviewers, and writing all findings into a structured project note.
tags: [review, pr, code-review, git, worktree, personas, architecture]
version: 2.1.0
source: plugin:pr-reviews
---

# PR Code Review

## Intent

Review the code changes of a pull request or a branch with the personas of the project, the principal architect, and the Coding Guidelines. Write all findings into one review note of the project. Each actionable finding gets a `pr-comment` card that the plugin PR Reviews can post later. Never fix a finding unless the user asks later. Do not use this skill for an implementation or for a plain diff summary.

## Inputs

- **Step context.** In a task context, use the block `## Step context` of the prompt: the task, the project, the `worktree` block, the `diff` block, and the full text of each persona. Without the block, run `opfold kit resolve project "<project>"`. Then run `opfold kit resolve persona "<name>" --project "<project>"` for each name in `personas` of the project.
- **Review target.** Before a file write, resolve the project, the branch, the base branch, the repository slug `owner/name`, the PR number, and the PR title and body. The section `## Pull request` of the prompt holds these values when the plugin PR Reviews started the review. Step 1 of `references/review-process-detail.md` names the other sources. Do not guess a value.
- **Context folder.** The context folder of the vault holds `Personas.md`, `Writing Style.md`, and the folder `engineering/`. Its path is the folder of `genericPersonas.path` in the answer of `opfold kit resolve project`, for example `00 Context`.
- **Personas.** Read [[Persona Lens]]. Use only the generic and the project-specific personas of this project. Use [[Personas]] only when the project does not define a necessary persona. When no persona resolves, say so and continue with the principal architect.
- **References.** Read each file at its trigger:
  - `skills/pr-code-review/references/review-process-detail.md` at the start: the detail of each step, the worktree, codegraph, the PR context, the commit messages, and the completion checklist.
  - `skills/pr-code-review/references/review-passes.md` before the first pass.
  - `skills/pr-code-review/references/card-comment-style.md` before the first `pr-comment` body. This read is mandatory.
  - `skills/pr-code-review/references/finding-and-card-format.md` when you write findings and cards.
  - `skills/pr-code-review/references/review-note-structure.md` when you write the note, and for the STE pass.
  - `skills/pr-code-review/templates/pr-code-review.md` as the template of the note.

## Rules

- Review the diff of the PR against its base branch in a git worktree. Never change the working tree of the user. Never delete a worktree unless the user asks.
- Treat each persona rule and each Coding Guideline as a checklist. Flag each break without a request of the user.
- Apply the rule priority of `references/review-passes.md`. KISS, current code, the noise limit, or an older review never remove a rule break.
- Run the passes in the main thread, one after the other. Start subagents only for an oversized diff, as the Persona Lens describes.
- Read the PR body before the diff. List a link as reviewed only after a full fetch in this review.
- Read the project LLM wiki only within the limit of Step 2 of `references/review-process-detail.md`.
- Ignore merge commits from `main` or the base branch. They are never a finding, a card, or a note.
- Never run a codegraph command that changes the index. Set `projectPath` to the main checkout, never to the worktree.
- Write a finding only with evidence. Do not invent a path, a line number, or a behavior. Call something a bug only with evidence.
- A persona can report "no material findings". Do not write an empty finding for a persona.
- Write the whole note in ASD-STE100, also each `pr-comment` body.
- Use the tone of `Writing Style.md` of the context folder and `references/card-comment-style.md`: casual and direct, with the informal "you". Put the main request in the first sentence. One card holds one issue and one direction.
- Prefer fewer findings with a high signal. The noise limit never removes a rule break.
- A repeat review of the same head runs each pass again on the diff. It does not only check the earlier note.

## Steps

1. Resolve the target. Read the PR body, and follow its relevant links. Read the project LLM wiki within its limit.
2. Prepare the worktree, and check out the branch. In a task context, use the worktree of the `worktree` block again.
3. Compute the diff against the base branch. List the changed files, the new units, and the added, renamed, or moved names. Check the own commit subjects of the PR.
4. Read `references/card-comment-style.md` and `references/review-passes.md`.
5. Run one pass per persona. Then run the principal architect, the Coding Guidelines, the UI copy check, and the change-impact check.
6. Dedup the findings, set the severity, and run the recommendation check.
7. Render the `pr-comment` blocks with the verified `repo` and `pr` values.
8. Write the note with the layout of `references/review-note-structure.md`. Run the STE pass before the save.
9. Check the completion checklist of `references/review-process-detail.md`. A review that misses an item is not complete.

## Output

- The review note in the reviews folder of the project. The note is a briefing, and the findings follow it, sorted by file. It holds the block `pr-review`, `How the change works` with a Mermaid diagram, `Risks`, the `pr-comment` cards sorted by file, the `pr-actions` block, and the reference parts as `pr-details` blocks. The block `pr-review` has the verdict and answers three questions: Why is the PR necessary? Which problem does it solve? Does a cheaper alternative solve the same problem?
- In a step with a task, the result `success` when the note is saved. The review changes no task state.
- The result `blocked` when the review cannot continue. Name the blocker. Write a short note with the blocker when possible. Do not show a partial review as complete. Examples of a blocker:
  - the branch or the repository does not exist;
  - the repository slug or the PR number cannot be verified for a postable review;
  - the PR body cannot be fetched for a PR review;
  - linked context is not accessible, and the user asked for a review with that context;
  - no persona resolves, and the user asked for a persona review;
  - a worktree cannot be created safely;
  - no diff can be computed.

## Linked notes

- [[skills/address-pr-findings/SKILL|address-pr-findings]]
- [[skills/code-review/SKILL|code-review]]
- [[Persona Lens]]
- [[Coding Guidelines]]
