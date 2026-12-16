# Metabase

A bundle for Opfold. It adds the plugin Metabase and the skill `metabase-query`. The plugin keeps recurring Metabase queries as notes of the vault. The skill gives the agent the rules for the query and for the note.

## Content

| Kind | Name | Target in the vault |
| --- | --- | --- |
| Plugin | Metabase, from the Opfold library | The plugins of the vault |
| Skill | `metabase-query` | `skills/metabase-query/` |

The setting **Query skill** of the plugin has the default value `metabase-query`. Each action of the plugin uses the skill when the vault has it.

## Install

This bundle is the folder `bundles/metabase/` of the Opfold library `Veams/opfold-library`. The tag `bundles/metabase/v1.0.0` marks the version 1.0.0.

In the app, open **Bundles**, select **Add a bundle**, and search for **Metabase** in the section **Opfold library**.

With the CLI:

```sh
opfold bundle add 'https://github.com/Veams/opfold-library.git//bundles/metabase#bundles/metabase/v1.0.0' --dry-run yes
opfold bundle add 'https://github.com/Veams/opfold-library.git//bundles/metabase#bundles/metabase/v1.0.0'
```

The first command shows each resource and each conflict. The second command installs.

Warning: `--dry-run` needs the value `yes`. Without the value, the command installs.

## After the install

1. Open the page of the plugin Metabase. Approve the plugin, and allow plugins with code in the vault. The view of the plugin needs this approval.
2. Add an Opfold connection to your Metabase MCP server: open **Settings → Connections**, add the address of your server, and log in.
3. Write the name of the connection into the setting **MCP server** of the plugin. The default name is `metabase`.

The bundle has no MCP server preset, because the address of the server is different for each Metabase instance.

## Requirements

- Opfold with the plugin view API `actions.open` and the card button kind `action`.
- A Metabase instance with its MCP server, and a Metabase account with read access only. A prompt cannot enforce the rules of the skill. Limit the data permissions of the account in Metabase.

## Notes

- **Your own rules:** change `skills/metabase-query/SKILL.md` in your vault to add the rules of your team, for example a schema, a time zone, or a currency. An update of the bundle keeps a changed file.
- **Another skill name:** change the setting **Query skill** of the plugin when your vault has its own skill with another name.

## Versions

| Version | Date | Change |
| --- | --- | --- |
| 1.0.0 | 2026-12-16 | First version |
