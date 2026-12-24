import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');

test('dist/index.html exists, renders Gwent Academy title, and avoids broken root-only asset URLs', () => {
  const entry = path.join(distDir, 'index.html');
  assert.ok(fs.existsSync(entry), 'Expected dist/index.html to exist after build');

  const html = fs.readFileSync(entry, 'utf8');
  assert.match(html, /<html/i, 'Entry HTML must contain <html> tag');
  assert.match(html, /<title>[^<]*昆特牌学院[^<]*<\/title>/i, 'Entry HTML must contain app title');
  assert.doesNotMatch(
    html,
    /(?:src|href)="\/assets\//i,
    'Asset URLs must be relative or subpath-aware for GitHub Pages hosting'
  );
});

test('PWA manifest.json and icon assets exist in dist and are valid', () => {
  const manifestPath = path.join(distDir, 'manifest.json');
  assert.ok(fs.existsSync(manifestPath), 'Expected dist/manifest.json to exist');

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.ok(manifest.name && manifest.short_name, 'Manifest must include name and short_name');
  assert.equal(manifest.display, 'standalone', 'Manifest should use standalone PWA display');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2, 'Manifest must define icons');

  for (const icon of manifest.icons) {
    const rel = icon.src.replace(/^\.\//, '');
    const iconFile = path.join(distDir, rel);
    assert.ok(fs.existsSync(iconFile), `Manifest icon missing in dist: ${icon.src}`);
  }
});

test('PWA Service Worker dist/sw.js exists and registers offline cache handlers', () => {
  const swPath = path.join(distDir, 'sw.js');
  assert.ok(fs.existsSync(swPath), 'Expected dist/sw.js to exist');
  const sw = fs.readFileSync(swPath, 'utf8');
  assert.match(sw, /caches\.open/, 'Service Worker must open a cache');
  assert.match(sw, /addEventListener\(['"]fetch['"]/, 'Service Worker must handle fetch events');
});
