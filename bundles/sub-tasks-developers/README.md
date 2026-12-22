# Sub-tasks for developers

A bundle for Opfold. It adds two task types for development work in parts: a task with sub-tasks, and a sub-task.

## Content

| Kind | Name | Target in the vault |
| --- | --- | --- |
| Task type | Task with sub-tasks (`breakdown`) | `<context>/task-types/breakdown.yaml` |
| Task type | Sub-task (`subtask`) | `<context>/task-types/subtask.yaml` |

`<context>` is the context folder of the vault, for example `00 Context`. A vault in German gets the German names, state titles, and labels.

## The task types

Both types have the states, the properties, the files, and the working areas of the built-in task type of Opfold. The skills of the developer starter, for example `task-planning` and `code-implementation`, work with them, and the lanes of the developer board show them.

**Task with sub-tasks.** The task page is the page of the built-in type with one more block: the section "Sub-tasks" as a check list with a progress bar, below the goal. Each item of the check list can become a sub-task:

- A **step** is a file in the task folder. Its check mark is its state.
- A **child task** is a full task with its own state, card, and files. The child gets the type Sub-task, because the type names it in the key `childType`.

**Sub-task.** The title of a new sub-task starts with the id of its parent task, for example `task-002 › Build the API client`. The key `titleTemplate` sets this title. The task page of a sub-task shows a link to its parent task.

## Install

This bundle is the folder `bundles/sub-tasks-developers/` of the Opfold library `Veams/opfold-library`. The tag `bundles/sub-tasks-developers/v1.0.0` marks the version 1.0.0.

In the app, open **Bundles**, select **Add a bundle**, and search for **Sub-tasks for developers** in the section **Opfold library**.

With the CLI:

```sh
opfold bundle add 'https://github.com/Veams/opfold-library.git//bundles/sub-tasks-developers#bundles/sub-tasks-developers/v1.0.0' --dry-run yes
opfold bundle add 'https://github.com/Veams/opfold-library.git//bundles/sub-tasks-developers#bundles/sub-tasks-developers/v1.0.0'
```

The first command shows each resource and each conflict. The second command installs.

Warning: `--dry-run` needs the value `yes`. Without the value, the command installs.

## Notes

- **Opfold version:** the keys `childType` and `titleTemplate` need an Opfold version with sub-tasks. An older version ignores the keys.
- **Built-in type:** the two types copy the built-in task type of their release. A later change of the built-in type does not change them.
- **Other bundle:** the bundle Sub-tasks has the same two types with three simple states. Install only one of the two bundles. The install skips a type file that the vault has already.
- **Remove:** `opfold bundle remove sub-tasks-developers` removes the type files that you did not change. The tasks keep their type. A task with a type that the vault does not have uses the default type.
