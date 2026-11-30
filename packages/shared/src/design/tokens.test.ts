import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { colors } from './tokens';
import source from './tokens.json';

type Theme = 'light' | 'dark';
type ColorToken = { name: string; value: { light: string; dark?: string } };

const tokens = new Map<string, ColorToken['value']>(
  (source.color.tokens as ColorToken[]).map((t) => [t.name, t.value]),
);

/** Valeur hexadécimale d'un token dans un thème ; `{autre-token}` est résolu, le sombre retombe sur le clair. */
function resolve(name: string, theme: Theme): string {
  const value = tokens.get(name);
  if (!value) throw new Error(`Token inconnu : ${name}`);
  const raw = value[theme] ?? value.light;
  return raw.startsWith('{') ? resolve(raw.slice(1, -1), theme) : raw;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Ratio de contraste WCAG 2 entre deux couleurs hexadécimales. */
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const TEXT = 4.5;
const UI = 3;

/** Couples [premier plan, fond, seuil] à respecter dans chaque thème. */
function requiredPairs(): [string, string, number][] {
  const pairs: [string, string, number][] = [];
  for (const bg of ['fond', 'surface', 'surface-alt']) {
    pairs.push(['texte', bg, TEXT], ['texte-secondaire', bg, TEXT], ['action', bg, TEXT]);
    pairs.push(['bordure', bg, UI], ['focus', bg, UI]);
  }
  pairs.push(['texte-sur-action', 'action', TEXT], ['texte-sur-action', 'action-survol', TEXT]);
  pairs.push(['texte-entete', 'entete', TEXT], ['texte-sur-accent', 'accent', TEXT]);
  // Convention de nommage : `x-texte` s'écrit sur `x-fond` ou sur `x`.
  for (const name of tokens.keys()) {
    if (!name.endsWith('-texte')) continue;
    const base = name.slice(0, -'-texte'.length);
    for (const bg of [`${base}-fond`, base]) if (tokens.has(bg)) pairs.push([name, bg, TEXT]);
  }
  return pairs;
}

describe('tokens de la charte Isthme', () => {
  it('ne contiennent que des couleurs hexadécimales valides', () => {
    for (const name of tokens.keys()) {
      for (const theme of ['light', 'dark'] as const) {
        expect(resolve(name, theme), `${name} (${theme})`).toMatch(/^#[0-9a-f]{6}$/i);
      }
    }
  });

  for (const theme of ['light', 'dark'] as const) {
    it(`respectent les contrastes WCAG AA en thème ${theme === 'light' ? 'clair' : 'sombre'}`, () => {
      const failures = requiredPairs()
        .map(([fg, bg, min]) => ({ fg, bg, min, ratio: contrast(resolve(fg, theme), resolve(bg, theme)) }))
        .filter((p) => p.ratio < p.min)
        .map((p) => `${p.fg} sur ${p.bg} : ${p.ratio.toFixed(2)} < ${p.min}`);
      expect(failures).toEqual([]);
    });
  }

  it('concordent avec le thème Tailwind (theme.css)', () => {
    const css = readFileSync(join(import.meta.dirname, 'theme.css'), 'utf8');
    const block = (start: string) => {
      const from = css.indexOf(start);
      return css.slice(from, css.indexOf('\n}', from));
    };
    const read = (text: string) =>
      new Map([...text.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
    const light = read(block('@theme {'));
    const dark = read(block('[data-theme="sombre"] {'));
    // Le thème sombre automatique (prefers-color-scheme) doit être identique au thème sombre forcé.
    expect(read(block('@media (prefers-color-scheme: dark)'))).toEqual(dark);
    for (const name of tokens.keys()) {
      expect(light.get(name), `${name} (clair)`).toBe(resolve(name, 'light'));
      expect(dark.get(name) ?? light.get(name), `${name} (sombre)`).toBe(resolve(name, 'dark'));
    }
  });

  it('concordent avec les tokens React Native (tokens.ts)', () => {
    for (const name of tokens.keys()) {
      expect(colors.clair[name as keyof typeof colors.clair], `${name} (clair)`).toBe(resolve(name, 'light'));
      expect(colors.sombre[name as keyof typeof colors.sombre], `${name} (sombre)`).toBe(resolve(name, 'dark'));
    }
  });
});
