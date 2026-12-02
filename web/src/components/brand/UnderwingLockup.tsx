import { BRAND_NAME, BRAND_TAGLINE, LOCKUP, LOCKUP_ASPECT } from '../../lib/brand';

interface UnderwingLockupProps {
  /** Drawn width in pixels; CSS may scale it down. */
  width?: number;
  /** Show the line under the name, in handwriting, as a note in the margin. */
  tagline?: boolean;
}

// The paper bird beside the drawn Underwing name.
export default function UnderwingLockup({ width = 190, tagline = false }: UnderwingLockupProps) {
  const img = (
    <img src={LOCKUP} alt={BRAND_NAME} width={width} height={Math.round(width / LOCKUP_ASPECT)} />
  );
  if (!tagline) return img;
  return (
    <div className="stack tight">
      {img}
      <p className="margin-note">{BRAND_TAGLINE}</p>
    </div>
  );
}
