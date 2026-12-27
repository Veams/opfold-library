# PR Reviews

The plugin lists the reviews of your pull requests and starts a new review. An agent reviews the pull request in the background. The agent writes a briefing and the findings of each file into the review note. You read each finding, select the good ones, and post them to GitHub from the note.

![The briefing and the findings by file in a review note](docs/review-note.png)

## Install

1. Open the Plugins view of Opfold and select the tab **Plugin library**.
2. Search for **PR Reviews** and select **Install**.
3. Turn on the plugin.

The plugin has a view and a card with code. The app asks for these permissions before the code runs:

- `vault.read:{{setting.reviewFolders}}`: read the review notes in the folders of the setting **Review folders**. You approve this permission one time. When you add a folder to the setting later, the plugin can read that folder also. The plugin cannot change the setting.
- `notes.write:archived`: set the value `archived` in the frontmatter of a note in these folders. The view uses it to archive and to restore a review. The plugin can change no other value and no text of a note.
- `files.open`: open a review note.
- `actions.open`: open the form **Review a pull request**, and see the reviews that run now.
- `events:files:changed`: show a review note again when the agent changes it.

## The view PR Reviews

Select the icon of the plugin in the icon bar. The view shows one list for each project. The newest review is at the top.

Each row shows the title, the number, the branch, and the date of the pull request. The side of the row shows one small box for each severity with findings, for example `1M 3L`, and the verdict. A finished review shows **Done**. A spinner shows a review that runs now. Select a row to open the review note.

The search field finds a review by its title, its number, its branch, or its project. Below the search field, two filters and one switch change the list:

- **Status**: all reviews, or only the reviews that run, the open reviews, or the reviews that are done. Each chip shows its count.
- **Project**: select one or more projects. The chips show only when the reviews have two or more projects.
- **Group by**: the project, the status, the verdict, or no group. The verdict is in the text of a note. A note without a loaded text is thus in the group **Not loaded**.

The list shows the first 25 matching review notes and reads the text of only these notes. Select **Load more** to show the next 25. A change of the search or of a filter starts with 25 again. The counts of the filters contain all reviews that are not archived, also before their text loads. When a note does not load, its row shows **Try again**.

### Archive a review

Select **Archive** in the row of a review. The plugin writes `archived: true` into the frontmatter of the note. The note stays in its folder, and its `status` does not change. A review that runs now has no button **Archive**, because its agent writes the note.

The button **Show archived** below the list shows the archived reviews. The view reads their text only after this click, also in steps of 25. The search and the filters do not apply to the archived reviews. Select **Restore** to write `archived: false` and to move the review back into the list.

### Unchecked notes

The app does not give the frontmatter of each note, for example when the frontmatter is larger than 4 KB or when the note is a link. The view then cannot know if the note is a review or if it is archived. It does not read such a note and does not count it. The button **Show unchecked notes** below the list shows the file names. Select a file name to open the note.

The view reads the folders of the setting **Review folders** and their subfolders. The default is `04 Reviews`. A project can keep its reviews in its own folder, for example `02 Projects/Shop/reviews`. Add that folder to the setting, one folder on each line. When the view cannot read a folder, it shows the folder in a notice and lists the reviews of the other folders.

## How to start a review

1. Open the view PR Reviews.
2. Select **Review a pull request**.
3. Select the project and the pull request.
4. Select **Start**.

The plugin creates the review note first. Then the review runs in the background, and the window stays on its view. The view shows the run with a spinner. When the review ends, the row shows the verdict and the findings.

The setting **Agent of a review** selects the agent, the model, and the effort of the review. The default is the agent of the chat.

Before the review starts, the app reads the pull request with `gh`. The note gets the repository, the branch, and the base branch in its frontmatter. The prompt of the agent gets the section **Pull request**: the facts, the description, and the commits. Thus the agent does not fetch them again.

## The review note

The note is a briefing that you read from the top to the bottom. The findings follow, sorted by file:

1. The block `pr-review`: a line with the facts of the pull request, the verdict in one sentence, and three answers about the pull request.
2. **How the change works**: a Mermaid diagram of the changed code.
3. **Risks**: the risks that affect more than one file.
4. **Findings by file**: one box for each file. The box shows the path of the file, and for each finding the line, the code, and the comment. The comments without a line come last, in the box **General comments**.
5. The block `pr-actions`: the bar with the buttons for the pull request.
6. **More**: one closed card for each reference part: the acceptance criteria, the changed files, the open questions, and the details of the review.

The skill `pr-code-review` writes this note. The plugin installs the skill.

### The briefing

A block with the language `pr-review` shows the briefing. Select the repository and the number in the line of the facts to open the pull request. The first part holds the fields. The verdict text and the three answers follow, each after a line with `---`.

