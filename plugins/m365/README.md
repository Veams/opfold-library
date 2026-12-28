# Microsoft 365

The plugin shows your calendar, your unread mails, and your Teams chats. An agent reads your mails, your calendar, your Teams chats, and your Teams channels, and writes them into a project. With the write access, an agent can also prepare a mail, an event, or a message. Opfold shows you the full content and sends it only after your approval.

The plugin works with Claude and with Codex. It is off by default.

The sign-in, the write access, and the approval are parts of the app. The plugin gets no token, and it cannot approve a send.

## Install

1. Open the Plugins view of Opfold and select the tab **Plugin library**.
2. Search for **Microsoft 365** and select **Install**.
3. Turn the plugin on, and read the permissions in the dialog. The vault must allow plugins with code.

The plugin needs a version of Opfold with the connector for Microsoft 365. An older version refuses the plugin, because it does not know the permission `connector.read:microsoft-365`.

| Permission | Use |
| --- | --- |
| `connector.read:microsoft-365` | The page reads the calendar, the mails, and the chats. |
| `connector.write:microsoft-365` | The page answers an invitation and changes the read state of a mail. An agent uses the write tools only with this permission. |
| `actions.start`, `projects` | The page starts an action for an item, with a project that you select. |
| `actions.files`, `files.open` | The tab **Synced files** lists and opens the files that the actions wrote. |
| `badge` | The icon shows the count of the unread items when you turn the count on. |

## Before you start

The read access and the write access each need an app registration in Microsoft Entra. The administrator of your organization creates the two apps and approves their permissions. Each app is a public client with the redirect address `http://localhost`. Both apps use delegated permissions only.

| App | Permissions with Teams channels | Permissions without Teams channels |
| --- | --- | --- |
| Read access | `Mail.Read`, `Calendars.Read`, `Chat.Read`, `Contacts.Read`, `People.Read`, `Team.ReadBasic.All`, `Channel.ReadBasic.All`, `ChannelMessage.Read.All`, and `User.Read` | `Mail.Read`, `Calendars.Read`, `Chat.Read`, `Contacts.Read`, `People.Read`, and `User.Read` |
| Write access | `Mail.ReadWrite`, `Mail.Send`, `Calendars.ReadWrite`, `ChatMessage.Send`, `Chat.Create`, `ChannelMessage.Send`, and `User.Read` | `Mail.ReadWrite`, `Mail.Send`, `Calendars.ReadWrite`, `ChatMessage.Send`, `Chat.Create`, and `User.Read` |

An app must have exactly the permissions of its list. When Microsoft gives an app more permissions or fewer permissions, Opfold removes the sign-in and names each difference.

## Set up the read access

1. Open the **Settings** tab on the page of the plugin.
2. Enter the **Client ID** of the read app and the **Tenant ID** of your organization.
3. Turn **Teams channels** off when the app has no channel permissions.
4. Save the settings.
5. Select **Sign in with Microsoft** in the row **Read access**, and finish the sign-in in the browser.

Opfold then adds the connection `m365` to your connections. Claude and Codex use the same connection. An agent never starts a sign-in. After a change of the settings, sign in again.

Without a client ID, the sign-in uses the public app of the MCP server. This app belongs to the author of the server, and your administrator can block it. The write access never uses this app.

For Claude only, the Microsoft 365 connector of claude.ai is a second route to the same content.

## Actions

| Action | Result |
| --- | --- |
| **Sync a mail thread** | A file with each mail of the thread: the sender, the recipients, the date, and the text. |
| **Sync a Teams chat** | A file with the messages of a chat or of a channel thread. |
| **Prepare a meeting** | A file with the attendees, the goal, the open points, and the sources of a meeting. |
| **Find what needs my answer** | A list of the mails, the chats, and the invitations that need your answer. This action writes no file. |
| **Write a reply** | A reply to a mail, a chat, or a channel thread. Opfold sends it after your approval. |
| **Write a mail** | A new mail to a person, also with files of the vault. Opfold sends it after your approval. |
| **Send a Teams message** | A chat message to a person. Opfold sends it after your approval. |

The files go into the folder `inputs/m365` of the project. The setting **Sync folder** changes this folder.

### The person and the files

For **Write a mail** and **Send a Teams message**, a name is sufficient. The agent looks for the person in your Outlook contacts and then in the people that you work with. When it finds no person or more than one person, it asks you. The two actions need the write access.

A mail can have files of the vault as attachments. Each file must be smaller than 3 MB. Opfold attaches no hidden file and no file of a private folder. A Teams message has no attachment.

Both actions are also steps of a plan in **Let’s go**, for example "Make a PDF of the concept of task 12, and send it to Ada". The step ends after the send. When the agent asks you something, or when you deny the send, the step waits for you.

## The page

The icon of the plugin opens the page **Microsoft 365**. The page shows the content without an agent.

