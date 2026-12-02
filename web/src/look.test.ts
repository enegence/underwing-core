import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, resolve } from 'node:path';

// Guards for the look of the app: one paper world, fonts served from this install,
// and nothing left of the look or the name the product had before.

const src = dirname(fileURLToPath(import.meta.url));
const web = resolve(src, '..');

function files(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files(path, out);
    else out.push(path);
  }
  return out;
}

const sourceFiles = files(src).filter((f) => /\.(tsx?|css)$/.test(f) && !/\.test\.tsx?$/.test(f));
const read = (f: string) => readFileSync(f, 'utf-8');
const indexHtml = read(resolve(web, 'index.html'));
const indexCss = read(resolve(src, 'index.css'));
const fontsCss = read(resolve(src, 'fonts.css'));

describe('no request leaves the install', () => {
  it('loads no font, style or script from another host', () => {
    for (const text of [indexHtml, indexCss, fontsCss]) {
      expect(text).not.toMatch(/fonts\.googleapis|fonts\.gstatic|https?:\/\/[^"')\s]+\.(woff2?|css|js)/);
    }
  });

  it('ships every font file its stylesheet names', () => {
    const urls = [...fontsCss.matchAll(/url\((\/fonts\/[^)]+)\)/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThanOrEqual(8);
    for (const url of urls) expect(existsSync(resolve(web, 'public', `.${url}`)), url).toBe(true);
    for (const family of ['Figtree', 'Barlow Condensed', 'JetBrains Mono', 'Caveat']) {
      expect(fontsCss).toContain(`font-family:'${family}'`);
    }
  });

  it('ships every picture and logo the pages name', () => {
    const named = sourceFiles.flatMap((f) => [...read(f).matchAll(/'(\/(?:illustrations|brand)\/[^']+)'/g)].map((m) => m[1]));
    expect(named.length).toBeGreaterThanOrEqual(5);
    for (const path of named) expect(existsSync(resolve(web, 'public', `.${path}`)), path).toBe(true);
  });
});

describe('one look', () => {
  it('keeps colours and typefaces in the stylesheet, not in components', () => {
    for (const f of sourceFiles.filter((p) => p.endsWith('.tsx'))) {
      const text = read(f);
      const where = relative(src, f);
      expect(text, where).not.toMatch(/#[0-9a-fA-F]{6}\b/);
      expect(text, where).not.toMatch(/fontFamily/);
    }
  });

  it('has a single light theme and no theme switch', () => {
    expect(indexCss).toContain('color-scheme: light');
    expect(indexCss).not.toContain('prefers-color-scheme');
    expect(existsSync(resolve(src, 'lib/theme.tsx'))).toBe(false);
  });

  it('has nothing left of the earlier look', () => {
    const gone = /blueprint|midnight|sketch|InkButton|TweaksPanel|tailwind|stick figure|mascot/i;
    for (const f of sourceFiles) expect(read(f), relative(src, f)).not.toMatch(gone);
    expect(existsSync(resolve(web, 'tailwind.config.ts'))).toBe(false);
    for (const name of readdirSync(resolve(web, 'public/illustrations'))) expect(name).toMatch(/\.svg$/);
  });

  it('writes the handwriting face only for the margin note', () => {
    const uses = [...indexCss.matchAll(/font-family:\s*var\(--font-hand\)/g)];
    expect(uses).toHaveLength(1);
    expect(indexCss).toMatch(/\.margin-note\s*\{[^}]*var\(--font-hand\)/);
  });

  it('respects a request for less motion and keeps a visible focus ring', () => {
    expect(indexCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(indexCss).toMatch(/:focus-visible\s*\{\s*outline:/);
  });
});

describe('the earlier product name', () => {
  // The one place the web app still says it: the backup note that tells an owner
  // whose install predates the rename which database file to copy.
  const allowed = new Set(['components/settings/DangerZone.tsx']);

  it('appears nowhere a person can see', () => {
    for (const f of sourceFiles) {
      const where = relative(src, f);
      if (allowed.has(where)) continue;
      expect(read(f), where).not.toMatch(/aegis/i);
    }
    expect(indexHtml).not.toMatch(/aegis/i);
    expect(read(resolve(web, 'public/site.webmanifest'))).not.toMatch(/aegis/i);
  });

  it('is kept only as the old database file name in the backup note', () => {
    const hits = read(resolve(src, 'components/settings/DangerZone.tsx')).match(/aegis[^<\s]*/gi) ?? [];
    expect(hits).toEqual(['aegis.db']);
  });
});

describe('copy', () => {
  it('uses no stage words and no stand-in dashes on the pages', () => {
    for (const f of sourceFiles.filter((p) => p.endsWith('.tsx'))) {
      // code comments are for developers; everything else can reach a page
      const text = read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      const where = relative(src, f);
      expect(text, where).not.toMatch(/\b(alpha|beta)\b/i);
      expect(text, where).not.toMatch(/zero[- ]knowledge/i);
      expect(text, where).not.toContain('—');
    }
  });
});
