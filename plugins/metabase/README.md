# Metabase

The plugin keeps recurring Metabase queries as notes of the vault. An agent answers questions from the data, runs the saved queries, and checks the query notes. The agent uses the Metabase MCP server of your agent CLI.

## Install

1. Open the Plugins view of Opfold and select the tab **Plugin library**.
2. Search for **Metabase** and select **Install**.
3. The plugin has a view with code. Turn on **Allow plugins with code in this vault**.
4. Turn on the plugin and approve its permissions.

| Permission | Why the view needs it |
| --- | --- |
| `vault.write:` for each project folder of the vault starters: `02 Projects`, `02 Projekte`, `02 Initiatives`, `02 Initiativen`, `02 Areas`, `02 Bereiche`, `02 Courses`, `02 Kurse` | The view reads the query notes in the query folder of each project. The button **Delete** deletes a query note. The view changes no other file. |
| `files.open` | **Open the note** shows a note in the file panel. |
| `actions.open` | The buttons of the view open the form of an action. The action starts only when you select **Start**. |
| `events:files:changed` | The view reads the notes again after an agent run changes a note. |

The view has no network access. It reads the notes, and it deletes a note only after you confirm it.

## Connect Metabase

1. Open **Settings → Connections** and add a remote MCP server with the name `metabase` and the address of your server, for example `https://metabase.example.com/api/metabase-mcp`.
2. Select **Login** and sign in to Metabase in the browser. The keychain of the system stores the tokens.
3. Keep `metabase` in the setting **MCP server** of the plugin. The setting holds the name, not the address.

