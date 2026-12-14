// The shared functions of the check script and the index script. The scripts use only Node.js, so the CI needs no install.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** The root folder of the library repository. */
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** The kinds of entries. Each kind has one folder in the root folder: `plugins/` and `bundles/`. */
export const kinds = [
  { kind: 'plugin', folder: 'plugins', manifest: 'plugin.json' },
  { kind: 'bundle', folder: 'bundles', manifest: 'bundle.json' },
];

/** The languages of the app other than English. A translation file uses one of these names. */
export const translationLanguages = ['de'];

/** The form of an id. The id is also the name of the folder. */
export const idPattern = /^[a-z0-9][a-z0-9-]*$/;

/** Lists each entry folder of the library with its manifest. A manifest that is not valid JSON gives `manifest: null`. */
export function listEntries() {
  return kinds.flatMap(({ kind, folder, manifest }) => {
    const kindFolder = path.join(root, folder);

    if (!fs.existsSync(kindFolder)) return [];

    return fs
      .readdirSync(kindFolder, { withFileTypes: true })
      .filter((item) => item.isDirectory())
      .map((item) => {
        const entryFolder = path.join(kindFolder, item.name);
        const manifestFile = path.join(entryFolder, manifest);

        return { kind, id: item.name, folder: `${folder}/${item.name}`, path: entryFolder, manifestFile, manifest: readJson(manifestFile) };
      });
  });
}

/** Returns the tag of a version of an entry, for example `plugins/worktrees/v1.0.0`. */
export function toTag(entry, version) {
  return `${entry.folder}/v${version}`;
}

/** Returns each file below a folder as a path relative to the folder. The list holds symbolic links as files too. */
export function listFiles(folder) {
  return fs.readdirSync(folder, { withFileTypes: true, recursive: true }).filter((item) => !item.isDirectory()).map((item) => path.relative(folder, path.join(item.parentPath, item.name)));
}

/**
 * Reads a PO file into a map of `msgid` to `msgstr`. The result lists each syntax error with its line number. The
 * function knows the parts that the app writes: comments, `msgctxt`, `msgid`, `msgid_plural`, `msgstr`, and
 * `msgstr[n]`. A plural entry keeps its first form as the translation of the msgid.
 */
export function parsePo(text) {
  const messages = new Map();
  const errors = [];
  let current = null;
  // The field that a text line continues: `msgid`, `msgstr`, or `skip` for a part that the map does not keep.
  let field = '';

  const finish = () => {
    if (current?.msgid !== undefined && current.msgstr === undefined) errors.push(`the msgid "${current.msgid}" has no msgstr`);
    else if (current?.msgid) messages.set(current.msgid, current.msgstr);
    current = null;
    field = '';
  };

  text.split(/\r?\n/).forEach((line, index) => {
    const prefix = `line ${index + 1}`;
    const trimmed = line.trim();

    if (trimmed === '' || trimmed.startsWith('#')) return;

    const match = /^(msgctxt|msgid_plural|msgid|msgstr|msgstr\[(\d+)\])?\s*(".*")$/.exec(trimmed);
    const value = match ? readPoString(match[3]) : null;

    if (value === null) {
      errors.push(`${prefix}: the line is no valid PO line`);
      return;
    }

    const [, key = '', pluralIndex] = match;

    if (key === '') {
      if (field === '') errors.push(`${prefix}: a text line follows no field`);
      else if (field !== 'skip') current[field] += value;
    } else if (key === 'msgctxt' || key === 'msgid') {
      // A msgid after a msgstr starts the next entry. A msgid after a msgctxt belongs to the same entry.
      if (current !== null && (key === 'msgctxt' || current.msgstr !== undefined || current.msgid !== undefined)) finish();
      current ??= {};
      field = key === 'msgid' ? 'msgid' : 'skip';
      if (key === 'msgid') current.msgid = value;
    } else if (current?.msgid === undefined) {
      errors.push(`${prefix}: ${key} follows no msgid`);
    } else if (key === 'msgid_plural' || (pluralIndex !== undefined && pluralIndex !== '0')) {
      field = 'skip';
    } else {
      current.msgstr = value;
      field = 'msgstr';
    }
  });

  finish();

  return { messages, errors };
}

/** Reads one quoted PO string. The escapes of PO are the escapes of JSON. Returns `null` for a string that is not valid. */
function readPoString(quoted) {
  try {
    const value = JSON.parse(quoted);

    return typeof value === 'string' ? value : null;
  } catch {
    return null;
  }
}

/** Returns `true` when `version` is higher than `current`. Both have the form `1.2.3`. */
export function isNewerVersion(version, current) {
  const parts = version.split('.').map(Number);
  const currentParts = current.split('.').map(Number);

  for (let index = 0; index < 3; index += 1) {
    if (parts[index] !== currentParts[index]) return parts[index] > currentParts[index];
  }

  return false;
}

/** Runs git in the root folder and returns its output without the last line break. */
export function git(...args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trimEnd();
}

/** Returns the tags of an entry with their versions, for example `plugins/worktrees/v1.0.0` with `1.0.0`. */
export function listEntryTags(entry) {
  const output = git('tag', '--list', `${entry.folder}/v*`);

  return output === ''
    ? []
    : output
        .split('\n')
        .map((tag) => ({ tag, version: tag.slice(entry.folder.length + 2) }))
        .filter(({ version }) => /^\d+\.\d+\.\d+$/.test(version));
}

/** Reads a JSON file. A missing file or a file that is not valid JSON gives `null`. */
export function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}