```pr-review
repo: acme/shop
pr: 42
verdict: changes
branch: feat/discount
base: main
author: octocat
files: 4
additions: 120
deletions: 8
critical: 0
high: 0
medium: 1
low: 2
note: 3
---
The total ignores the discount. The checkout thus charges too much for each discounted item.
---
- **Why is this PR necessary?** Ticket SHOP-12 asks for a discount at the checkout.
- **What problem does it solve?** A customer with a voucher gets the lower price.
- **Is there a cheaper alternative?** No. The discount must change the total.
```

| Field | Values |
| --- | --- |
| `verdict` | `changes` (request changes), `comment`, or `approve`. |
| `branch`, `base`, `author`, `files`, `additions`, `deletions` | The facts of the pull request. Each field is optional. |
| `critical`, `high`, `medium`, `low`, `note` | The count of the findings of each severity. |

### The finding cards

A finding is a code block with the language `pr-comment`. The first part holds the fields. The comment and the code context follow, each after a line with `---`. The card shows the line, the code context, and the comment below it.

The neighbor cards of one file show as one box with the path of the file at the top. Two cards are neighbors when only empty lines are between them. A heading or a sentence between two cards starts a new box.

```pr-comment
repo: acme/shop
pr: 42
id: 1
title: The total ignores the discount
severity: medium
priority: must fix
author: Principal Architect
path: src/cart.ts
line: 18
side: RIGHT
---
The total ignores the discount. Subtract the discount before the tax.
---
-  const total = price * quantity;
+  const total = (price - discount) * quantity;
```

The head of the comment shows the checkbox, the severity, the number, and the title of the finding. The priority and the reviewer are on the right. A card without a title shows the file and the line.

A block with the language `pr-actions` shows the buttons for the pull request:

```pr-actions
repo: acme/shop
pr: 42
---
Select the comments above. Then post them.
```

| Button | Result |
| --- | --- |
| Copy comment | Copies the text of the comment. |
| Open PR | Opens the pull request in the browser. |
| Post selected | Posts the selected comments of a pull request as one review. A comment on a line goes to that line. Each other comment goes into the text of the review. The app asks before it posts. |
| Approve PR | Approves the pull request. The app asks before it approves. |

A block with the language `pr-details` shows a closed card with a title and one short line. Open the card to read the Markdown of its second part:

```pr-details
title: Open questions
summary: 1 question
---
1. Does the discount apply to the shipping costs?
```

## The skill pr-code-review

While the plugin is enabled, it installs the skill `pr-code-review` into the skills folder of the vault. The skill reviews the pull request with the personas of the project, the principal architect, and the Coding Guidelines. Then it writes the review note.

- An update of the plugin replaces each file of the skill that you did not change. A file that you changed stays as it is.
- A vault of an older developer starter has its own copy of the skill. When you did not change that copy, the plugin takes it over. Else the vault keeps its copy. To use the copy of the plugin, run `opfold plugin sync-skills --force pr-code-review`. The command replaces the files of the vault copy.

## Prompt templates

While the plugin is enabled, the plugin **Prompt templates** lists two templates of this plugin:

- **Address GitHub comments**: the agent addresses the comments of the pull request on GitHub. It asks you before an important decision and gives a recommendation. Then it finalizes the task.
- **Address review comments**: the agent addresses each finding and each comment of the review file. It asks you when a point is not clear. Then it finalizes the task.

## Settings

| Setting | Meaning |
| --- | --- |
| Folder of a new review | The vault folder for a new review note. `{{reviews}}` is the reviews folder of the project. |
| Review folders | The folders that the view lists, one folder on each line. The plugin can read only these folders. |
| File name | The name of a review note, with placeholders such as `{{number}}` and `{{slug}}`. |
| Review skill | The skill that the agent uses. |
| Agent of a review | The agent, the model, and the effort of a review in the background. The default is the agent of the chat. |
| Sub agents | A review without sub agents is slower and uses fewer tokens. |

## What it needs

- Opfold with the permission `notes.write:<key>`, the method `notes.setProperty`, and the parameter `frontmatter` of `vault.list`. An older app refuses this version with the error "unknown permission" and keeps the installed version. Update the app first. After the update of the plugin, approve its permissions again.
- Opfold with the permission `vault.read:{{setting.<key>}}`. An older app reads no review folder, so the view shows only the reviews that run now.
- Opfold with the placeholders `{{pr.*}}` of an action. An older app does not read the pull request before the review. Then the agent reads it with `gh pr view`.
- Opfold with the card layout `frame`. An older app shows the briefing, the findings, and the bar in its own cards, with less design.
- Opfold with the field `agentSetting` of an action. An older app ignores the setting **Agent of a review** and uses the agent of the chat.
- The GitHub CLI `gh` is on your PATH and has a login.
- The chat of the app has an agent, or the setting **Agent of a review** names one.
