# Opfold library

The Opfold library holds plugins and bundles for [Opfold](https://github.com/Veams/opfold). Each plugin and each bundle is one folder. The app searches the library in the settings, so you can find and install an entry without a manual download.

Each person can add an entry with a pull request. You do not need an account for Opfold. Read [CONTRIBUTING.md](CONTRIBUTING.md) before you open a pull request.

## Plugins

| Folder | Plugin | Version | Function |
| --- | --- | --- | --- |
| [`plugins/code-graph/`](plugins/code-graph/README.md) | Code Graph | 1.0.0 | Builds a CodeGraph code index in the main checkout of a project repository, for the projects with `code_graph: true`. |
| [`plugins/m365/`](plugins/m365/README.md) | Microsoft 365 | 1.0.0 | Shows the calendar, the unread mails, and the Teams chats. An agent writes them into a project, and sends a mail or a message after your approval. |
| [`plugins/pages/`](plugins/pages/README.md) | Interactive pages | 1.1.0 | Shows the interactive pages of the vault as tiles, for example a quiz or a calculator, with a search and a topic filter. |
| [`plugins/pr-reviews/`](plugins/pr-reviews/README.md) | PR Reviews | 1.2.0 | Lists and archives the reviews of its review folders, starts a review in the background with its skill pr-code-review, and shows a briefing and the findings of each file. |
| [`plugins/worktrees/`](plugins/worktrees/README.md) | Worktrees | 1.0.0 | Lists the git worktrees of the project repositories and removes a clean worktree. |

## Bundles

| Folder | Bundle | Version | Content |
| --- | --- | --- | --- |
| [`bundles/developers/`](bundles/developers/README.md) | Developers | 1.1.0 | 5 personas, the note `Personas`, and the plugins Git, Worktrees, PR reviews, Code Graph, and Terminal turned on |
| [`bundles/insights-team/`](bundles/insights-team/README.md) | Insights team | 1.0.0 | 5 personas, 4 skills, and the team `Insights` with 5 members |
| [`bundles/metabase/`](bundles/metabase/README.md) | Metabase | 1.0.0 | The skill `metabase-query` and the plugin Metabase turned on |

## Install a plugin

In the app, open the Plugins view and select the tab **Plugin library**. Search for the plugin and select **Install**.

With the CLI:

```sh
opfold library list
opfold library install <plugin id>
```

## Install a bundle

In the app, open **Bundles**, select **Add a bundle**, and search in the section **Opfold library**.

With the CLI, add `//bundles/<id>` and the tag of the version to the git address:

```sh
opfold bundle add 'https://github.com/Veams/opfold-library.git//bundles/<id>#bundles/<id>/v<version>' --dry-run yes
opfold bundle add 'https://github.com/Veams/opfold-library.git//bundles/<id>#bundles/<id>/v<version>'
```

Warning: `--dry-run` needs the value `yes`. Without the value, the command installs.

## How the app reads the library

After each merge to `main`, the workflow [Publish](.github/workflows/publish.yml) does two steps:

1. It creates the tag `<kind>s/<id>/v<version>` for each new version, for example `plugins/worktrees/v1.0.0`.
2. It writes `index.json` to the branch `catalog`.

The app reads `https://raw.githubusercontent.com/Veams/opfold-library/catalog/index.json`. Each entry of the index names its folder, its tag, and the commit of the tag. The app installs the files of that commit. When the tag points to another commit, the app stops the install.

To test a library branch, write the index with `node scripts/build-index.mjs --repository <git address> --out <file>`. Then start the app or the CLI with the variable `OPFOLD_LIBRARY_INDEX=<file>`.
