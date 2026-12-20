The plugin builds a code index of a project repository with the [CodeGraph](https://github.com/colbymchenry/codegraph) CLI. CodeGraph reads the code with tree-sitter and writes the symbols, the files, and the calls into a local SQLite file. With the index, an agent finds a symbol, its callers, and the effect of a change with one query. The agent does not read each file.

The index is opt-in for each project. Only a project with `code_graph: true` in its project note uses the index. The skills of the vault read this value through `opfold kit resolve project`.

## What the plugin needs

The CodeGraph CLI must be on the computer. The plugin does not install it. When the CLI is not found, the settings of the plugin show this command:

```bash
npm install -g @colbymchenry/codegraph
```

The project note must have the property `local` with the path of the repository.

## Install

1. Open the Plugins view of Opfold and select the tab **Plugin library**.
2. Search for **Code Graph** and select **Install**.
3. Turn on the plugin.

The plugin has a view and a dashboard widget with code. The app asks for these permissions before the code runs:

- `projects`: list the projects and read the time of the index file in a repository.
- `projects.write:code_graph`: set `code_graph` in a project note.
- `commands`: run the commands of the plugin, for example `codegraph sync`, in the repository of a project.
- `files.open`: open a project note.

The plugin installs the skill `code-graph-index` into the skills folder of the vault. With the skill, an agent builds or syncs an index when you ask for it in a chat, for example "index the code of SME Hub". A vault of the developer starter already has this skill. When you did not change that copy, the plugin takes it over. When you changed it, the plugin keeps your copy.

## Set up a project

1. Open the Projects view.
2. Select the bolt button of the project card.
3. Select **Set up the code graph**.

The menu shows **Set up the code graph** only for a project with a repository and without `code_graph: true`. The view **Code Graph** has the same item in the menu of each row.

The app runs these steps without an agent. The project card shows the progress and the result.

1. The script `prepare-repo.mjs` stops when the repository path is a git worktree. Else it adds `.codegraph/` to the file `.git/info/exclude` of the repository. The file `.gitignore` stays the same.
2. `codegraph init` builds the index.
3. The app sets `code_graph: true` in the project note.

## Sync the index

The bolt button of a project card with `code_graph: true` shows **Sync the code graph**. The item runs `codegraph sync` in the repository. Start it after a large change of the main checkout, for example after a `git pull`.

## The view Code Graph

The view shows the index of each project repository, the oldest sync first. Each row shows the time of the last sync and the count of the files that changed after it. The menu of a row syncs, rebuilds, or unlocks the index, and turns the index on or off for the project. **Sync all with changes** syncs each project with changed files.

## The dashboard widget

Select the plus button of the dashboard and add **Code graph freshness**. The widget shows only the projects with changed files or with a failed sync, each with a **Sync** button. When each index is up to date, the widget says so.

You can add more than one copy. Select **Customize**, then the settings button of a copy, and select a project. That copy then shows only this project.

## Use the index in an agent session

The agent reads the index through the MCP server of CodeGraph. Add the server one time for each agent CLI:

```bash
claude mcp add --scope user codegraph -- codegraph serve --mcp
```

```bash
codex mcp add codegraph -- codegraph serve --mcp
```

A session in the vault does not start in the repository folder. Thus the agent must give the repository path as `projectPath` in each call of a `codegraph_*` tool.

## Limits

- The index is only in the main checkout of the repository. The plugin does not index a git worktree. Thus a query shows the code of the main checkout, not the code of a task branch.
- The plugin does not sync the index after each change. CodeGraph updates the index when its MCP server starts and while the server runs.
- To turn off the index for a project, set `code_graph: false` in the project note. To remove the index, run `codegraph uninit "<repository path>"`.
