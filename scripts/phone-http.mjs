/**
 * Phone test with the real server, without a domain: npm run phone:http
 * Builds the app in http mode (dist-phone), serves it on port 4173 with /api sent to the local server, and opens a temporary
 * public https link with cloudflared. Everything stops with Ctrl+C.
 */
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const vite = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');
const api = process.env.API_PROXY_TARGET || 'http://localhost:4000';
const PORT = '4173';
const stop = (message) => {
  console.error(`\n${message}\n`);
  process.exit(1);
};

const health = await fetch(`${api}/api/v1/health`, { signal: AbortSignal.timeout(5000) }).then((r) => r.json()).catch(() => null);
if (!health?.ok) stop(`The server is not answering on ${api}. Start it first: cd server, then npm run dev.`);
if (health.data?.testMode !== true) stop('Stopped: the server is not in test mode (NODE_ENV=development with FAKE_OTP_CODE).');
if (spawnSync('cloudflared', ['--version'], { stdio: 'ignore' }).error) {
  stop('cloudflared is missing. Install it once: winget install Cloudflare.cloudflared\nThen open a new PowerShell window and run this again.');
}

const env = { ...process.env, VITE_API_MODE: 'http', VITE_API_BASE_URL: '/api/v1', VITE_MOCK_SERVICES: '', VITE_ALLOW_BROWSER: 'false', API_PROXY_TARGET: api };
console.log('Building the app...');
const build = spawnSync(process.execPath, [vite, 'build', '--outDir', 'dist-phone', '--emptyOutDir', '--logLevel', 'warn'], { cwd: root, env, stdio: 'inherit' });
if (build.status !== 0) stop('The app could not be built. See the message above.');

const children = [];
let closing = false;
const close = (code = 0) => {
  if (closing) return;
  closing = true;
  children.forEach((c) => c.kill());
  process.exit(code);
};
process.on('SIGINT', () => close());
process.on('SIGTERM', () => close());

const preview = spawn(process.execPath, [vite, 'preview', '--outDir', 'dist-phone', '--port', PORT, '--strictPort'], { cwd: root, env, stdio: ['ignore', 'ignore', 'inherit'] });
children.push(preview);
preview.on('exit', () => !closing && (console.error(`\nThe app could not start on port ${PORT}. Close the other program that uses it.\n`), close(1)));

const tunnel = spawn('cloudflared', ['tunnel', '--no-autoupdate', '--url', `http://localhost:${PORT}`], { stdio: ['ignore', 'pipe', 'pipe'] });
children.push(tunnel);
let shown = false;
let seen = '';
const read = (chunk) => {
  if (shown) return;
  seen += chunk;
  const link = seen.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/)?.[0];
  if (!link || link === 'https://api.trycloudflare.com') return;
  shown = true;
  console.log(`\nOpen this on the phone in Chrome, then tap Install:\n\n   ${link}\n`);
  console.log('This link is public while it runs. The test OTP works for anyone who has it, and real KYC checks cost money.');
  console.log('Do not share it. Press Ctrl+C when you finish.\n');
};
tunnel.stdout.on('data', read);
tunnel.stderr.on('data', read);
tunnel.on('exit', () => !closing && (console.error('\nThe link was closed. Check the internet connection and run this again.\n'), close(1)));
