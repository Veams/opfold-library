#!/usr/bin/env node
// Checks each plugin and each bundle of the library. The CI runs this script for each pull request.
// Usage: node scripts/check.mjs
// The script exits with 1 when it finds an error. It prints each error with the folder of the entry.
import fs from 'node:fs';
import path from 'node:path';

import { git, idPattern, isNewerVersion, listEntries, listEntryTags, listFiles, parsePo, toTag, translationLanguages } from './library.mjs';

/** The ids of the plugins that the app has built in. A library plugin with such an id cannot install. */
const builtinPluginIds = [
  'action-block',
  'agent-clis',
  'atlassian',
  'flashcards',
  'git',
  'knowledge-graph',
  'knowledge-search',
  'litellm',
  'local-llm',
  'memory',
  'pdf-export',
  'prompt-templates',
  'terminal',
  'today',
  'voice-input',
  'workflow-orchestrator',
];

/** The permissions without a value. */
const simplePermissions = ['notify', 'files.open', 'pages', 'worktrees', 'actions.open', 'actions.start', 'actions.files', 'projects', 'commands', 'badge'];

/** The services with a sign-in that the app gives to a plugin, with `connector.read:<id>` and `connector.write:<id>`. */
const connectorIds = ['microsoft-365'];

/** The core events that a plugin can get with the permission `events:<name>`. */
const eventNames = ['files:changed', 'chat:session-changed', 'inbox:changed', 'pages:changed'];

/** A read permission that follows the folders of a setting, for example `vault.read:{{setting.reviewFolders}}`. */
const settingPermissionPattern = /^vault\.read:\{\{setting\.([A-Za-z0-9_-]+)\}\}$/;

/** The kinds of a setting that a setting permission can name. */
const folderSettingKinds = ['folder', 'folders'];

/** The largest file of an entry, in bytes. A larger file makes each install slow. */
const maxFileBytes = 2 * 1024 * 1024;

/** The patterns of secrets. A match stops the pull request, because the library is public. */
const secretPatterns = [
  { name: 'a private key', pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: 'an AWS access key', pattern: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'a GitHub token', pattern: /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})\b/ },
  { name: 'a Slack token', pattern: /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/ },
  { name: 'an API key', pattern: /\bsk-(ant-|proj-)?[A-Za-z0-9_-]{32,}\b/ },
  { name: 'a Google API key', pattern: /\bAIza[0-9A-Za-z_-]{35}\b/ },
];

/** The file types that the secret check does not read. */
const binaryExtensions = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.pdf', '.woff', '.woff2']);

const errors = [];
const entries = listEntries();
const report = (entry, text) => errors.push(`${entry.folder}: ${text}`);

for (const entry of entries) {
  checkFolder(entry);

  if (entry.manifest === null) {
    report(entry, `${path.basename(entry.manifestFile)} is missing or is not valid JSON`);
    continue;
  }

  checkCommonFields(entry);

  if (entry.kind === 'plugin') checkPlugin(entry);
  else checkBundle(entry);

  checkVersion(entry);
}

