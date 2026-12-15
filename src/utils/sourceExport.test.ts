import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SOURCE_INCLUDE_DIRS,
  SOURCE_INCLUDE_ROOT_FILES,
  buildGitHubReadme,
  buildSourceGitIgnore,
  shouldSkipDistEntry,
  shouldSkipSourceEntry,
} from './sourceExport';

test('source export includes React/TypeScript source, configs, license, and bundled map/flag assets', () => {
  assert.ok(SOURCE_INCLUDE_ROOT_FILES.includes('package.json'));
  assert.ok(SOURCE_INCLUDE_ROOT_FILES.includes('tsconfig.json'));
  assert.ok(SOURCE_INCLUDE_ROOT_FILES.includes('server.ts'));
  assert.ok(SOURCE_INCLUDE_ROOT_FILES.includes('LICENSE'));
  assert.ok(SOURCE_INCLUDE_ROOT_FILES.includes('CONTRIBUTING.md'));
  assert.deepEqual([...SOURCE_INCLUDE_DIRS], ['src', 'public']);

  assert.equal(shouldSkipSourceEntry('src/App.tsx', false), false);
  assert.equal(shouldSkipSourceEntry('src/game/quizEngine.test.ts', false), false);
  assert.equal(shouldSkipSourceEntry('public/flags/in.svg', false), false);
  assert.equal(shouldSkipSourceEntry('public/india-districts/33.json', false), false);
  assert.equal(shouldSkipSourceEntry('.env.example', false), false);
});

test('source export excludes node_modules, dist, secrets, and temporary AI Studio screenshots', () => {
  assert.equal(shouldSkipSourceEntry('node_modules/react/index.js', false), true);
  assert.equal(shouldSkipSourceEntry('dist/index.html', false), true);
  assert.equal(shouldSkipSourceEntry('dev-dist/sw.js', false), true);
  assert.equal(shouldSkipSourceEntry('.git/HEAD', false), true);
  assert.equal(shouldSkipSourceEntry('public/assets/aistudio', true), true);
  assert.equal(shouldSkipSourceEntry('public/assets/aistudio/image_90ab1475.png', false), true);
  assert.equal(shouldSkipSourceEntry('.env', false), true);
  assert.equal(shouldSkipSourceEntry('.env.local', false), true);
});

test('dist export skips PWA service workers and temporary chat screenshots', () => {
  assert.equal(shouldSkipDistEntry('assets/aistudio', true), true);
  assert.equal(shouldSkipDistEntry('assets/aistudio/image_90ab1475.png', false), true);
  assert.equal(shouldSkipDistEntry('sw.js', false), true);
  assert.equal(shouldSkipDistEntry('workbox-1234.js', false), true);
  assert.equal(shouldSkipDistEntry('flags/in.svg', false), false);
  assert.equal(shouldSkipDistEntry('india-districts/29.json', false), false);
});

test('gitignore builder and README builder produce clean GitHub-ready files', () => {
  const gitignore = buildSourceGitIgnore('node_modules/\ndist/\n.env*\n!.env.example\n');
  assert.ok(gitignore.includes('node_modules/'));
  assert.ok(gitignore.includes('dev-dist/'));
  assert.ok(gitignore.includes('android/'));
  assert.ok(gitignore.includes('!.env.example'));

  const readme = buildGitHubReadme();
  assert.ok(readme.includes('git push -u origin main'));
  assert.ok(readme.includes('npm run dev'));
  assert.ok(readme.includes('ANDROID_HOME'));
  assert.ok(readme.includes('GPL-3.0'));
  assert.ok(readme.includes('CONTRIBUTING.md'));
});
