// Underwing brand assets. Final art lives in web/public/brand as plain
// outlines with fixed colours.

export const BRAND_NAME = 'Underwing';
export const BRAND_TAGLINE = 'Leave word for the people you love.';

/**
 * The hosted Underwing site: where accounts live and the base URL a
 * self-hosted install links to for Relay. This is the one place the address is
 * written in the web app; it moves when the hosted site changes domain.
 */
export const HOSTED_SITE_HOST = 'underwing.life';
export const HOSTED_SITE_URL = `https://${HOSTED_SITE_HOST}`;
/** Relay is served from the hosted site itself, so its URL is the site URL. */
export const DEFAULT_RELAY_URL = HOSTED_SITE_URL;

/** File name for a downloaded packet when the server does not send one. */
export const PACKET_DOWNLOAD_NAME = 'underwing-packet.underwing.enc';

/** The file name in a Content-Disposition header, or the fallback when there is none. */
export function downloadNameFromHeader(header: string | null, fallback: string): string {
  const match = header ? /filename="([^"\\/]+)"/.exec(header) : null;
  return match ? match[1] : fallback;
}

/** The logo: the paper bird beside the drawn name. Drawn for light grounds, which is every ground in this app. */
export const LOCKUP = '/brand/lockup.svg';
/** The bird alone, for places too small for the name. */
export const BIRD = '/brand/bird.svg';

/** Width divided by height of the lockup art (bird beside the name). */
export const LOCKUP_ASPECT = 725.29 / 178;
