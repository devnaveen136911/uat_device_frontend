import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

const mode = process.argv[2] === 'build' ? 'build' : process.argv[2] === 'preview' ? 'preview' : 'dev';
const viteBin = resolve(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js');
const args =
  mode === 'build'
    ? [viteBin, 'build']
    : mode === 'preview'
      ? [viteBin, 'preview', '--host']
      : [viteBin, '--host'];

const child = spawn(process.execPath, args, {
  stdio: 'inherit',
  env: {
    ...process.env,
    VITE_ALLOW_BROWSER: 'true',
  },
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
