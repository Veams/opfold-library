# Metabase

The plugin keeps recurring Metabase queries as notes of the vault. An agent answers questions from the data, runs the saved queries, and checks the query notes. The agent uses the Metabase MCP server of your agent CLI.

## Install

1. Open the Plugins view of Opfold and select the tab **Plugin library**.
2. Search for **Metabase** and select **Install**.
3. Turn on the plugin.

The plugin has no code. It needs no approval of permissions.

## What it needs

- A Metabase instance with the MCP server. See the [Metabase MCP docs](https://www.metabase.com/docs/latest/ai/mcp).
- The MCP server in your agent CLI, with a sign-in. The default name of the server is `metabase`. The setting **MCP server** changes the name.
- For the button **Run again**: a version of Opfold with the card button kind `action` ([Veams/opfold#195](https://github.com/Veams/opfold/pull/195)). An older version shows the button, but the button does not work. Each other part works in older versions.

The plugin stores no token and no password. The agent CLI holds the sign-in. Each call runs with the Metabase permissions of the person who signed in.

## Actions

| Action | Inputs | What the agent does |
| --- | --- | --- |
| Ask Metabase | Project, question | Answers the question from the data. Shows the query and the result. Then asks whether to save the query as a note. |
| New Metabase query | Project, title, request | Creates the query note. Writes the query, runs it, and writes the result into the note. |
| Run saved Metabase queries | One or more query notes | Runs each query, compares the result with the last result, and updates the note. |
| Import a Metabase question | Project, address or id, title | Creates a query note for a saved question and runs the question one time. |
| Check the query notes | Project | Runs each query note of the project with one row. Writes a report with each failed query. |

Each action opens a chat session with the prompt. Read the prompt, then send it.

## Rules of the agent

Each prompt gives the agent these rules:

- Use only the read tools of the MCP server. Never call a tool that writes.
- Send only `SELECT` statements and `WITH … SELECT` statements.
- Put each value into a template tag of the SQL, for example `{{from_date}}`. Never write a value into the SQL text.
- Read the glossary of Metabase first. A glossary term overrides the reading of the agent.
- Write only aggregated results into the vault. Never write a row with personal data.

A prompt cannot enforce these rules. Use a Metabase account with read access only, and limit its data permissions in Metabase. For a scheduled session, also deny the write tools in the settings of your agent CLI.

## The query note

Each recurring query is one note in the query folder of a project. The default folder is `queries` in the project folder.

| Part | Content |
| --- | --- |
| Frontmatter | `tags: [metabase-query]`, `project`, `cadence`, `lastRun`, `lastStatus`, `lastRows` |
| `## Query` | One `metabase-query` block |
| `## Definitions` | The meaning of each column and each assumption |
| `## Last result` | The result of the last run as a table |
| `## Run log` | One line for each run: the date, the status, the count of rows, and the changes |

The block has fields in its first part. A line with only `---` follows. Then the query follows.

````markdown
```metabase-query
title: Orders per month
database: 1
kind: sql
params: from_date=2026-01-01
---
SELECT date_trunc('month', created_at) AS month, count(*) AS orders
FROM orders
WHERE created_at >= {{from_date}}
GROUP BY 1
ORDER BY 1
```
````

| Field | Meaning |
| --- | --- |
| `title` | The title of the card. |
| `database` | The id of the Metabase database. Necessary for `sql` and `mbql`. |
| `kind` | `sql` runs with `execute_sql`. `mbql` runs with `execute_query`. `card` runs a saved question with `run_saved_question`. |
| `card` | The id of a saved question. Necessary for `card`. |
| `params` | The values of the template tags as `name=value`. A comma separates two values. |
| `url` | Optional. The address of the question in Metabase. |

A block of the kind `card` has no query part.

## The card

The note shows the block as a card with the title, the kind, the database, and the parameters. The card shows the query below them.

| Button | Result |
| --- | --- |
| Run again | Opens the form of **Run saved Metabase queries** with this note. You can change the selection or close the form. The action starts only when you select **Start**. |
| Copy query | Copies the query. |
| Open in Metabase | Opens the question in the browser. The button shows only when the block has `url`. |

## Prompt templates

While the plugin is enabled, the plugin **Prompt templates** lists two templates of this plugin:

- **Save the last Metabase query**: the agent saves the last query of the session as a query note.
- **Explain this Metabase query**: the agent explains the query of the open note. It does not run the query.

## Settings

| Setting | Meaning |
| --- | --- |
| MCP server | The name of the Metabase MCP server in the agent CLI. |
| Query folder | The vault folder for the query notes. `{{projectRoot}}` is the folder of the project. |
| Query skill | An optional skill of the vault with your own rules for queries. The agent uses it when the vault has it. |
| Rows in a note | The maximum count of result rows that a query note keeps. |
