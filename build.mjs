import fs from 'node:fs';
import { execSync } from 'node:child_process';

if (fs.existsSync('node_modules/.bin/vite') && fs.existsSync('node_modules/.bin/tsc')) {
  execSync('npx tsc -b && npx vite build', { stdio: 'inherit' });
  fs.rmSync('public-web', { recursive: true, force: true });
  fs.cpSync('dist', 'public-web', { recursive: true });
} else if (fs.existsSync('public-web/index.html')) {
  console.log('Using prebuilt public-web bundle.');
} else {
  console.error('Missing build dependencies and prebuilt public-web bundle.');
  process.exit(1);
}
