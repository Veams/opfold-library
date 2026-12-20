# Developers

A bundle for Opfold. It adds the generic personas for software development and turns on the plugins for work with a repository.

## Content

| Kind | Name | Target in the vault |
| --- | --- | --- |
| Persona | Principal Architect (`AR`, 56 rules) | `<context>/personas/Principal Architect.md` |
| Persona | Backend Expert (`BE`, 72 rules) | `<context>/personas/Backend Expert.md` |
| Persona | Frontend Expert (`FE`, 85 rules) | `<context>/personas/Frontend Expert.md` |
| Persona | DevOps Expert (`DO`, 63 rules) | `<context>/personas/DevOps Expert.md` |
| Persona | Testing Expert (`TE`, 67 rules) | `<context>/personas/Testing Expert.md` |
| Note | Personas, the list of the personas and the rules for a project persona | `<context>/Personas.md` |
| Plugin | Git, a built-in plugin of the app | turned on |
| Plugin | Terminal, a built-in plugin of the app | turned on |
| Plugin | Worktrees, a plugin of the Opfold library | installed and turned on |
| Plugin | PR reviews, a plugin of the Opfold library | installed and turned on |
| Plugin | Code Graph, a plugin of the Opfold library | installed and turned on |

`<context>` is the context folder of the vault, for example `00 Context`.

## Personas

A persona of this bundle names no language, no framework, and no product. A project adds the rules of its stack in a project file:

1. Create the file `<projects>/<Project>/reference/best-practices/<Persona>.md`.
2. Give the file the frontmatter `extends: generic`.
3. Write only the rules of the project. A project rule can replace a generic rule by its id.

`CI-CD Expert` and `CI/CD Expert` are aliases of DevOps Expert.

## Install

This bundle is the folder `bundles/developers/` of the Opfold library `Veams/opfold-library`. The tag `bundles/developers/v1.1.0` marks the version 1.1.0.

The developer starter of Opfold installs this bundle when it creates a vault.

In the app, open **Bundles**, select **Add a bundle**, and search for **Developers** in the section **Opfold library**.

With the CLI:

```sh
opfold bundle add 'https://github.com/Veams/opfold-library.git//bundles/developers#bundles/developers/v1.1.0' --dry-run yes
opfold bundle add 'https://github.com/Veams/opfold-library.git//bundles/developers#bundles/developers/v1.1.0'
```

The first command shows each resource and each conflict. The second command installs.

Warning: `--dry-run` needs the value `yes`. Without the value, the command installs.

## Notes

- **Existing files:** the install skips each file that the vault has already, for example the Principal Architect of the bundle Insights team. The skipped copy has the same rules with the same ids.
- **Plugins:** the bundle turns a plugin on and never off. The plugins stay on when you remove the bundle.
- **Git:** the plugins Worktrees, PR reviews, and Code Graph need a project with a local repository.
- **Code Graph:** the plugin needs the CodeGraph CLI. It does not install the CLI. Its settings show the install command `npm install -g @colbymchenry/codegraph`. A project uses the index only with `code_graph: true` in its project note.
