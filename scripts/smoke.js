/*
 * Launches the real app, checks the window rendered correctly, saves a screenshot.
 * Exits non-zero if anything is wrong, so CI fails loudly instead of quietly.
 */
const { _electron: electron } = require('playwright-core');
const fs = require('node:fs');
const path = require('node:path');

const OUT_DIR = path.join(__dirname, '..', 'smoke');
const EXPECTED_PLATFORM = {
  darwin: 'macOS',
  win32: 'Windows',
  linux: 'Linux'
}[process.platform];

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const app = await electron.launch({ args: ['.'] });
  const win = await app.firstWindow();

  // preload.js fills these in; the dash means it has not happened yet.
  await win.waitForFunction(
    () => document.getElementById('v-electron').textContent !== '—'
  );

  const seen = {
    heading: (await win.textContent('h1')).trim(),
    platform: (await win.textContent('#platform')).trim(),
    electron: (await win.textContent('#v-electron')).trim(),
    chrome: (await win.textContent('#v-chrome')).trim(),
    node: (await win.textContent('#v-node')).trim()
  };

  console.log('--- what the window showed ---');
  for (const [key, value] of Object.entries(seen)) {
    console.log(`${key.padEnd(9)}: ${value}`);
  }

  await win.screenshot({ path: path.join(OUT_DIR, `${process.platform}.png`) });
  await app.close();

  const problems = [];
  if (!seen.heading.includes('Hello, World')) {
    problems.push(`heading was "${seen.heading}", expected it to contain "Hello, World"`);
  }
  if (seen.platform !== EXPECTED_PLATFORM) {
    problems.push(`platform was "${seen.platform}", expected "${EXPECTED_PLATFORM}"`);
  }
  for (const key of ['electron', 'chrome', 'node']) {
    if (!/^\d+\.\d+/.test(seen[key])) {
      problems.push(`${key} version was "${seen[key]}", expected a version number`);
    }
  }

  if (problems.length > 0) {
    console.error('\nSMOKE TEST FAILED');
    problems.forEach((p) => console.error(`  - ${p}`));
    process.exit(1);
  }

  console.log('\nSMOKE TEST PASSED');
}

main().catch((err) => {
  console.error('SMOKE TEST CRASHED');
  console.error(err);
  process.exit(1);
});
