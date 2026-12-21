# PR Reviews

The plugin lists the reviews of your pull requests and starts a new review. An agent reviews the pull request in the background. The agent writes a briefing and the findings of each file into the review note. You read each finding, select the good ones, and post them to GitHub from the note.

![Review cards in a review note](docs/review-cards.png)

## Install

1. Open the Plugins view of Opfold and select the tab **Plugin library**.
2. Search for **PR Reviews** and select **Install**.
3. Turn on the plugin.

The plugin has a view and a card with code. The app asks for these permissions before the code runs:

- `vault.read:04 Reviews`: read the review notes in the folder `04 Reviews`.
- `files.open`: open a review note.
- `actions.open`: open the form **Review a pull request**, and see the reviews that run now.
- `events:files:changed`: show a review note again when the agent changes it.

## The view PR Reviews

Select the icon of the plugin in the icon bar. The view shows one list for each project. The newest review is at the top.

Each row shows the title, the number, the branch, and the date of the pull request. The side of the row shows the count of the findings and the verdict. A finished review shows **Done**. A spinner shows a review that runs now. Select a row to open the review note.

The search field finds a review by its title, its number, its branch, or its project.

The view reads only the folder `04 Reviews` and its subfolders. When the setting **Review folder** names another folder, the view shows only the reviews that run now.

## How to start a review

1. Open the view PR Reviews.
2. Select **Review a pull request**.
3. Select the project and the pull request.
4. Select **Start**.

The plugin creates the review note first. Then the review runs in the background, and the window stays on its view. The agent uses the chat agent of the app. The view shows the run with a spinner. When the review ends, the row shows the verdict and the findings.

## The review note

The note is a briefing that you read from the top to the bottom. The findings follow, sorted by file:

1. The block `pr-review` with the verdict, the findings by severity, and three answers about the pull request.
2. **How the change works**: a Mermaid diagram of the changed code.
3. **Risks**: the risks that affect more than one file.
4. **Findings**: one heading for each file, with the cards of its findings. The comments without a line come last, below **General**.
5. The block `pr-actions` with the buttons for the pull request.
6. The reference sections: the acceptance criteria, the changed files, the open questions, and the details of the review.

The skill of the review writes this note. The skill `pr-code-review` of the Opfold developer starter uses this order.

### The briefing

A block with the language `pr-review` shows the verdict. The first part holds the fields. The verdict text and the three answers follow, each after a line with `---`.

```pr-review
repo: acme/shop
pr: 42
verdict: changes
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
| `critical`, `high`, `medium`, `low`, `note` | The count of the findings of each severity. |

### The finding cards

A finding is a code block with the language `pr-comment`. The first part holds the fields. The comment and the code context follow, each after a line with `---`. The card shows the code context first and the comment below it.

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

The title of the card is the number and the title of the finding. A card without a title shows the file and the line. The line below the title shows the severity, the priority, the line, and the reviewer.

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

## Prompt templates

While the plugin is enabled, the plugin **Prompt templates** lists two templates of this plugin:

- **Address GitHub comments**: the agent addresses the comments of the pull request on GitHub. It asks you before an important decision and gives a recommendation. Then it finalizes the task.
- **Address review comments**: the agent addresses each finding and each comment of the review file. It asks you when a point is not clear. Then it finalizes the task.

## Settings

| Setting | Meaning |
| --- | --- |
| Review folder | The vault folder for the review notes. |
| File name | The name of a review note, with placeholders such as `{{number}}` and `{{slug}}`. |
| Review skill | The skill that the agent uses. |
| Sub agents | A review without sub agents is slower and uses fewer tokens. |

## What it needs

- The GitHub CLI `gh` is on your PATH and has a login.
- The chat of the app has an agent. A review in the background uses this agent.
