# Card Comment Style

Use this file as the tone reference for `pr-comment` bodies.

Target style:
- short
- direct
- conversational
- one issue per comment
- main ask in the first sentence
- optional short follow-up sentence for impact or context
- no long dashes (`—`) or en dashes (`–`); split the thought into short sentences instead

Preferred openings when they sound natural:

Question-led:
- `Why not...`
- `Can we...`
- `Could we...`
- `What about...`
- `Do we want to...`
- `Does it make sense to...`
- `Any reason not to...`

Personal reviewer voice:
- `I think we could...`
- `I would...`
- `I would just...`
- `I would probably...`
- `I wonder if we should...`
- `I am not sure we need...`
- `I am wondering if...`

Direct but still conversational:
- `This could probably...`
- `This might be simpler if...`
- `This looks like a good place to...`
- `It might be cleaner to...`
- `It would be safer to...`
- `Worth aligning this with...`
- `Worth extracting this into...`

Use them as starting points, not as fixed templates. The goal is variety with the same short, direct reviewer voice.

## Plain English (mandatory)

Card bodies follow [[Writing Style]] (read on demand:
`Writing Style.md` of the context folder). The formal ruleset is ASD-STE100, in [[CLAUDE]]
under "Writing — ASD-STE100". The short form:

- **One idea per sentence.** Start a new sentence instead of adding a clause.
  Do not chain with `and`, `so`, `which`, or `since`.
- **Short sentences.** If a sentence needs a second read, split it.
- **Use `.` to end a thought.** Do not chain thoughts with `;` or `:` or `—`.
- **Plain words.** Say "calls X directly", not "delegates straight to X". Say
  "cannot be undone", not "is not undoable".
- **Name the reason in normal words.**
- **Keep exact technical terms.** Simple language does not mean vague language.
  Code, CSS, and identifiers inside backticks or `suggestion` blocks are exempt
  from every rule here. `flex-direction: column; gap: 12px` stays as written.
- **No metaphors, no idioms, no jargon.** STE forbids them. A term is only exact
  if it names the thing. A term borrowed from carpentry, physics, or sport is
  not exact.

### Banned words and their replacements

the user does not use these. Do not reintroduce them.

| Do not write | Write instead |
|---|---|
| seam | injection point |
| blast radius | impact on all consumers |
| the odd one out | does not match / the X does not |
| nothing pins this down | no test covers this |
| buys nothing | gives no benefit |
| pulls the other way | says the opposite |
| half-land it | leave it half done |
| trades an X miss for a Y miss | breaks Y instead of X |
| settle (of a request or a query) | finish |
| drift (of a value or a name) | go out of sync / does not match |
| smell / code smell | name the actual problem |

Pick one word per concept and reuse it. Do not switch to a synonym for variety.
That is the STE "one meaning per word" rule.

When a new word feels clever, it is probably a metaphor. Replace it.

This applies to the **whole** body, not only the first sentence. Long findings
drift back into report voice in paragraph two and three. Check every paragraph.

### Write a failure scenario as steps, not as one sentence

Multi-step causes are where card bodies break most often. Give each step its own
sentence.

Avoid:

```text
The user deselects 2 of 5, opens the modal, tabs away past the 120s staleTime, comes back, and the refetch reselects all 5, so this method now returns 5 ids and the open modal submits the two products the user removed.
```

Prefer:

```text
So the user deselects 2 of 5 and opens the modal. The tab sits idle past the 120s staleTime. On refocus the refetch reselects all 5. This method now returns 5 ids. The open modal submits the two products the user removed.
```

### Do not use note-internal finding ids

The reader on GitHub does not have the review note. Write "once the submit moves
to the handler", not "if F1 lands". Write "point 2", not "#2".

## No long dashes

Never join clauses with a long dash (`—`) or en dash (`–`). End the sentence and start a new one. Short sentences read the way the user writes; a dash-joined clause reads report-like.

Avoid:

```text
This guard changes submission behavior — only one flow is covered right now.
```

Prefer:

```text
This guard changes submission behavior. Only one flow is covered right now.
```

Avoid:

```text
Why not extract this into a shared util — the same check runs in three forms.
```

Prefer:

```text
Why not extract this into a shared util? The same check runs in three forms.
```

## Good examples

```text
Why not use `setErrors` + inline display here like `CreditEditForm` does? Shows a toast for the same validation, which makes the UX inconsistent.
```

```text
Can we remove `payoutType` and `customerType` from `signContractFormFields` in the same PR? Otherwise API errors on removed fields can get swallowed silently.
```

```text
I think we could extract this parser into a shared util. The same threshold check now uses different parsing paths across the forms.
```

```text
I would add tests for the `<1000` and `>=1000` paths here as well. This guard changes submission behavior and only one flow is covered right now.
```

### Longer body, still in style

```text
Could we add an in-flight guard here? Right now `disabled` is the only protection.

`mutate` calls `observer.mutate` directly and does not dedupe. query-core notifies through `notifyManager`, and its default scheduler is `setTimeout(cb, 0)`. So `pending` lands at least one macrotask after this handler returns. The `disabled` attribute lands later still.

Two clicks in the same task both get through. That creates two inquiry sets. There is no way to undo from the UI.

Simplest fix is an early return on the current status. Cleanest is a guard in the handler action, once the submit moves there.
```

## Not the target style

Too report-like:

```text
This change introduces an inconsistency in the validation approach between the leasing and credit forms. The current implementation should likely be revisited to align both patterns.
```

Too vague:

```text
This feels a bit messy. Maybe refactor later.
```

Too long:

```text
Could we potentially consider moving this into a separate helper because there are multiple places where similar logic may eventually be needed and it would probably improve maintainability over time if we centralised the implementation now?
```

Clause chain in a later paragraph (first sentence was fine, paragraph two drifted):

```text
Do we want ~45 view tests to carry global QueryManager setup?

The modal resolves its mutation at mount via `React.useState(createInquiriesMutation)`, even when `isOpen` is false, so every view render drags the network layer in, and because the modal has no seam its own spec has to assert method/URL/body that the handler spec already covers, which ADR 0009 asks us not to do.
```
