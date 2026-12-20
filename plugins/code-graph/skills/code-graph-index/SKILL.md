---
name: code-graph-index
description: build or refresh the CodeGraph code index of a project repository. use when the user asks to index code, to create a code graph or a code index, to sync or rebuild the code graph, or to re-index a repository. resolve the repository with `opfold kit resolve project`, then run codegraph init, sync, or index in the main checkout. never run it in a git worktree.
version: 1.0.0
source: plugin:code-graph
---

# Code Graph Index

This skill builds and refreshes the code index of a project repository with the CodeGraph CLI (`codegraph`). CodeGraph reads the code with tree-sitter and writes the symbols, the files, and the calls into `<repository>/.codegraph/codegraph.db`. An agent reads the index through the MCP server (`codegraph serve --mcp`) or the CLI.

The plugin Code Graph installs this skill. The bolt menu of a project card also has the items "Set up the code graph" and "Sync the code graph". These items run without an agent.

## When to use

- The user asks to index the code, or to create, build, sync, or rebuild a code graph or a code index.
- The user names a project and wants a refresh of its index.

## When not to use

- The user only asks a question about the code. Use the `codegraph_*` MCP tools or `codegraph query` on the existing index.
- The project is not clear. Ask which project to index. Do not guess between projects.

## Prerequisite

Run `codegraph --version`. When the command is not found, stop. Tell the user to install CodeGraph with `npm install -g @colbymchenry/codegraph`.

## Workflow

1. Find the project.
   1. Use the project that the user names.
   2. Else use the project of the open task or of the open project note.
   3. Else ask the user.
2. Run `opfold kit resolve project "<project>"`.
   - When `repo.path` is `null`, stop. Tell the user to set the property `local` of the project note.
   - When `repo.exists` is false, stop. Tell the user to update `local` or to clone the repository.
3. Use `repo.absolutePath` as the repository path.
4. Run `git -C "<repository path>" rev-parse --git-dir --git-common-dir`. When the two lines are not the same path, the path is a git worktree. Then stop and tell the user.
5. Tell the user the project, the repository path, and the command that you will run.
6. Run one command:

   | Case | Command |
   | --- | --- |
   | The file `.codegraph/codegraph.db` does not exist | `codegraph init "<repository path>"` |
   | The index exists | `codegraph sync "<repository path>"` |
   | The user asks for a full rebuild | `codegraph index "<repository path>" --force` |
   | A lock stops the run | `codegraph unlock "<repository path>"`, then the same command again |

7. Run `git -C "<repository path>" check-ignore -q .codegraph`. When the command fails, add the line `.codegraph/` to the file `.git/info/exclude` of the repository. Do not change the file `.gitignore`.
8. Run `codegraph status "<repository path>"`. Show its output without a change.
9. When `repo.codeGraph` of step 2 is false, tell the user: the skills use the index only after `code_graph: true` in the project note. The menu item "Set up the code graph" of the project card sets the value.

## Rules

- Take the repository path only from the resolver output. Do not search the file system for a repository.
- Run codegraph only in the main checkout. A git worktree never gets a `.codegraph/` folder.
- Do not change the project note.
- Do not commit the index.
- Do not add a flag that the user did not ask for.

## Use the index

- MCP: `codegraph_explore` first, then `codegraph_search`, `codegraph_callers`, `codegraph_callees`, and `codegraph_impact`. Give the repository path as `projectPath` in each call, because a vault session does not start in the repository folder.
- CLI: `codegraph query "<symbol>"`, `codegraph callers|callees|impact "<symbol>"`.
