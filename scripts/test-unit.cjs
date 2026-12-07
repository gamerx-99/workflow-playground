const { spawnSync } = require('node:child_process');
const { readdirSync } = require('node:fs');
const path = require('node:path');
console.log('Local suites only; optional live Supabase connectivity is not part of this run.');
// This legacy check contacts a live Supabase project and reads developer secrets.
// Keep local UI verification deterministic; run it explicitly only when needed.
for (const name of readdirSync(path.join(__dirname, '../tests')).filter(n => n.endsWith('.test.js') && n !== 'phase7_supabase.test.js').sort()) {
  console.log('\nRunning', name);
  const result = spawnSync(process.execPath, [path.join(__dirname, '../tests', name)], {stdio:'inherit'});
  if (result.status !== 0) process.exit(result.status || 1);
}
