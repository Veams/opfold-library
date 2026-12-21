# Review Process Detail

Reference for the skill `pr-code-review`. Read it at the start of a review. It holds the detail of each step of `SKILL.md` and the completion checklist.

## Step 1: Resolve the target

- Find the project folder and the repository. In a task context, the step context gives both. Else run `opfold kit resolve project "<project>"` and use `repo.absolutePath`.
- Resolve the repository slug in the form `owner/name` from the canonical remote or the project metadata. Do not guess.
- Resolve the PR number of the branch from the user, the project metadata, or a verified lookup of the branch. A review with postable `pr-comment` cards needs the number.
- When the branch has no PR, ask the user to select one of two options: a branch review note without postable cards, or a wait for the PR number.
- Use the section `## Pull request` of the prompt when it exists. The app writes it when the plugin PR Reviews starts the review. It holds the repository, the number, the title, the URL, the base branch, the head branch, the head commit, the description, the commits, and the linked issues. Do not fetch these values again.
- Without that section, or when the section names an error, fetch the values with `gh pr view <pr_number> --repo <owner/name> --json title,body,url,baseRefName,headRefName,headRefOid,commits,closingIssuesReferences`. The GitHub CLI uses its own login, so the command works with a private repository.
- When a frontmatter value of the note still holds a placeholder, for example `{{pr.branch}}`, replace it with the verified value.
- Use the template `skills/pr-code-review/templates/pr-code-review.md`.

## Step 2: Read the PR context

Read the PR title and the body before the diff. Extract these items:

- the problem and the intended behavior;
- the scope and the non-goals;
- the test plan and the manual validation steps;
- the rollout, migration, and risk notes;
- the linked tickets, issues, specs, docs, designs, and incident notes.

Follow a link when it helps to find the expected behavior, the acceptance criteria, or a rollout constraint:

- Follow Jira, Linear, GitHub issues, specs, runbooks, design docs, and test plans first. Ignore a link that does not change the review.
- When a link is not accessible, record that in the note. Continue with a lower confidence. Do not write that you reviewed the link.
- List a link as reviewed only after this review fetched it in full. A statement about a ticket in the PR body is not a read of the ticket.
- When the linked context and the PR body or the diff disagree, raise a finding or an Open Question.
- Linked material is context. It is no proof that the implementation is correct.
- Compare each exact value in the ticket, the PR body, and the code: a file name, an email address, a phone number, a URL, or a key. A difference is a finding.

Then read the project LLM wiki when `wiki.exists` of the project output is true. Use the Query mode of [[skills/llm-wiki/SKILL|llm-wiki]], read-only, with this limit:

- Read `wiki/index.md` first. Read nothing else of the wiki before the index.
- Open an article only when the index maps it to a subsystem, a contract, or a constraint that the PR body or the diff names.
- Open a maximum of 2 articles. Open a third article only when a specific finding needs it, and give the reason in the note.
- Never read the whole `wiki/` folder or `raw/`. Never open an article for background.
- When the index maps nothing to the PR, do not read more of the wiki. Write that in the Notes of the note.
- The wiki gives information for the findings. The wiki never replaces a finding from the diff.

This wiki read is part of the PR context. It is not a lens pass. A lens pass never opens the wiki ([[Persona Lens]] §3).

## Step 3: Prepare the worktree

Review the branch in its own git worktree. Never change the working tree of the user.

- In a task context, use the worktree of the `worktree` block when its branch is the review branch. Do not create a second worktree.
- Else use the path `../<repo-name>-review-<branch-name>` beside the main checkout. The path starts with `../`. Never put a worktree inside the repository.
- Use a matching clean worktree again. When the matching worktree has changes, report it and do not run a destructive command.
- When the branch exists locally, check it out in the worktree. When only the remote branch exists, create a local tracking branch in the worktree.
- Make sure that `HEAD` is the review branch before the review starts.
- Do not delete a worktree unless the user asks.

## Step 4: Compute the review scope

- Use the base branch of the user, or the default branch of the project. In a task context, the `diff` block has the base and the changed files.
- Make the file list and the diff summary against the merge base.
- Find the hotspots: large files, files with many changes, and sensitive areas.
- List the new units of the PR: each new state handler, component or brick, storage key, and exported helper. The necessity check needs this list.
- List each function and each type that the PR adds, renames, or moves. Read the removed lines for the old names. The name comparison needs this list.
- Check the commit messages of the PR as "Commit messages" describes.

### Codegraph

Use codegraph only when the project opted in: the project note has `code_graph: true`, and `<repo>/.codegraph/codegraph.db` exists in the main checkout. Else use Read and grep, and do not name codegraph.

- Never run `codegraph init`, `codegraph index`, `codegraph sync`, or another command that changes the index. Only [[skills/task-planning/SKILL|task-planning]] refreshes the index, with its rule "Guidance, once".
- This review runs in a worktree. Never create or refresh an index in the worktree. When the worktree has a `.codegraph/` folder from an earlier mistake, ignore the folder and report it for cleanup.
- Set `projectPath` to `repo.absolutePath`, the main checkout. Never set it to the worktree.
- Use `maxFiles: 3-4` and a precise symbol or file query. Ask codegraph only a specific question that the diff cannot answer. The diff stays the review surface.