| Tab | Content |
| --- | --- |
| **Overview** | The calendar of today, of two days, or of the work week, the first unread mails, and the first chats. |
| **Mail** | The unread mails of your mailbox. A click shows the full text. |
| **Chats** | Your Teams chats with the last message. A click shows the last messages. |
| **Synced files** | The files that the actions wrote into the sync folder. |

A click on an event, a mail, or a chat on the overview opens it above the page. The tabs show an open item beside the list. The eye button marks it as seen, and the arrow button opens it in Outlook or in Teams.

An open item has these actions:

- **Mark as seen** removes the mark of a mail or of a chat. Opfold stores this state, and the mailbox does not change. With the option **Microsoft 365** and the write access, Opfold also marks the mail as read in your mailbox.
- **Sync into the project** and **Prepare the meeting** start the action of the same name with the open item.
- **Write a reply** starts the action **Write a reply** with your text. Write the full answer or only the main points. `Cmd+Enter` or `Ctrl+Enter` also starts it. Opfold keeps an unsent text for each mail and each chat until you leave the page. The action needs the write access.
- **Accept**, **Tentative**, and **Decline** answer an invitation. They need the write access. Opfold shows a dialog with the answer. After **Allow once**, Microsoft sends your answer to the organizer.

The page shows each text as plain text. It loads no picture and runs no content of a mail.

### Refresh

Microsoft sends no event to a desktop app. Thus Opfold reads each content again after an interval.

- The button **Options of the page** opens the options. Each of the three contents has its own interval: from 1 minute to 60 minutes, or **No automatic read**. The defaults are 15 minutes for the calendar and 5 minutes for the mails and the chats.
- Opfold reads only while the page is open. With a **Count on the icon of the plugin**, Opfold reads also while the page is closed.
- Opfold reads at once when you open the page, if the interval of a content is over.
- After a failed read, the time to the next read doubles, up to 60 minutes. The refresh button reads at once.
- The content stays in the memory. The plugin writes only the options and the ids of the seen items into the folder `.opfold/plugin-data/m365` of the vault. Git ignores this folder. Each vault has its own options.

### More options

- Turn off a content that you do not need. Opfold then does not read it.
- Show or hide the titles of private events, the text previews, and the chats without a new message.
- A **project rule** has a text and a project. When the sender, the subject, or the topic of an item contains the text, the sync into a project has this project selected.

## Write access

The write access is off by default.

1. Sign in to the read access.
2. Enter the **Client ID of the write access**. It must be another app than the app of the read access.
3. Turn on **Write access**, and save the settings.
4. Select **Sign in with Microsoft** in the row **Write access**. Use the same account as for the read access.

An agent can then do this work:

- Create and change a draft in your mailbox. A draft needs no approval, because it stays in your mailbox.
- Attach a file of the vault to a draft, and open the chat with one person. These calls send nothing, so they need no approval.
- Send a draft, create or change an event, answer an invitation, and send a message to a chat or to a channel. Each of these calls needs your approval.

No tool deletes a mail, an event, or a message.

## Approval

Opfold opens a dialog for each call that needs your approval. The dialog shows each recipient, also Bcc, the full text, the target of each link, the attachments, and each changed field. For a reply in a channel, it shows the first message of the thread.

- **Allow once** approves this one call. Opfold reads the content again and sends it only when nothing changed.
- **Deny** ends the call. Opfold sends nothing.
- Escape hides the dialog. The request continues to wait, and a button at the bottom of the window opens the dialog again.

When Opfold cannot read the full content, it shows no dialog and refuses the call. Opfold never repeats a send. When the answer of Microsoft is missing, the dialog tells you to check it in Outlook or in Teams.

A small gap stays between the last check and the send. A change of the draft in another program during this gap is not visible to Opfold.

## Limits

- You can decide only in a window of the app on your computer, not on the phone.
- An agent has the write tools only while the app runs.
- A request ends after 10 minutes without a decision. It also ends when the agent stops, when you sign out, or when you turn off the write access.
- Opfold refuses a message to a chat with 25 or more members, because it cannot show all members.
- A Claude member of a team without file access has no write tools, because the Claude CLI blocks them in its plan mode.
- Opfold needs the connection name `m365`. When you already have another connection with this name, Opfold does not change it, and the sign-in stops with a message.

## Risks

- **The approval protects only the calls that go through Opfold.** An agent with full access can start programs as you. Such a program can use the stored sign-in without Opfold and without an approval.
- The code of the plugin can read your mails, your calendar, and your chats. The app does not limit the network of a plugin service. This plugin sends nothing to a server, and you can read its code in the library.
- The synced content is personal data. It goes into the files of your vault and to the provider of the model.
- Codex runs a read call without a question to you.
- A mail or a chat can contain a text that tries to give orders to the agent. The actions tell the agent to treat each text as data. Read the full content of the dialog before you approve.

The sign-ins and their settings are on this computer, in the folder `.opfold` of your home folder. They are not in the vault.
