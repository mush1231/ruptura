import type { KillBannerState, PaletteColors } from '../game/types';

function getStreakLabel(streak: number, headshot: boolean): string {
  if (streak >= 5) return 'EXTERMÍNIO';
  if (streak === 4) return 'QUÁDRUPLO';
  if (streak === 3) return 'TRIPLO';
  if (streak === 2) return 'DUPLO';
  return headshot ? 'HEADSHOT' : 'ABATE';
}

export function KillBanner({
  banner,
  palette,
}: {
  banner: KillBannerState | null;
  palette: PaletteColors;
}) {
  if (!banner || banner.alpha <= 0.02) return null;

  const isHeadshot = banner.headshot;
  const ringAccent = isHeadshot ? '#f97316' : palette.allyHex;
  const label = getStreakLabel(banner.streak, isHeadshot);
  const streakCount = Math.max(1, Math.min(5, banner.streak));

  return (
    <div
      className="fixed left-1/2 bottom-[112px] -translate-x-1/2 pointer-events-none flex flex-col items-center z-30"
      style={{
        opacity: Math.max(0, Math.min(1, banner.alpha)),
        transform: `translate(-50%, 0) scale(${banner.scale.toFixed(3)})`,
      }}
      aria-live="polite"
    >
      <div className="relative flex flex-col items-center">
        {isHeadshot ? (
          /* === BADGE DE HEADSHOT: Emblema circular com crânio fraturado === */
          <svg width="108" height="108" viewBox="0 0 108 108" className="drop-shadow-[0_4px_16px_rgba(0,0,0,0.68)]">
            <circle cx="54" cy="54" r="44" fill="rgba(10, 16, 22, 0.58)" stroke="rgba(255,255,255,0.72)" strokeWidth="1.4" />
            <circle cx="54" cy="54" r="39" fill="none" stroke={ringAccent} strokeWidth="2.3" strokeDasharray="18 8" strokeOpacity="0.92" />

            {/* Linhas de precisão nos eixos */}
            <line x1="54" y1="2" x2="54" y2="14" stroke="#f8fafc" strokeWidth="1.8" />
            <line x1="54" y1="94" x2="54" y2="106" stroke="#f8fafc" strokeWidth="1.8" />
            <line x1="2" y1="54" x2="14" y2="54" stroke="#f8fafc" strokeWidth="1.8" />
            <line x1="94" y1="54" x2="106" y2="54" stroke="#f8fafc" strokeWidth="1.8" />

            <circle cx="54" cy="54" r="30" fill="#eef2f6" />
            <circle cx="54" cy="54" r="28" fill="none" stroke="rgba(15,23,42,0.22)" strokeWidth="1.2" />

            {/* Crânio geométrico fraturado */}
            <path
              d="M36 52 C36 39, 44 33, 54 33 C64 33, 72 39, 72 52 C72 58, 68 62, 63 64 L62 72 L57 72 L57 67 L54 67 L54 72 L51 72 L51 67 L46 67 L46 72 L45 64 C40 62, 36 58, 36 52 Z"
              fill="#1e293b"
            />
            <polygon points="41,51 50,49 48,57 42,56" fill="#f8fafc" />
            <polygon points="67,51 58,49 60,57 66,56" fill="#f8fafc" />
            <polygon points="54,56 51,62 57,62" fill="#f8fafc" />

            {/* Marca X vermelha de headshot na testa */}
            <g stroke="#ef4444" strokeWidth="2.6" strokeLinecap="round">
              <line x1="47" y1="35" x2="61" y2="46" />
              <line x1="61" y1="35" x2="47" y2="46" />
            </g>

            {/* Barras de sequência */}
            {Array.from({ length: 5 }).map((_, i) => (
              <rect
                key={i}
                x={36 + i * 7.6}
                y={78}
                width="5.2"
                height="4.2"
                rx="0.8"
                fill={i < streakCount ? ringAccent : 'rgba(15,23,42,0.3)'}
              />
            ))}
          </svg>
        ) : (
          /* === BADGE DE ABATE NORMAL: Emblema hexagonal/losango com lâminas cruzadas (sem crânio) === */
          <svg width="112" height="104" viewBox="0 0 112 104" className="drop-shadow-[0_4px_14px_rgba(0,0,0,0.62)]">
            {/* Asas laterais discretas */}
            <polygon points="8,50 28,42 22,50 28,58" fill={ringAccent} fillOpacity="0.8" />
            <polygon points="104,50 84,42 90,50 84,58" fill={ringAccent} fillOpacity="0.8" />

            {/* Moldura hexagonal chanfrada */}
            <polygon
              points="56,10 86,28 86,68 56,86 26,68 26,28"
              fill="rgba(10, 17, 23, 0.86)"
              stroke={ringAccent}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <polygon
              points="56,17 79,31 79,65 56,79 33,65 33,31"
              fill="none"
              stroke="rgba(255,255,255,0.4)"
              strokeWidth="1.2"
            />

            {/* Lâminas/fratura cruzada central */}
            <polygon points="41,30 48,26 71,62 64,66" fill="#e2e8f0" />
            <polygon points="71,30 64,26 41,62 48,66" fill={ringAccent} />

            {/* Losango luminoso central */}
            <polygon points="56,37 66,48 56,59 46,48" fill="#0f172a" stroke="#ffffff" strokeWidth="1.8" />
            <polygon points="56,42 61,48 56,54 51,48" fill={ringAccent} />

            {/* Divisas de sequência abaixo do losango */}
            {Array.from({ length: 5 }).map((_, i) => {
              const cx = 38 + i * 9;
              const active = i < streakCount;
              return (
                <path
                  key={i}
                  d={`M${cx - 3} 71 L${cx} 75 L${cx + 3} 71`}
                  fill="none"
                  stroke={active ? '#f8fafc' : 'rgba(255,255,255,0.22)'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })}
          </svg>
        )}

        {/* Faixa de rótulo */}
        <div
          className="-mt-3 px-3.5 py-0.5 chamfer-sm border font-display text-xs font-bold tracking-[0.22em] uppercase"
          style={{
            background: 'rgba(10, 16, 22, 0.92)',
            borderColor: ringAccent,
            color: isHeadshot ? '#fdba74' : '#99f6e4',
            boxShadow: `0 0 12px ${isHeadshot ? 'rgba(249,115,22,0.35)' : 'rgba(20,184,166,0.3)'}`,
          }}
        >
          {label}
        </div>
        <span className="mt-0.5 text-[10px] font-medium tracking-wider uppercase text-white/85 hud-text-shadow">
          {banner.victimName} · {banner.weaponName}
        </span>
      </div>
    </div>
  );
}
