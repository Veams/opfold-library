# Sub-tasks

A bundle for Opfold. It adds two task types for work in parts: a task with sub-tasks, and a sub-task.

## Content

| Kind | Name | Target in the vault |
| --- | --- | --- |
| Task type | Task with sub-tasks (`breakdown`) | `<context>/task-types/breakdown.yaml` |
| Task type | Sub-task (`subtask`) | `<context>/task-types/subtask.yaml` |

`<context>` is the context folder of the vault, for example `00 Context`. A vault in German gets the German names, state titles, and headings.

## The task types

**Task with sub-tasks.** The task page shows the section "Sub-tasks" as a check list with a progress bar. Each item of the check list can become a sub-task:

- A **step** is a file in the task folder. Its check mark is its state.
- A **child task** is a full task with its own state, card, and files. The child gets the type Sub-task, because the type names it in the key `childType`.

**Sub-task.** The title of a new sub-task starts with the id of its parent task, for example `task-002 › Map the account fields`. The key `titleTemplate` sets this title. The task page of a sub-task shows a link to its parent task.

Both types extend the default type of the vault with `extends: default`. Each type file holds only its changes. The types keep the states, the properties, the files, and the areas of the default type:

- In a vault of the developer starter, the types have the states and the files of the development flow.
- In a vault without its own default type, the types have the states of the built-in type: `created`, `in-progress`, and `completed`.

A change of the default type also changes the two types.

## Use

1. Create a task of the type **Task with sub-tasks**.
2. Select what each sub-task becomes:
   - **Check list**: an item of the check list. This is the default. You can make a step or a child task from each item later.
   - **Steps**: a step file for each sub-task.
   - **Child tasks**: a child task of the type Sub-task for each sub-task.
3. Type a sub-task into the field below **Sub-tasks**, and press Enter or the plus button. Do this for each sub-task. The button ✕ removes a sub-task from the list.
4. On the task page, the field at the end of the check list "Sub-tasks" adds more sub-tasks. Type the text and press Enter.
5. Point to an item to show its two buttons: one makes a step file, and one makes a child task.

The skill `task-creation` also asks for the sub-tasks when you create a task of this type in a chat session.

## Install

This bundle is the folder `bundles/sub-tasks/` of the Opfold library `Veams/opfold-library`. The tag `bundles/sub-tasks/v1.0.1` marks the version 1.0.1.

In the app, open **Bundles**, select **Add a bundle**, and search for **Sub-tasks** in the section **Opfold library**.

With the CLI:

```sh
opfold bundle add 'https://github.com/Veams/opfold-library.git//bundles/sub-tasks#bundles/sub-tasks/v1.0.1' --dry-run yes
opfold bundle add 'https://github.com/Veams/opfold-library.git//bundles/sub-tasks#bundles/sub-tasks/v1.0.1'
```

The first command shows each resource and each conflict. The second command installs.

Warning: `--dry-run` needs the value `yes`. Without the value, the command installs.

## Notes

- **Opfold version:** the key `extends` needs an Opfold version with task types that extend a type. An older version shows a problem for each of the two type files. The keys `childType` and `titleTemplate` need an Opfold version with sub-tasks. The field **Sub-tasks** of the task form and the field for a new item on the task page need a newer Opfold version.
- **Board:** a board shows a task in the lane that names its state. When no lane names `in-progress`, the board shows the task in the column of the other states. Add `in-progress` to a lane in **Settings > Tasks > Lanes**.
- **Remove:** `opfold bundle remove sub-tasks` removes the type files that you did not change. The tasks keep their type. A task with a type that the vault does not have uses the default type.
