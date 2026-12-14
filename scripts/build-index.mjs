#!/usr/bin/env node
// Writes the library index: the file index.json that the app reads from the branch `catalog`.
// Usage: node scripts/build-index.mjs [--create-tags] [--repository <git address>] [--out <file>]
//
//   --create-tags   Creates the missing tag of each entry version on the current commit. The CI pushes the tags after this step.
//   --repository    The git address that the app clones. The default is the GitHub repository of the CI run.
//   --out           The file of the index. Without it, the script prints the index.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { git, listEntries, listEntryTags, parsePo, readJson, toTag, translationLanguages } from './library.mjs';

const { values } = parseArgs({
  options: {
    'create-tags': { type: 'boolean', default: false },
    repository: { type: 'string', default: process.env.GITHUB_REPOSITORY ? `https://github.com/${process.env.GITHUB_REPOSITORY}.git` : '' },
    out: { type: 'string', default: '' },
  },
});

if (values.repository === '') {
  console.error('Give the git address of the library with --repository.');
  process.exit(1);
}

const entries = listEntries()
  .filter((entry) => entry.manifest !== null)
  .map((entry) => {
    const tag = toTag(entry, entry.manifest.version);

    if (!listEntryTags(entry).some((item) => item.tag === tag)) {
      if (!values['create-tags']) throw new Error(`${entry.folder}: the tag ${tag} is missing. Run the script with --create-tags.`);

      git('tag', '-a', tag, '-m', `${entry.kind} ${entry.id} ${entry.manifest.version}`);
      console.error(`Created the tag ${tag}.`);
    }

    return toIndexEntry(entry, tag);
  })
  .sort((first, second) => first.kind.localeCompare(second.kind) || first.id.localeCompare(second.id));

const index = { format: 1, repository: values.repository, generatedAt: new Date().toISOString(), entries };
const text = `${JSON.stringify(index, null, 2)}\n`;

if (values.out === '') process.stdout.write(text);
else fs.writeFileSync(values.out, text);

/** Returns the index entry of a plugin or a bundle. The commit is the commit of the version tag. */
function toIndexEntry(entry, tag) {
  const { manifest } = entry;
  const isPlugin = entry.kind === 'plugin';
  const plugins = isPlugin ? [manifest] : readBundlePlugins(entry);

  return {
    kind: entry.kind,
    id: entry.id,
    version: manifest.version,
    name: isPlugin ? translatePluginText(entry, manifest.name) : toLibraryText(manifest.name),
    description: isPlugin ? translatePluginText(entry, manifest.description) : toLibraryText(manifest.description),
    author: manifest.author,
    keywords: manifest.keywords ?? [],
    permissions: [...new Set(plugins.flatMap((plugin) => plugin.permissions ?? []))],
    hasCode: plugins.some((plugin) => plugin.service !== undefined || plugin.ui !== undefined),
    folder: entry.folder,
    tag,
    // `^{commit}` gives the commit of an annotated tag, not the tag object.
    commit: git('rev-parse', `${tag}^{commit}`),
  };
}

/** Returns the English text and each translation of the text from the PO files of the plugin. */
function translatePluginText(entry, text) {
  const translations = translationLanguages.flatMap((language) => {
    const file = path.join(entry.path, 'locales', `${language}.po`);
    const translation = fs.existsSync(file) ? parsePo(fs.readFileSync(file, 'utf8')).messages.get(text) : undefined;

    return translation ? [[language, translation]] : [];
  });

  return { en: text, ...Object.fromEntries(translations) };
}

/** Keeps the languages of a bundle text that the app knows. */
function toLibraryText(text) {
  return Object.fromEntries(['en', ...translationLanguages].filter((language) => typeof text[language] === 'string').map((language) => [language, text[language]]));
}

/** Reads the manifests of the plugins that a bundle brings in its folder `plugins/`. */
function readBundlePlugins(entry) {
  const folder = path.join(entry.path, 'plugins');

  return fs.existsSync(folder) ? fs.readdirSync(folder).map((id) => readJson(path.join(folder, id, 'plugin.json'))).filter((plugin) => plugin !== null) : [];
}
