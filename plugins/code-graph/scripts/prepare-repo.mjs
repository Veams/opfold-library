// Prepares a repository for a code index. Opfold runs this script before `codegraph init`.
// The script stops when the path is a git worktree: the index belongs to the main checkout only.
// Then the script adds `.codegraph/` to `.git/info/exclude`, so git does not show the index folder as a new folder.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const repo = process.argv[2] ?? '';

if (repo === '' || !fs.existsSync(repo)) {
  console.error(`The repository does not exist: ${repo}`);
  process.exit(1);
}

const git = (...args) => path.resolve(repo, execFileSync('git', ['-C', repo, 'rev-parse', ...args], { encoding: 'utf8' }).trim());
const gitDir = git('--git-dir');
const commonDir = git('--git-common-dir');

if (gitDir !== commonDir) {
  console.error(`The path is a git worktree, not the main checkout: ${repo}`);
  process.exit(1);
}

const excludeFile = path.join(commonDir, 'info', 'exclude');
const text = fs.existsSync(excludeFile) ? fs.readFileSync(excludeFile, 'utf8') : '';

if (!text.split(/\r?\n/).some((line) => line.trim() === '.codegraph/' || line.trim() === '.codegraph')) {
  fs.mkdirSync(path.dirname(excludeFile), { recursive: true });
  fs.appendFileSync(excludeFile, `${text === '' || text.endsWith('\n') ? '' : '\n'}.codegraph/\n`);
}

console.log(`The repository is ready: ${repo}`);