An MCP server of your agent CLI with the same name also works. See the [Metabase MCP docs](https://www.metabase.com/docs/latest/ai/mcp).

## What it needs

- A Metabase instance with the MCP server.
- A version of Opfold with the card button kind `action` and the host method `actions.open` ([Veams/opfold#195](https://github.com/Veams/opfold/pull/195)). In an older version, **Run again** and the buttons of the view do not work.
- For background runs and the running mark: a version of Opfold with the action field `background` and the host method `actions.runs` ([Veams/opfold#204](https://github.com/Veams/opfold/pull/204)). In an older version, each action opens the chat as before, and the view shows no running mark.
- For the composer and the card chart: a version of Opfold with the permission `actions.start` and the card section formats `code` and `chart` ([Veams/opfold#205](https://github.com/Veams/opfold/pull/205)). An older version cannot load this version of the plugin, because it does not know the permission `actions.start`.
- For the button **Delete**: a version of Opfold with the host method `vault.delete` ([Veams/opfold#201](https://github.com/Veams/opfold/pull/201)). An older version shows a message. Delete the note in the file panel instead.
- The view finds the projects in the project folder of the vault starter, for example `02 Projects`, `02 Initiatives`, `02 Areas`, or `02 Courses`, in English or in German. The setting **Projects folder** names one folder. When the setting is empty, the view reads each starter project folder that the vault has. The plugin has a permission only for these folders. A vault with another project folder shows a message in the view. The actions and the cards still work.

The plugin stores no token and no password. The agent CLI holds the sign-in. Each call runs with the Metabase permissions of the person who signed in.

## The view

The icon of the plugin opens the view in the main area:

- The chips at the top show the count of the query notes, the failed notes, the runs that run now, the date of the last run, and the MCP server. A click on the chip of the failed notes shows them. A click on the chip of the runs opens the tab **Runs**. The tooltip of the server chip names the query folder.
- The composer below the chips starts an action of the plugin: **Ask**, **New query**, **Import**, and **Check**. A click on the field or on a mode opens the form of the mode in the view. A question and a request get a text area over the full width. **Cmd+Enter** or **Ctrl+Enter** starts the action. **Esc** closes the form.
- **Ask** opens the chat, because the answer is in the chat. **New query** and **Import** run in the background, and the view shows the new note. **Check** runs hidden and writes a report into the outputs folder of the project.
- Three tabs follow: **Queries**, **Board**, and **Runs**. The view opens with **Queries**.
- **Queries** has a search, the filters for the project, the cadence, and the status, and the table of the query notes. Select notes with the checkboxes, then select **Run selected**. A click on a row shows the note on the right: the last result as a chart or as a table, the query with SQL colors (collapsed first), the last lines of the run log, and the error of a failed run. The field **Project** moves the note into the query folder of another project after a confirmation. The view writes the new file and deletes the old file. It refuses the move when the other project has a file with the same name.
- **Board** shows the chart of each pinned query note. The pin button of a note adds the note to the board or removes it. The trash button next to it deletes the note after a confirmation. The board shows at most eight charts. Each chart has its own type switch.
- **Runs** shows the runs that run now with a spinner, and the lines of the run logs of all notes. The newest run is first. A click on a query opens it in the tab **Queries**.
- The chart has four types: bar, line, area, and doughnut. The note keeps its pin in the frontmatter field `pinned: true`. The block keeps its chart type in its field `chartType`. So the board and the card of the note show the same chart on each computer. The x-axis hides the labels that do not fit, so the labels never overlap. A doughnut shows at most eight slices. The rows after the seventh row go into the slice "Other".
- **Run again** on a note with template tags, for example `{{email}}`, shows a field for each tag. Each field holds the value of the last run. Change a value, then select **Run with these values**. The note keeps the template tags, so you do not change the note for a new value.
- The view starts each action itself. The form of the app opens only when a start fails, for example without an agent in the chat. The form then shows the error and the values of the view.
- A run and a check are hidden: when the run ends without an error, Opfold moves the session into the archive. A failed run stays in the session list and shows a notice. The Storage settings restore an archived session. A new query and an import stay in the session group **Metabase**.
- A background run uses the agent of the chat. Select an agent in the chat before the first run.
- **Delete** asks for a confirmation. Then the app deletes the note file. You cannot undo this in Opfold.
- The view draws the charts with [Chart.js](https://www.chartjs.org) 4.6.3 (MIT License). The view holds the library, because a plugin view cannot load a file.
- The view uses the background and the colors of Opfold. It follows a theme change without a reload.

## Actions

| Action | Inputs | What the agent does |
| --- | --- | --- |
| Ask Metabase | Project, question | Answers the question from the data. Shows the query and the result. Then asks whether to save the query as a note. |
| New Metabase query | Project, title, request | Creates the query note. Writes the query, runs it, and writes the result into the note. |
| Run saved Metabase queries | One or more query notes, and optional values | Runs each query, compares the result with the last result, and updates the note. The values replace `params` for this run, for example `email=anna@example.com`. The run writes the used values into `params`. |
| Import a Metabase question | Project, address or id, title | Creates a query note for a saved question and runs the question one time. |
| Check the query notes | Project | Runs each query note of the project with one row. Writes a report with each failed query. |

Ask opens a chat session with the prompt. The other actions run in a background session.

## Rules of the agent

Each prompt gives the agent these rules:

- Use only the read tools of the MCP server. Never call a tool that writes.
- Send only `SELECT` statements and `WITH … SELECT` statements.
- Put each value into a template tag of the SQL, for example `{{from_date}}`. Never write a value into the SQL text.
- Read the glossary of Metabase first. A glossary term overrides the reading of the agent.
- Follow the setting **Personal data**. The default is **Never**: the agent writes only aggregated results into the vault and no row with personal data.

A prompt cannot enforce these rules. Use a Metabase account with read access only, and limit its data permissions in Metabase. For a scheduled session, also deny the write tools in the settings of your agent CLI.

## The query note

Each recurring query is one note in the query folder of a project. The default folder is `queries` in the project folder.

| Part | Content |
| --- | --- |
| Frontmatter | `tags: [metabase-query]`, `project`, `cadence`, `lastRun`, `lastStatus`, `lastRows`, and optional `pinned` |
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
chartType: line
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
| `chartType` | Optional. The chart type of the card: `bar`, `line`, `area`, or `doughnut`. Without it, a result with dates gets a line chart, and another result gets a bar chart. |

A block of the kind `card` has no query part.

## The card

The note shows the block as a card with the title, the kind, the database, and the parameters. Below them, the card shows the chart of the first table with numbers after the block, with the type of the field `chartType`. A table without numbers, for example the table in `## Definitions`, does not count. The search stops at the next `metabase-query` block, so each block of a note shows its own table. Then the card shows the query with SQL colors. A card in a chat answer has no note, so it shows no chart.

| Button | Result |
| --- | --- |
| Run again | Opens the form of **Run saved Metabase queries** with this note. You can change the selection or close the form. The action starts only when you select **Start**. |
| Run with other values | Opens the same form with the field **Values**. The field holds the values of `params`. Change a value for this run. The button shows only when the block has `params`. |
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
| Projects folder | The vault folder with one folder for each project, for example `02 Projects`. When it is empty, the view reads each project folder of the vault starters that the vault has. |
| Query folder | The vault folder for the query notes. `{{projectRoot}}` is the folder of the project. |
| Query skill | An optional skill of the vault with your own rules for queries. The agent uses it when the vault has it. |
| Rows in a note | The maximum count of result rows that a query note keeps. |
| Personal data | Where the agent can show rows with personal data, for example a name or an email address. **Never** (default): only aggregated results. **Only in the chat**: the chat shows the rows, and the vault gets only aggregated results. **Also in the notes**: the notes and `params` can hold personal data. Select it only for a private vault. |
| Agent of a background task | The agent, the model, and the effort of each action in the background: a new query, a run, an import, and a check. The picker is the same as in the chat. Without an agent, the task uses the agent of the chat. An app without this setting always uses the agent of the chat. |
