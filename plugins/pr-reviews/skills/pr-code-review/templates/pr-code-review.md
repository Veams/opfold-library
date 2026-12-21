---
title: PR Review — {{branch}}
status: active
date: {{date}}
project: {{project}}
branch: {{branch}}
base_branch: {{base_branch}}
pr_number: {{pr_number}}
repository: {{repository}}
pr_url: {{pr_url}}
worktree: {{worktree}}
reviewers:
  - {{principal_architect}}
tags: [review, pr-review]
related_task: {{related_task}}
related_jira: {{related_jira}}
---

# PR Review — {{branch}}

~~~pr-review
repo: {{repository}}
pr: {{pr_number}}
verdict: {{verdict}}
critical: {{count_critical}}
high: {{count_high}}
medium: {{count_medium}}
low: {{count_low}}
note: {{count_note}}
---
{{verdict_text}}
---
- **Why is this PR necessary?** {{why}}
- **What problem does it solve?** {{problem}}
- **Is there a cheaper alternative?** {{alternative}}
~~~

## How the change works

{{context_diagrams}}

{{new_units_table}}

## Risks

{{risks}}

## Findings

{{findings_by_file}}

### General

{{general_comment_cards}}

~~~pr-actions
repo: {{repository}}
pr: {{pr_number}}
---
{{approval_summary}}
~~~

## Acceptance criteria

{{acceptance_criteria_trace}}

## Files changed

{{files_changed_table}}

## Open questions

{{open_questions}}

## Details

### PR context

{{pr_description_summary}}

**Linked references reviewed:** {{linked_references_reviewed}}

**Missing or inaccessible context:** {{linked_references_blocked}}

### Review scope

This review covers the code changes on `{{branch}}` compared against `{{base_branch}}`, including directly affected code and relevant nearby context where needed.

### Reviewer lineup

{{reviewer_lineup}}

### Review metadata

- **Review date:** {{date}}
- **Repository:** {{repository}}
- **PR:** {{pr_reference}}
- **PR URL:** {{pr_url}}
- **Branch:** {{branch}}
- **Base branch:** {{base_branch}}
- **Worktree:** {{worktree}}
- **Compared range:** {{compared_range}}
- **Files changed:** {{files_changed_count}}
- **Findings:** {{findings_count}}
- **Review mode:** multi-persona + principal architect
- **Personas used:** {{personas_used}}

### Notes

{{notes}}
