---
tags:
  - context
  - persona
  - best-practices
---

# Personas

This note lists the generic personas of the vault. When a task matches the domain of a persona, apply the rules of that persona.

---

## Generic persona files

Each generic persona has its own rule file in `{{vault:slot.context}}/personas/`. The file holds the rules that apply in each project: the approach, the patterns, the structures, and the decision rules. A generic persona names no library. Each rule has an id.

| Persona | File | Rule id |
| --- | --- | --- |
| Principal Architect | [[{{vault:slot.context}}/personas/Principal Architect]] | `AR` |
| Backend Expert | [[{{vault:slot.context}}/personas/Backend Expert]] | `BE` |
| Frontend Expert | [[{{vault:slot.context}}/personas/Frontend Expert]] | `FE` |
| DevOps Expert | [[{{vault:slot.context}}/personas/DevOps Expert]] | `DO` |
| Testing Expert | [[{{vault:slot.context}}/personas/Testing Expert]] | `TE` |

A generic persona names no language, no framework, and no product. The project file of a persona holds these rules.

## Library files

A library file holds the rules of one library or one methodology. The vault starts without a library file.

To add a library file:

1. Create the file `{{vault:slot.context}}/personas/libraries/<Name>.md`.
2. Give the file a rule id of two letters that no other file uses.
3. Name the file in the frontmatter `uses` of each project persona that needs it.
4. List the file, its rule id, and its personas in this section.

A rule that names a library, a package, or an API of a library belongs in a library file or in a project file, not in a generic persona.

## Rule ids

- An id is the name of a rule. An id never changes.
- A new rule gets the next free number of its file, also when the rule stands in the middle of the file.
- A removed rule leaves a gap. Do not use its id again.
- Do not renumber a file. Project files, reviews, and task notes refer to the ids.

## Project extension

A project extends a generic persona with a file of the same name in `{{vault:slot.projects}}/<Project>/reference/best-practices/`:

- The project file has the frontmatter `extends: generic`.
- The project file names its library files in the frontmatter `uses`, for example `uses: [My State Library]`.
- The read order is: generic persona, library files, project file. A later rule wins over an earlier rule.
- The project file holds only the rules of the project. It does not repeat a generic rule or a library rule.
- A project rule can replace a generic rule by its id.
- When a project rule and a generic rule disagree, the project rule wins.
- A project file without `extends: generic` replaces the generic persona.

A persona file can list other names in the frontmatter `aliases`. `CI-CD Expert` is an alias of DevOps Expert. `Backend Developer` is an alias of Backend Expert.

A persona that only one project needs stays in the persona folder of that project.

---

## Shared Context Rules

When using any persona for project-scoped work, resolve the project first and treat its project LLM wiki as required context when initialized.

- If `{{vault:slot.projects}}/<Project>/llm-wiki/wiki/index.md` exists, read the index and the relevant compiled articles before planning, implementing, reviewing, or answering project-specific questions.
- Prefer compiled `llm-wiki/wiki/` knowledge over raw project notes, task notes, PR reviews, and model memory for project-specific claims.
- If the project LLM wiki is missing, empty, or has weak coverage for the question, say so briefly and then fall back to the project note, `tasks/`, `pr-reviews/`, `reference/`, `concepts/`, and existing project `wiki/` sources.
- Do not initialize or ingest into an LLM wiki unless the user asks for LLM wiki maintenance. Persona work reads the wiki; LLM wiki maintenance updates it.
- A project persona in `{{vault:slot.projects}}/<Project>/reference/best-practices/` extends or replaces the generic persona, as the section above describes.
