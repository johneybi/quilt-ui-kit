import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const vite = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url));
const result = spawnSync(process.execPath, [vite, 'build', '--mode', 'pages'], {
    env: { ...process.env, QUILT_PAGES: 'true' },
    stdio: 'inherit'
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
