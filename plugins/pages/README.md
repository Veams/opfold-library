# Interactive pages

The plugin shows the interactive pages of the vault, for example a quiz. The phone app lists the same pages and keeps a copy of each page.

## Install

1. Open the Plugins view of Opfold and select the tab **Plugin library**.
2. Search for **Interactive pages** and select **Install**.
3. The plugin has a view with code. Turn on **Allow plugins with code in this vault**.
4. Turn on the plugin and approve its permissions: `pages`, `events:pages:changed`, and `files.open`.

## Page format

A page is one HTML file with a marker in its `<head>`. The file can be in each folder of the vault.

```html
<meta name="opfold:page" content="quiz">
<meta name="opfold:topic" content="Geography">
<title>Europe quiz</title>
```

- `opfold:page` makes the file a page. Its content is the kind of the page, for example `quiz`.
- `opfold:topic` is optional. The view groups the pages by this text.
- `<title>` gives the title. Without it, the file name is the title.

The page holds all its styles, scripts, and images. It runs in a frame without access to the app, to `localStorage`, and to cookies.

## Results

A page sends a result to the app with this call:

```js
parent.postMessage({ type: 'opfold:result', score: 8, total: 10 }, '*');
```

The app writes the result into `<page>.state.json` beside the page. The file keeps the last 50 results. Git tracks the file, so each device reads the same results.

## The view

- The view lists the pages by topic, with the kind, the size, and the last result of each page.
- **Open** shows the page in the file panel.
- The view loads the list again when a page or a state file changes.

## Action

**Create interactive pages from notes** creates one page for each selected note in the folder `pages/` of a project. The finder of the action searches the notes, the wiki articles, and the PDF files of the vault. One agent session writes all pages. Each page uses only its own note.

## Phone app

- The menu of the phone app has the screen **Interactive pages**.
- The phone downloads each page while the app is open and keeps a copy. A page with a copy opens without a connection.
- A page above 1 MB downloads only in the home network.
- A result of the phone goes to the same state file. Without a connection, the result waits on the phone.
- The computer sends a push message for a new page. The setting **Interactive pages** in the notification settings turns it off.

## CLI

```
opfold pages list
echo '{"score":8,"total":10}' | opfold pages result "<page path>"
```
