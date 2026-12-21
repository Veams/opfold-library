# PR Code Review Skill

The plugin PR Reviews installs this skill into the skills folder of the vault. An update of the plugin replaces each file of the skill that you did not change. A file that you changed stays as it is.

This package contains:

- `SKILL.md`: the steps and the rules of the review
- `opfold.yaml`: the contract that Opfold reads before the step starts
- `references/`: the detail of each step, the passes, the finding and card format, the card style, and the layout of the note
- `templates/pr-code-review.md`: the template of the review note

The skill needs the GitHub CLI `gh` with a login. When the action "Review a pull request" starts the review, the prompt holds the description, the branches, and the commits of the pull request. Without that section, the skill reads them with `gh pr view`.

## Files

```text
pr-code-review/
├── README.md
├── SKILL.md
├── opfold.yaml
├── references/
│   ├── card-comment-style.md
│   ├── finding-and-card-format.md
│   ├── review-note-structure.md
│   ├── review-passes.md
│   └── review-process-detail.md
└── templates/
    └── pr-code-review.md
```
