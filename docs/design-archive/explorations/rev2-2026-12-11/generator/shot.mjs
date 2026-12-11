// Headless Edge screenshots of preview/*.html into captures/.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '../canvas');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const out = path.join(ROOT, 'captures');
fs.mkdirSync(out, { recursive: true });
const names = process.argv.slice(2);
const files = fs.readdirSync(path.join(ROOT, 'preview')).filter((f) => !names.length || names.some((n) => f.startsWith(n)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const f of files) {
  const png = path.join(out, f.replace('.html', '.png'));
  fs.rmSync(png, { force: true });
  execFileSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--user-data-dir=${path.join(ROOT, '.edge', f)}`, '--virtual-time-budget=4000', '--window-size=1440,900',
    `--screenshot=${png}`, pathToFileURL(path.join(ROOT, 'preview', f)).href], { stdio: 'ignore' });
  for (let i = 0; i < 80 && !fs.existsSync(png); i++) await sleep(250);
  await sleep(300);
  console.log(fs.existsSync(png) ? png : 'MISSING ' + png);
}
