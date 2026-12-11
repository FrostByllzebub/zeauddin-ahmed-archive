// Compatibility entrypoint. Uses the complete catalog, never a regex over one source file.
import { spawnSync } from 'node:child_process';
const result=spawnSync(process.execPath,['--import','./scripts/register-typescript.mjs','scripts/smoke-live.ts'],{stdio:'inherit'});
if(result.error) throw result.error;
process.exit(result.status ?? 1);
