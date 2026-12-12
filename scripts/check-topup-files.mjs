#!/usr/bin/env node
// Guard for the daily top-up: fails if anything outside src/content/ is staged for commit.
// Usage: git add src/content && npm run content:guard
import { execFileSync } from 'node:child_process';

const staged = execFileSync('git', ['diff', '--cached', '--name-only'], { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean);
if (staged.length === 0) {
  console.error('Nothing is staged. Stage the new content with: git add src/content');
  process.exit(1);
}
const outside = staged.filter((file) => !file.startsWith('src/content/'));
if (outside.length) {
  console.error(`A daily top-up may only change src/content/. Unstage these files:\n  ${outside.join('\n  ')}`);
  process.exit(1);
}
console.log(`OK: ${staged.length} content file(s) staged.`);
