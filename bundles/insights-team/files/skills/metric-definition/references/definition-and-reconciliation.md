# Metric Definition and Reconciliation

## Seven questions for a definition

1. What does the metric mean, in one plain sentence?
2. How do you calculate it?
3. What is the grain: one value per what, and per which period?
4. What does it include, and what does it exclude?
5. Which edge cases exist, and how does the metric handle each one?
6. Who reads the metric, and for which decision?
7. Which range is the target, and which value starts an alert?

## Definition template

```yaml
name: <metric name>
meaning: <one plain sentence>
type: <simple | ratio | cumulative | derived>
calculation: <formula in words or SQL>
numerator: <for a ratio>
denominator: <for a ratio: the population>
grain: <one value per ... per ...>
date_used: <event date | start date | billing date | recognition date>
time_zone: <zone of the period boundary>
includes: [<...>]
excludes: [<test accounts, internal users, cancelled orders, ...>]
status_filter: <status values that count>
edge_cases:
  - <case>: <handling>
source: <schema.table>
owner: <person or team>
consumer: <report or dashboard, and the decision>
target: <range>
alert: <value>
verified_by: <name>
last_verified: <date>
differs_from_standard: <difference, or "no">
```

## Errors in a definition

- a status word without an event: "active", "engaged", "qualified"
- no statement of the date that the metric uses
- a ratio without a defined denominator
- a status filter that only the query knows
- a period as text ("2026-Q1") in place of a date column
- `NULL` as a category. Use an explicit value "unknown".
- a dimension with a history, for example the plan of a customer, joined without the valid period

## Reconciliation order

| Step | Compare | Typical cause |
| --- | --- | --- |
| 1 | The two values, read from the source systems | a cached dashboard |
| 2 | Grain | one side counts orders, the other side counts order lines |
| 3 | Period boundary and time zone | UTC against local time; inclusive against exclusive end |
| 4 | Filters, side by side | test accounts, status values, a deleted flag |
| 5 | Join types | an inner join removes rows without a match; a join fans out |
| 6 | Refresh time | one side is older |
| 7 | Definition | the definition changed on one side |

After the first cause, measure the rest of the gap. More than one cause is common.

## Tolerance

Set the tolerance with the owner. These values are a start:

| Kind of metric | Tolerance |
| --- | --- |
| reported finance numbers | 0 |
| operational finance numbers | below 0.1 percent |
| marketing numbers | below 1 percent |
| usage numbers | below 2 percent |

## Close-out

```markdown
**Metric:** <name>, period <from> to <to>
**Source A:** <system, value>   **Source B:** <system, value>   **Gap:** <value, percent>
**Cause:** <filter | join | grain | time zone | definition | refresh>, <detail>
**Share of the gap that the cause explains:** <percent>
**Source of truth:** <system>, decided by <owner>
**Correction:** <change of a query | change of a definition | note in the report>
**Reports for a new calculation:** <list>
```

## Sources

- `nimrodfisher/data-analytics-skills` (MIT), https://github.com/nimrodfisher/data-analytics-skills, skills `semantic-model-builder`, `metric-reconciliation`, and `data-catalog-entry` in `02-documentation-knowledge`.

The text is our own wording.