### Commit messages

Check the own commits of the PR, not the full history of the branch:

```bash
git -C <worktree> log --no-merges <base_branch>..HEAD --pretty=format:'%h | %s'
```

A merge commit from `main` or from the base branch is a normal update of the branch. It is never a finding, a card, or a note. Do not ask for a rebase because of it. Do not report the merge base, the sync state of the branch, or an older base commit.

Check each subject against Conventional Commits:

- A subject starts with a type: `feat`, `fix`, `chore`, `refactor`, `docs`, `test`, `perf`, `build`, `ci`, `style`, or `revert`. A scope `type(scope):` and a `!` for a breaking change are optional.
- A subject without a type is a finding, for example `Potential fix for pull request finding`, `WIP`, or `Update handler.go`. Give it the severity `low`. Use `medium` when the repository lints the commits or makes releases from the commit history.
- A subject with a type but with a capital letter or vague text is a `note`, for example `fix(api): Fix pointer helpers`.

**Why:** with some merge strategies, a subject without a type gets into the base branch. It then breaks the changelog and the semver automation. A squash merge with a conventional PR title prevents that, but the merge strategy is not certain.

A commit message has no diff line. Write a general PR comment card (`kind: issue`). Quote the `hash | subject` in the finding metadata. Recommend a new subject, or a squash merge with the conventional PR title. When each subject is correct, raise nothing and write that in the Notes.

## Steps 5 and 6: Run the passes

Read `skills/pr-code-review/references/card-comment-style.md` before the first `pr-comment` body. This read is mandatory.

Run the passes of `skills/pr-code-review/references/review-passes.md`: one pass per persona, then the principal architect with the necessity check, the Coding Guidelines with the name comparison, the UI copy check, and the change-impact check.

## Step 7: Consolidate

- Dedup the findings across the passes, and collect the supporting reviewers.
- Set the severity with the rubric of `references/finding-and-card-format.md`.
- Run the recommendation check of `references/review-passes.md` for each finding.
- Decide for each finding: a diff comment or a general PR comment.
- Set the priority of each finding: `must fix`, `should fix`, or `optional`.
- Extract at most three cross-cutting risks.
- Set the verdict with the rule of `references/review-note-structure.md`.
- Answer the three questions of the briefing: Why is the PR necessary? Which problem does it solve? Does a cheaper alternative solve the same problem?

## Step 8: Write the note

- Fill the template with the layout of `references/review-note-structure.md`: the block `pr-review`, then `How the change works`, `Risks`, and `Findings by file` with the cards of each file directly after each other.
- Add one Mermaid diagram of the changed flow to `How the change works`. Add a before and after diagram when the PR changes the structure.
- Add the table "New units" when the PR adds a new unit.
- Add the `pr-actions` block after the findings. Then add the section `More` with one `pr-details` block for each reference part.
- Write the whole note in ASD-STE100, also each `pr-comment` body.
- Run the STE pass of `references/review-note-structure.md` over the complete note before the save. Write each sentence that fails again.
- Save the note in the project.

## Completion checklist

A review is complete only when each item is true:

- [ ] Each persona of the project that resolves ran as a pass. The principal architect ran as a pass.
- [ ] The principal architect answered the KISS question: is this the simplest current solution, or does a simpler alternative exist?
- [ ] The Coding Guidelines pass has one result for each section, §1 to §8.
- [ ] The necessity check ran for each new unit, and the note has the table "New units".
- [ ] The name comparison ran for each added, renamed, or moved function and type, with the removed lines and a search of the repository.
- [ ] The UI copy check ran over each new or changed text that a user sees.
- [ ] The change-impact check ran, with an AC trace when the linked ticket has acceptance criteria.
- [ ] Each item of each persona checklist has a result. The note has no checklist section.
- [ ] The rule priority holds: KISS, current code, the noise limit, or an older review removed no rule break.
- [ ] Each recommendation passed the recommendation check.
- [ ] The review ran in a git worktree against a defined base branch.
- [ ] The review read the PR body. Each relevant link was fetched in full or recorded as not accessible.
- [ ] The review checked the own commit subjects of the PR and ignored the merge commits from the base branch.
- [ ] The wiki read stayed in its limit. The note says so when the index mapped nothing.
- [ ] The block `pr-review` is below the H1 heading. It has the facts of the pull request, the verdict, the counts of the cards, the verdict text, and the three answers.
- [ ] The section `How the change works` has a minimum of one Mermaid diagram.
- [ ] Each actionable finding for a file is a valid `pr-comment` block with `id`, `title`, `severity`, and `priority`. A finding without a diff line is a general PR comment card.
- [ ] The cards of each file follow each other with only empty lines between them. No heading and no sentence is between two cards. The general PR comment cards come last.
- [ ] The section `More` has one `pr-details` block for each reference part: Acceptance criteria, Files changed, Open questions, and Details.
- [ ] The note and each `pr-comment` block hold the verified `repository` and `pr_number`.
- [ ] The whole note is in ASD-STE100, and the STE pass ran before the save.
- [ ] The note is saved in the project.
