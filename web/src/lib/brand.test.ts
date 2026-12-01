import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import {
  BIRD, BRAND_NAME, BRAND_TAGLINE, DEFAULT_RELAY_URL, HOSTED_SITE_HOST, HOSTED_SITE_URL, LOCKUP,
  PACKET_DOWNLOAD_NAME, downloadNameFromHeader,
} from './brand';

describe('brand', () => {
  it('names the product and its line', () => {
    expect(BRAND_NAME).toBe('Underwing');
    expect(BRAND_TAGLINE).toBe('Leave word for the people you love.');
  });

  it('points the logo and the bird at files that ship with the app', () => {
    const publicDir = resolve(dirname(fileURLToPath(import.meta.url)), '../../public');
    expect(LOCKUP).toBe('/brand/lockup.svg');
    expect(BIRD).toBe('/brand/bird.svg');
    expect(existsSync(resolve(publicDir, `.${LOCKUP}`))).toBe(true);
    expect(existsSync(resolve(publicDir, `.${BIRD}`))).toBe(true);
  });
});

describe('hosted site address', () => {
  it('is written once and the relay URL follows it', () => {
    expect(HOSTED_SITE_HOST).toBe('underwing.life');
    expect(HOSTED_SITE_URL).toBe(`https://${HOSTED_SITE_HOST}`);
    expect(DEFAULT_RELAY_URL).toBe(HOSTED_SITE_URL);
  });
});

describe('downloadNameFromHeader', () => {
  it('uses the file name the server sends', () => {
    expect(downloadNameFromHeader('attachment; filename="underwing-packet-12.underwing.enc"', PACKET_DOWNLOAD_NAME))
      .toBe('underwing-packet-12.underwing.enc');
  });
  it('falls back when there is no header or no file name', () => {
    expect(downloadNameFromHeader(null, PACKET_DOWNLOAD_NAME)).toBe('underwing-packet.underwing.enc');
    expect(downloadNameFromHeader('attachment', PACKET_DOWNLOAD_NAME)).toBe('underwing-packet.underwing.enc');
  });
  it('ignores a name that tries to carry a path', () => {
    expect(downloadNameFromHeader('attachment; filename="../evil"', PACKET_DOWNLOAD_NAME)).toBe(PACKET_DOWNLOAD_NAME);
  });
});
