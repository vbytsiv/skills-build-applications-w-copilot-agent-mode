import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export default function globalSetup() {
  execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'seed'], {
    cwd: fileURLToPath(new URL('../../backend/', import.meta.url)),
    stdio: 'inherit',
  });
}
