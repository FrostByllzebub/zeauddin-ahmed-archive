import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

function run(script, args = []) {
  const result = spawnSync(process.execPath, ['--import', './scripts/register-typescript.mjs', script, ...args], { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
// Validate source before touching generated output; then verify all derived data.
run('scripts/validate-website.ts', ['--catalog-only']);
run('scripts/validate-preservation-index.ts');
run('scripts/check-paragraphs.mjs');
// The GitHub repository owns the complete binary preservation library. Sites
// checkouts validate its lightweight index without duplicating those assets.
if (process.env.REQUIRE_SOURCE_PRESERVATION === '1' || fs.existsSync('preservation/manifest.json')) {
  run('scripts/validate-source-preservation.mjs');
}
run('scripts/covers13.mjs');
run('scripts/generate-publication.ts');
run('scripts/public-bibliography.mjs');
run('scripts/validate-website.ts');
const identity=spawnSync(process.execPath,['scripts/generate-release-build.mjs'],{stdio:'inherit'});
if(identity.status!==0)process.exit(identity.status??1);
