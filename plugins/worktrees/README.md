# Worktrees

A workflow run creates a git worktree for a task with `worktree: true`. The worktrees stay on the disk after the task
ends. This plugin lists them, so you can see which worktree is old and how much space it uses.

## Install

1. Open the Plugins view of Opfold and select the tab **Plugin library**.
2. Search for **Worktrees** and select **Install**.
3. The plugin has a view with code. Turn on **Allow plugins with code in this vault**.
4. Turn on the plugin and approve its permissions: `worktrees` and `files.open`.

## What the view shows

One row for each worktree of each project repository:

| Value | Source |
| --- | --- |
| Branch | `git worktree list` of the repository |
| Task | The task of the project whose `branch` value is the branch of the worktree. Select the row to open the task file. |
| Size | The size of the folder on the disk, after you select **Measure the sizes** |
| Age | The date of the last commit of the worktree |
| Changes | The count of the changed and the new files (`git status`) |

The main checkout of a repository is not in the list. The top of the view shows the count of all worktrees, of the clean
worktrees, of the changed worktrees, and the measured size.

## How to remove a worktree

1. Select the trash button of a row.
2. Select **Remove** in the row to confirm.

The plugin runs `git worktree remove` without the force option. Git refuses a worktree with a changed file or a new
file, so the plugin cannot remove work that is not committed. The branch stays in the repository.

## How to remove all clean worktrees

1. Select **Remove all clean** at the top of the view. The button shows the count of the clean worktrees.
2. Select **Remove all** to confirm.

The plugin removes the clean worktrees one after the other with the same git command. A worktree with a changed file or
a new file stays. When git refuses a worktree, the view shows the error, and the plugin continues with the next worktree.

## Theme

The view uses the colors of the Opfold theme and has a transparent background. It changes with the light theme and the
dark theme of the app.

## Limits

- The plugin reads only the repositories of the projects of this vault (the `local` value of the project note).
- The list does not measure the sizes, because a large folder takes seconds. The button **Measure the sizes** measures one worktree after the other.
- The plugin does not delete a branch and does not prune a worktree whose folder is gone.
