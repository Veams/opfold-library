# Query note

A query note is one recurring query of a project. The note lives in the query folder of the plugin Metabase, for example `02 Projects/Shop/queries/Orders per month.md`. The name of the note is the title of the query.

## Template

````markdown
---
tags: [metabase-query]
project: Shop
cadence: monthly
lastRun: 2026-12-15
lastStatus: ok
lastRows: 12
---

# Orders per month

## Query

```metabase-query
title: Orders per month
database: 1
kind: sql
params: from_date=2026-01-01
---
SELECT date_trunc('month', created_at) AS month, count(*) AS orders, sum(total) AS revenue
FROM orders
WHERE created_at >= {{from_date}}
GROUP BY 1
ORDER BY 1
```

## Definitions

| Column | Meaning |
| --- | --- |
| `month` | The first day of the month of the order. |
| `orders` | The count of orders, including cancelled orders. |
| `revenue` | The sum of the order totals in EUR, with tax. |

Assumptions:

- The glossary term "order" includes test orders. The query does not remove them.

## Last result

| month | orders | revenue |
| --- | --- | --- |
| 2026-01 | 412 | 18230 |

## Run log

- 2026-12-15 · ok · 12 rows · 2026-11 changed from 548 to 561
- 2026-12-08 · ok · 12 rows · first run
````

## Frontmatter

| Field | Value |
| --- | --- |
| `tags` | Always `[metabase-query]`. |
| `project` | The name of the project folder. |
| `cadence` | `daily`, `weekly`, `monthly`, or `none`. Use `none` when the user gives no cadence. |
| `lastRun` | The date of the last run, in the form `YYYY-MM-DD`. |
| `lastStatus` | `ok` or `failed`. |
| `lastRows` | The count of rows of the last run. `0` for a failed run. |
| `pinned` | Optional. `true` shows the chart of the note on the board of the plugin view. The view writes the field. Keep it when you update the note. |
| `chart` | Optional. The chart type of the note: `bar`, `line`, `area`, or `doughnut`. The view and the card use it. The view writes the field. Keep it when you update the note. |

## Block

| Field | Value |
| --- | --- |
| `title` | The title of the query. Use the same text as the name of the note. |
| `database` | The id of the Metabase database. Necessary for `sql` and `mbql`. |
| `kind` | `sql` runs with `execute_sql`. `mbql` runs with `execute_query`. `card` runs a saved question with `run_saved_question`. |
| `card` | The id of a saved question. Necessary for `card`. |
| `params` | The values of the template tags as `name=value`. A comma separates two values. A run with other values writes the used values here, so the next run offers them as the default. |
| `url` | Optional. The address of the question in Metabase. |

A block of the kind `card` has no line `---` and no query. The saved question in Metabase is the source of the run.

## Sections

- **Definitions.** Write one row for each column of the result. Write each filter that removes data, and each unit, for example the currency. Write each assumption as a list item.
- **Last result.** Write the table of the last run. Format a date as `YYYY-MM` for a month and as `YYYY-MM-DD` for a day. Write a number without a thousands separator.
- **Run log.** Add one line at the top for each run: the date, the status, the count of rows, and the changes. A change names the group, the old value, and the new value. Write `no change` when no value changed. For a failed run, write the error text of Metabase.

## Compare two runs

1. Match the rows by the first column, for example `month`.
2. Name each changed value, each new row, and each removed row.
3. A change of an old period can show late data or a changed definition. Name it in the run log.
