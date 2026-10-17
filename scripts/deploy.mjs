// Deploys the built prototype to Cloudflare Pages from this computer (Direct Upload),
// but only after confirming the live URL is behind Cloudflare Access.
// Usage: node scripts/deploy.mjs https://<project>.pages.dev
// Needs `npx wrangler@4 login` first. The placeholder is deployed with `npm run deploy:placeholder`.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const project = 'fetchd-prototype';
const url = (process.argv[2] || process.env.PAGES_URL || '').replace(/\/+$/, '');
if (!/^https:\/\/[\w.-]+\.pages\.dev$/.test(url)) {
  console.error('Give the production URL, e.g. node scripts/deploy.mjs https://fetchd-prototype.pages.dev');
  process.exit(1);
}

// Access guard: signed out, the site must redirect to the <team>.cloudflareaccess.com login.
const res = await fetch(url + '/', { redirect: 'manual' });
const loc = res.headers.get('location') || '';
const protectedByAccess = res.status >= 300 && res.status < 400 && /^https:\/\/[\w-]+\.cloudflareaccess\.com\//.test(loc);
console.log(`signed-out check: ${url}/ -> ${res.status}${loc ? ' ' + loc.split('?')[0] : ''}`);
if (!protectedByAccess) {
  console.error('\nREFUSING TO DEPLOY: the URL is not behind Cloudflare Access (a signed-out request was not sent to the Access login).');
  console.error('Set up the Access application in docs/DEPLOYMENT.md first, then run this again.');
  process.exit(1);
}

const run = (cmd, args) => execFileSync(cmd, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
run('npm', ['run', 'build']);
run('npm', ['run', 'check']);
run('npx', ['--yes', 'wrangler@4', 'pages', 'deploy', 'dist', '--project-name', project, '--branch', 'main', '--commit-dirty=true']);
console.log(`\nDeployed. Now run the verification checklist in docs/DEPLOYMENT.md against ${url}`);