if (errors.length > 0) {
  console.error(`The check found ${errors.length} error(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`The check found no error in ${entries.length} entries.`);

/** Checks the id, the version, the texts, and the author. Each entry kind has these fields. */
function checkCommonFields(entry) {
  const { manifest } = entry;
  const name = entry.kind === 'plugin' ? manifest.name : manifest.name?.en;
  const description = entry.kind === 'plugin' ? manifest.description : manifest.description?.en;

  if (!idPattern.test(entry.id)) report(entry, 'the folder name can have only small letters, digits, and hyphens');
  if (manifest.id !== entry.id) report(entry, `the id "${manifest.id}" must be the folder name "${entry.id}"`);
  if (typeof manifest.version !== 'string' || !/^\d+\.\d+\.\d+$/.test(manifest.version)) report(entry, 'the version must have the form 1.2.3');
  if (typeof name !== 'string' || name.trim() === '') report(entry, 'the name is missing');
  if (typeof description !== 'string' || description.trim() === '') report(entry, 'the description is missing');
  if (typeof manifest.author !== 'string' || manifest.author.trim() === '') report(entry, 'the author is missing');
  if (manifest.keywords !== undefined && (!Array.isArray(manifest.keywords) || !manifest.keywords.every((keyword) => typeof keyword === 'string'))) {
    report(entry, '"keywords" must be a list of texts');
  }
}

/** Checks the fields of a plugin manifest that the app checks before it runs the code of the plugin. */
function checkPlugin(entry) {
  const { manifest } = entry;

  if (builtinPluginIds.includes(entry.id)) report(entry, `the app has a built-in plugin with the id "${entry.id}"`);
  if (!fs.existsSync(path.join(entry.path, 'README.md'))) report(entry, 'the README.md is missing');
  if (manifest.contributes !== undefined && (typeof manifest.contributes !== 'object' || manifest.contributes === null)) report(entry, '"contributes" must be an object');
  if (manifest.service !== undefined) checkEntryFile(entry, manifest.service, 'service');

  if (manifest.ui !== undefined) {
    if (typeof manifest.ui !== 'object' || manifest.ui === null || typeof manifest.ui.title !== 'string' || manifest.ui.title.trim() === '') {
      report(entry, '"ui" needs a "title" and an "entry"');
    } else {
      checkEntryFile(entry, manifest.ui.entry, 'ui.entry');
    }
  }

  for (const skill of manifest.contributes?.skills ?? []) checkSkill(entry, skill);
  for (const item of manifest.contributes?.menuItems ?? []) checkMenuItem(entry, item, manifest.contributes ?? {}, manifest.permissions ?? []);
  checkWidgets(entry, manifest.contributes?.widgets ?? []);
  checkBlocks(entry, manifest.contributes?.blocks ?? []);
  checkActions(entry, manifest.contributes?.actions ?? [], manifest.contributes?.settings ?? []);

  if (manifest.permissions !== undefined) {
    if (!Array.isArray(manifest.permissions)) report(entry, '"permissions" must be a list of texts');
    else for (const permission of manifest.permissions) checkPermission(entry, permission, manifest.contributes?.settings ?? []);
  }
}

/**
 * Checks one permission. A `vault.read:{{setting.<key>}}` permission must name a setting of the kind `folder` or
 * `folders`. The rules are the rules of `getPluginCodeError` of the app.
 */
function checkPermission(entry, permission, settings) {
  if (!isValidPermission(permission)) {
    report(entry, `unknown permission: ${String(permission)}`);
    return;
  }

  const key = settingPermissionPattern.exec(permission)?.[1];
  const setting = key === undefined ? undefined : settings.find((candidate) => candidate?.key === key);

  if (key !== undefined && !folderSettingKinds.includes(setting?.kind)) report(entry, `the permission ${permission} needs a setting of the kind folder or folders`);
}

/** Checks the fields of a bundle manifest. The command `opfold bundle check` checks the files of the bundle. */
function checkBundle(entry) {
  const { manifest } = entry;

  if (!fs.existsSync(path.join(entry.path, 'README.md'))) report(entry, 'the README.md is missing');
  if (typeof manifest.name !== 'object' || manifest.name === null) report(entry, '"name" must be an object with the texts of each language, for example { "en": "…" }');
  if (typeof manifest.description !== 'object' || manifest.description === null) report(entry, '"description" must be an object with the texts of each language');
}

/**
 * Checks one skill of a plugin. The app copies the skill folder into the skills folder of the vault, so the name must be
 * a safe folder name, and the file SKILL.md must have the same name.
 */
function checkSkill(entry, skill) {
  const name = String(skill?.name);

  if (!idPattern.test(name)) {
    report(entry, `the skill name "${name}" can have only small letters, digits, and hyphens`);
    return;
  }

  checkEntryFile(entry, typeof skill.folder === 'string' ? `${skill.folder}/SKILL.md` : undefined, `folder of the skill ${name}`);

  const file = typeof skill.folder === 'string' ? path.join(entry.path, skill.folder, 'SKILL.md') : '';

  if (file === '' || !fs.existsSync(file)) return;

  const frontmatterName = /^---\n[\s\S]*?^name:\s*(.+?)\s*$/m.exec(fs.readFileSync(file, 'utf8'))?.[1];

  if (frontmatterName !== name) report(entry, `the SKILL.md of the skill ${name} must have "name: ${name}" in its frontmatter`);
}

/** Checks one menu item of a plugin. The rules are the rules of `getBlockActionError` of the app. */
function checkMenuItem(entry, item, contributes, permissions) {
  if (item?.menu !== 'project-actions') report(entry, `a menu item names an unknown menu: ${String(item?.menu)}`);

  // An item starts an action of the plugin, or it runs steps: commands of the plugin and project values.
  if (item?.steps === undefined) {
    if (!(contributes.actions ?? []).some((action) => action.id === item?.action)) report(entry, `a menu item names an unknown action: ${String(item?.action)}`);

    return;
  }

  if (typeof item.title !== 'string' || item.title.trim() === '' || !Array.isArray(item.steps) || item.steps.length === 0) {
    report(entry, 'a menu item with steps needs a title and one step or more');

    return;
  }

  for (const step of item.steps) {
    if (typeof step?.command === 'string') {
      if (!(contributes.commands ?? []).some((command) => command.id === step.command)) report(entry, `a menu step names an unknown command: ${step.command}`);
    } else if (typeof step?.setProperty?.key === 'string' && typeof step.setProperty.value === 'string') {
      if (!permissions.includes(`projects.write:${step.setProperty.key}`)) {
        report(entry, `a menu step sets ${step.setProperty.key} without the permission projects.write:${step.setProperty.key}`);
      }
    } else {
      report(entry, 'a menu step needs "command" or "setProperty"');
    }
  }
}

/** Checks the dashboard widgets. The rules are the rules of `getWidgetError` of the app. */
function checkWidgets(entry, widgets) {
  const ids = new Set();

  for (const widget of widgets) {
    const id = String(widget?.id);

    if (!/^[a-z0-9][a-z0-9-]*$/.test(id) || ids.has(id)) report(entry, `a widget needs a unique id of small letters, digits, and hyphens: ${id}`);
    ids.add(id);
    if (typeof widget?.title !== 'string' || widget.title.trim() === '') report(entry, `the widget ${id} needs a title`);
    checkEntryFile(entry, widget?.entry, `widgets.${id}.entry`);

    const min = widget?.minColumns;

    if (!Number.isInteger(min) || min < 1 || min > 12) report(entry, `the widget ${id} needs "minColumns" from 1 to 12`);
    if (widget?.defaultColumns !== undefined && (!Number.isInteger(widget.defaultColumns) || widget.defaultColumns < min || widget.defaultColumns > 12)) {
      report(entry, `the widget ${id} needs "defaultColumns" from "minColumns" to 12`);
    }
  }
}

/** Checks the HTML file and the look of each block. A block with the layout `frame` needs an HTML file. */
function checkBlocks(entry, blocks) {
  for (const block of blocks) {
    const language = String(block?.language);

    if (block?.entry !== undefined) checkEntryFile(entry, block.entry, `blocks.${language}.entry`);
    if (block?.layout !== undefined && !['card', 'frame'].includes(block.layout)) report(entry, `the block ${language} needs the layout "card" or "frame"`);
    if (block?.layout === 'frame' && block.entry === undefined) report(entry, `the block ${language} has the layout "frame", but no "entry"`);
    if (block?.group !== undefined && typeof block.group !== 'string') report(entry, `the block ${language} needs a text in "group"`);
    if (block?.collapsed !== undefined && typeof block.collapsed !== 'boolean') report(entry, `the block ${language} needs true or false in "collapsed"`);
  }
}

/** Checks the agent setting of each action. The setting must have the kind `agent-model`. */
function checkActions(entry, actions, settings) {
  for (const action of actions) {
    if (action?.agentSetting === undefined) continue;

    const setting = settings.find((candidate) => candidate?.key === action.agentSetting);

    if (setting?.kind !== 'agent-model') report(entry, `the action ${String(action?.id)} names the agent setting ${String(action.agentSetting)}, which is not a setting of the kind "agent-model"`);
  }
}

/** Checks a path of the manifest that names a file of the plugin. */
function checkEntryFile(entry, value, field) {
  if (typeof value !== 'string' || value.trim() === '' || /^([\\/]|[a-zA-Z]:)/.test(value) || value.split(/[\\/]/).includes('..')) {
    report(entry, `"${field}" must be a file path inside the plugin folder`);
  } else if (!fs.existsSync(path.join(entry.path, value))) {
    report(entry, `"${field}" names the file ${value}, but the file is missing`);
  }
}

/** Returns `true` for a permission that the app knows. The rules are the rules of `parsePluginPermission` of the app. */
function isValidPermission(permission) {
  if (typeof permission !== 'string') return false;
  if (simplePermissions.includes(permission)) return true;

  const separator = permission.indexOf(':');

  if (separator < 0) return false;

  const kind = permission.slice(0, separator);
  const value = permission.slice(separator + 1);

  if (kind === 'events') return eventNames.includes(value);
  if (kind === 'connector.read' || kind === 'connector.write') return connectorIds.includes(value);
  if (kind === 'projects.write' || kind === 'notes.write') return /^[a-z0-9][a-z0-9_-]*$/.test(value);
  if (kind !== 'vault.read' && kind !== 'vault.write') return false;
  if (/^\{\{setting\./.test(value)) return settingPermissionPattern.test(permission);

  const parts = value.split(/[\\/]/).filter((part) => part !== '' && part !== '.');

  return !/^([\\/]|[a-zA-Z]:)/.test(value) && parts.length > 0 && !parts.includes('..') && !parts[0].startsWith('.');
}

/** Checks each file of an entry: no symbolic link, no large file, no secret, and valid translation files. */
function checkFolder(entry) {
  for (const file of listFiles(entry.path)) {
    const fullPath = path.join(entry.path, file);
    const stats = fs.lstatSync(fullPath);

    if (stats.isSymbolicLink()) {
      report(entry, `${file} is a symbolic link. Copy the file instead.`);
      continue;
    }

    if (stats.size > maxFileBytes) report(entry, `${file} is larger than 2 MB`);
    if (binaryExtensions.has(path.extname(file).toLowerCase())) continue;

    const text = fs.readFileSync(fullPath, 'utf8');

    for (const { name, pattern } of secretPatterns) if (pattern.test(text)) report(entry, `${file} contains ${name}. Remove it.`);
    if (entry.kind === 'plugin') checkTranslationFile(entry, file, text);
  }
}

/** Checks the name and the syntax of a translation file of a plugin: `locales/<lang>.po` or `README.<lang>.md`. */
function checkTranslationFile(entry, file, text) {
  const locale = /^locales\/([^/]+)\.po$/.exec(file);
  const readme = /^README\.([^/]+)\.md$/.exec(file);
  const language = locale?.[1] ?? readme?.[1];

  if (language === undefined) return;
  if (!translationLanguages.includes(language)) report(entry, `${file}: the app has no language "${language}". Use one of: ${translationLanguages.join(', ')}`);
  if (!locale) return;

  for (const error of parsePo(text).errors) report(entry, `${file}: ${error}`);
}

/**
 * Checks the version against the tags of the entry. A tag marks a published version, so the files of that version must
 * stay as they are. A change needs a higher version. The CI creates the tag of the new version after the merge.
 */
function checkVersion(entry) {
  const { version } = entry.manifest;

  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+$/.test(version)) return;

  const tags = listEntryTags(entry);
  const current = tags.find((tag) => tag.version === version);

  if (current) {
    const changed = git('diff', '--name-only', current.tag, '--', entry.folder);

    if (changed !== '') report(entry, `the version ${version} has the tag ${toTag(entry, version)}, but the files changed. Raise the version.`);

    return;
  }

  const highest = tags.reduce((top, tag) => (top === '' || isNewerVersion(tag.version, top) ? tag.version : top), '');

  if (highest !== '' && !isNewerVersion(version, highest)) report(entry, `the version ${version} must be higher than the published version ${highest}`);
}

