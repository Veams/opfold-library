---
name: metabase-query
description: write, run, import, or check a Metabase query note of the plugin Metabase. use when an action of the plugin Metabase names this skill, or when the user asks to answer a data question with Metabase, to save a query as a note, to run saved query notes again, or to check the query notes of a project. read-only on Metabase. follows the setting Personal data of the plugin for rows with personal data. do not use for an analysis report; use a data analysis skill for that.
---

# Metabase Query

The plugin Metabase gives the task, the MCP server, the query folder, and the maximum count of rows. This skill gives the rules for the query and for the note. When the prompt of the plugin and this skill disagree, follow the prompt.

## Sequence

1. **Server.** Use only the read tools of the Metabase MCP server. In an Opfold session, an Opfold connection gives the tools with the names `<server>__<tool>`. When the server is not available or asks for a sign-in, stop and tell the user.
2. **Terms.** Read the glossary of Metabase. A glossary term overrides your own reading of a table or a column. When the question uses a term that the glossary does not define, name your reading as an assumption.
3. **Source.** Find the database and the tables. Prefer a saved question or a model of Metabase when one answers the question. Then the query uses the definitions of the team.
4. **Query.** Write the query in the style of the section "SQL style".
5. **Test.** Run the query one time with `row_limit` 1. Fix each error before the full run.
6. **Run.** Run the query. Copy each number from the result. Never compute a number in your answer.
7. **Note.** Write or update the query note. Read `skills/metabase-query/references/query-note.md` before you write a note.

## SQL style

- Send only `SELECT` statements and `WITH … SELECT` statements.
- Put each value into a template tag, for example `{{from_date}}`. Bind the value with `template_tag_values`, and write it into the field `params` of the block. Never write a value into the SQL text.
- Name each column of the result with `AS`. Use small letters and underscores, for example `orders` or `net_revenue`.
- Aggregate in the query. The result has one row for each group, for example one row for each month. A debug query for one record, for example one user, is an exception when the setting Personal data allows it.
- Give each time series a fixed time range with a start tag, for example `{{from_date}}`. Group by a truncated date, for example `date_trunc('month', created_at)`.
- Sort the result with `ORDER BY`, so two runs give the rows in the same order.
- Use `WITH` for each step of a long query. One step has one purpose.

## Limits

- Never call a tool that writes, for example a tool with a name that ends in `_write`.
- Follow the rule about personal data in the prompt of the plugin. The setting Personal data of the plugin gives this rule. Without a rule in the prompt, write only aggregated results into the vault. Then never write a row with personal data, for example a name, an email address, a phone number, or a street address, and never write a group with fewer than 5 items when the group can name a person.
- Never write a password, a token, or a payment card number into the vault.
- Keep at most the maximum count of rows of the plugin in the section `## Last result`.
- When a run fails, keep the section `## Last result`. Write the error into the run log.
