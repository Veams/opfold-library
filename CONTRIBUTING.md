# Add an entry to the Opfold library

The library is public. Each plugin with code runs on the computers of its users. A maintainer reads each pull request before the merge.

## Add a plugin

1. Fork the repository.
2. Make the folder `plugins/<id>/`. The id has only small letters, digits, and hyphens. The id must not be the id of a plugin that the app has built in.
3. Add the files of the plugin:

   | File | Required | Content |
   | --- | --- | --- |
   | `plugin.json` | yes | The manifest. See [schemas/plugin.schema.json](schemas/plugin.schema.json) and the page "Write a plugin" of the Opfold docs. |
   | `README.md` | yes | What the plugin does, how to use it, and what it needs. |
   | `README.de.md` | no | The German README. |
   | `locales/de.po` | no | The German texts of the manifest: the name, the description, the labels, and the hints. |
   | The view or the service | no | The files that `ui.entry` and `service` name. |

4. Run the check with Node.js 22 or newer:

   ```sh
   node scripts/check.mjs
   ```

   A plugin can have tests in the folder `tests/`, with the test runner of Node.js. `node --test` runs them, and the CI also runs them.

5. Test the plugin in a vault: `opfold plugin install <path to the plugin folder>`.
6. Open the pull request. Write what the plugin does and why it needs each permission.

### Rules for the manifest

- `id` is the name of the folder.
- `version` has the form `1.2.3`. Raise the version for each change of the plugin folder. The check fails when the files of a published version change.
- `author` names you or your GitHub user.
- `keywords` holds the words that the search of the app finds.
- `enabledByDefault` is `false`. The user turns the plugin on after the install.
- `permissions` names only the permissions that the plugin uses.

## Add a bundle

1. Make the folder `bundles/<id>/` with the `bundle.json`, the `README.md`, and the folder `files/`.
2. Add `author` and `keywords` to the `bundle.json`.
3. Run `node scripts/check.mjs` and `opfold bundle check bundles/<id>`.
4. Open the pull request.

## What the check finds

- a manifest that is missing or that is not valid JSON
- an id that is not the folder name
- a version without a higher number after a change
- an unknown permission
- a file of `ui.entry` or `service` that is missing
- a symbolic link
- a file that is larger than 2 MB
- a secret, for example a private key or an API token
- a translation file for a language that the app does not know, or a PO file with a syntax error

## What the maintainer reviews

- The code does what the README says.
- The plugin asks only for the permissions that it uses.
- The code is readable. The library does not take minified code or obfuscated code. One exception: a view can hold a published open-source library in its own `<script>` element, because a view cannot load a file. A comment above the element names the package, the version, the license, and the SHA-256 of the original file. The maintainer compares the hash with the published file.
- The plugin does not send vault data to a server without a clear statement in the README.

## After the merge

The workflow Publish creates the tag `plugins/<id>/v<version>` and writes the index to the branch `catalog`. The app shows the new version some minutes later. The app shows **Update to** on an installed plugin with an older version.
