import type { CSSProperties } from 'react';
import type { WeaponId } from '../game/types';

export function WeaponSilhouette({
  weaponId,
  className = 'w-16 h-6',
  style,
}: {
  weaponId: WeaponId;
  className?: string;
  style?: CSSProperties;
}) {
  if (weaponId === 'faca') {
    return (
      <svg viewBox="0 0 80 28" className={className} style={style} fill="currentColor" aria-hidden="true">
        <path d="M12 16h18v5H12a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2zm18-3h4v11h-4zm4 1h28l10 3-10 3H34z" />
      </svg>
    );
  }
  if (weaponId === 'pardal' || weaponId === 'ferrao' || weaponId === 'marreta') {
    return (
      <svg viewBox="0 0 80 28" className={className} fill="currentColor" aria-hidden="true">
        {weaponId === 'ferrao' ? (
          <path d="M18 10h30v6H30l-3 10h-7l2-10h-4v-6zm30 1h22v4H48v-4z" />
        ) : weaponId === 'marreta' ? (
          <path d="M18 10h12v3h8v-3h26v5H44v2h-6l-2 9h-8l2-10h-8v3h-4v-9z" />
        ) : (
          <path d="M22 10h32v6H34l-3 10h-7l2-10h-4v-6z" />
        )}
      </svg>
    );
  }
  if (weaponId === 'coice' || weaponId === 'trovao') {
    return (
      <svg viewBox="0 0 80 28" className={className} fill="currentColor" aria-hidden="true">
        <path d="M6 12h16l4-2h46v5H54v2H40v-2H28l-4 7h-7l3-7H6v-3z" />
      </svg>
    );
  }
  if (weaponId === 'agulha' || weaponId === 'horizonte') {
    return (
      <svg viewBox="0 0 80 28" className={className} fill="currentColor" aria-hidden="true">
        <path d="M2 13h18l4-3h12V7h14v3h6v3h22v3H54v2H42v-2h-8l-2 7h-6l2-7H18l-2 4H2v-7z" />
      </svg>
    );
  }
  if (weaponId === 'moenda') {
    return (
      <svg viewBox="0 0 80 28" className={className} fill="currentColor" aria-hidden="true">
        <path d="M6 12h14l4-3h30v2h22v4H54v3H46v6H34v-6h-6l-3 6h-6l2-7H6v-5z" />
      </svg>
    );
  }
  // SMG e Rifles
  const isSmg = weaponId === 'zunido' || weaponId === 'enxame';
  return (
    <svg viewBox="0 0 80 28" className={className} fill="currentColor" aria-hidden="true">
      {isSmg ? (
        <path d="M12 11h14l4-2h26v3h12v3H56v2H44l1 8h-5l-2-8h-8l-2 7h-6l2-7H12v-6z" />
      ) : (
        <path d="M6 11h16l5-2h28v3h19v3H55v2H44l2 8h-6l-2-8h-9l-2 7h-6l2-7H6v-6z" />
      )}
    </svg>
  );
}
