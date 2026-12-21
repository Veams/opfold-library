# Review Passes

Reference for the skill `pr-code-review`. Read it before the first pass. It holds the passes, the checks of each pass, and the rule priority. [[Persona Lens]] holds the common rules: which personas apply, the full text, rules against context directives, the main-thread passes, and the fallback for an oversized diff.

## Order

Collect the diff one time. Read each persona in full text, and read the rules of the principal architect and `engineering/Coding Guidelines.md` of the context folder. Then run one pass at a time in the main thread, in this order:

1. one pass per persona of the project;
2. the principal architect, with the necessity check;
3. the Coding Guidelines, with the name comparison;
4. the UI copy check;
5. the change-impact check.

The principal architect, the Coding Guidelines, the UI copy check, and the change-impact check are mandatory, also when the project does not list them. A guideline break that the review does not find is a review failure.

For each pass:

- Name the lens before the pass starts. Apply only the rules of that lens.
- Evaluate each checklist item of the lens against the diff (see "Checklist").
- When the diff is not enough, check only the domain slice of the lens against the code. Use read-only codegraph when the project opted in. Else use Read and grep. Never change the repository.
- Record each finding with `file:line`, a suggested severity, a confidence, and a category. Record each open question.

After the last pass, continue with Step 7 of `references/review-process-detail.md`.

**Oversized diff.** Use the fallback of the Persona Lens (§4). In this skill, the main thread also keeps the card drafts and the note. Write in the Notes of the note that the fallback ran, and which lens got which slice.

## Checklist

The evaluation is complete, but the note does not show it.

- Take the explicit checklist items of each persona from its best-practices source. When the source has no checklist, derive short items from its required rules, and state that you derived them.
- Evaluate each item against the diff, the nearby code, and the linked PR context.
- Do not write "no material findings" for a persona before each item has a result.
- When missing context stops the evaluation of an item, write an Open Question or a finding. Do not skip the item.
- Do not write a checklist per persona into the note. Do not use `[!]`, `[x]`, or `[n/a]` markers. The reviewer names on the findings are the only trace of the passes.

## Persona passes

Each persona pass does these things:

- It reviews only the changed code and the relevant nearby code.
- It writes findings with evidence, and no speculative feature ideas.
- It uses the discipline and the concerns of the persona.
- It asks whether the change follows KISS and is the best current solution, and whether a simpler alternative exists. When the change does not follow KISS, the pass raises a finding. KISS never cancels a persona rule.
- It states an uncertainty when one exists.

## Principal architect pass

The principal architect checks these items:

- the fit into the system and the design quality;
- the boundaries and the responsibilities;
- simplicity against overengineering;
- KISS: is this the simplest current solution, or does a simpler alternative exist?
- coupling and cohesion;
- the long-term maintainability;
- the consistency with the direction of the project.

### Necessity check

This check is mandatory in the principal architect pass.

List each new unit of the PR: a state handler, a component or a brick, a storage key, and an exported helper. For each unit, answer three questions:

1. Which existing unit owns this concern today? Search the feature first: its handlers, its singleton, its queries, and its components. Then search the shared modules.
2. Can that unit take the new state or the new logic with a small change?
3. What does the new unit own that no other unit can own?

Rules:

- When question 3 has no clear answer, raise a finding. Name the existing unit and the change that it needs. When the review cannot decide, write an Open Question.
- Check each new unit against the warning signs in the persona files of the project, when a persona has them. For example: Frontend Expert → *When to Create a Component*. A warning sign is a minimum of an Open Question.
- Do not only verify the design that the PR selected. A detailed PR description does not replace this check.
- A defect inside a new unit is a reason to ask question 3 again. Do not only recommend a repair of the defect.
- Search the repository for code that does the same job, for example another handler that binds the same sources. Compare the new unit with that code.
- Write one row for each new unit into the table "New units" of the note (see `references/review-note-structure.md`).

## Coding Guidelines pass

This pass audits the diff against each numbered section of `engineering/Coding Guidelines.md` of the context folder as a checklist: the names, the structure, the error handling, the comments, the types, the tests, and each other section. Each break gets a finding with `file:line` and the section that it breaks. Example: a module constant that is not exported uses camelCase. SCREAMING_SNAKE_CASE is only for an exported or shared config.

- Record one result for each section, §1 to §8, in the working notes. A pass that checks only the comments (§8) is not complete.
- §3 (match the existing style) and §6 (use a similar helper) need a search in the repository.
- §3 and §5 also need the name comparison.

### Name comparison

This check is mandatory in the Coding Guidelines pass.

- List each function and each type that the PR adds, renames, or moves. Read the removed lines too. A removed `getProductTypeLabel` and an added `applicationProductTypeLabel` are one rename.
- Check each name against Coding Guidelines §5. A function name starts with a verb. A type and a component do not share a name.
- Search the package for the names of similar functions. A name pattern that only one feature uses is not the pattern of the repository.
- A name that breaks §5 is a finding, also when earlier code of the same feature has the same pattern. Raise the names that the PR adds. Name the earlier names in the finding as a follow-up.

## UI copy check

This pass reads each new or changed text that a user sees: labels, messages, and error texts. Read each text in its language. Check the grammar, the spelling, and the meaning. Check that the text says what the acceptance criteria ask. Example: a rate-limit text must name the limit as the reason ("zu viele Fragen", not "viele Fragen"). No persona owns German copy, and Coding Guidelines §8 excludes it. Thus this pass owns German copy.

## Change-impact check

This pass checks the runtime effect of the change. It can read code outside the diff: the code of the base branch, the readers of changed tables, and the access queries. Each item is mandatory:

- **Deleted code.** Read each changed file as a diff, not only at the head. For each deleted guard, table, or branch, name the ticket line that allows the removal. Else raise a finding.
- **AC trace.** Trace each acceptance criterion to its code path. Do not claim AC coverage without the trace.
- **Input classes.** When the PR changes a classification or moves rows between tables, list each input class, also the mixed classes. Check that each class still gets to each reader that an AC names. A silent skip or a NULL is a failure.
- **Test expectations.** Check each test that expects an empty result (no recipient, no link) against the ACs. A test that passes proves only the design of the PR.
- **Rollback.** For a down migration, read the code of the base branch that runs on the old schema. Check that this code accepts the data that the down migration leaves.
- **Access.** Find each access query that joins a table with new rows. List the users that pass the query after the change.
- **Side effects.** A backfill or an import repairs data. It does not send a skipped mail or event again. Name the loss and the owner of the repair step, or raise a finding.

## Rule priority

A persona rule and a Coding Guideline are the review bar. These never cancel a rule:

- **KISS.** A simpler solution that breaks a rule is a finding. Name the conflict in Open Questions.
- **Current code.** Code that breaks a rule is no precedent. Use current code as a model only where no rule exists.
- **The noise limit** ("fewer high-signal findings", "avoid stylistic nitpicks"). A rule break is a finding, also when it is small. Give a small break the severity `note`.
- **An older review note.** The persona file has priority over an earlier review decision.

Never put a point that a rule covers under "Not raised" in the Notes. When two personas conflict, raise the finding under the stricter rule, and name the conflict in Open Questions. When a persona sets the severity of a rule, use that severity.

## Recommendation check

Before you write a card, check its recommendation against the rules of each persona whose domain the fix touches. The developer often builds the recommendation exactly as written. Thus a recommendation must not break a rule. Name the pattern that the rules allow.

Example: "add a context to the drawer body" puts a context on a child element. The VEAMS rules allow a context only on the component root. The correct recommendation is a modifier on the child element.
