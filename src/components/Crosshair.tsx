import type { CrosshairConfig, HudSnapshot, PaletteColors } from '../game/types';

export function Crosshair({
  config,
  hud,
  palette,
}: {
  config: CrosshairConfig;
  hud: HudSnapshot;
  palette: PaletteColors;
}) {
  const dynamicOffset = config.dynamic ? Math.min(26, hud.spreadDeg * 4.2) : 0;
  const gap = config.gap + dynamicOffset;
  const strokeStyle = config.outline ? '0 0 0 1px rgba(0,0,0,0.85)' : 'none';

  return (
    <div className="fixed inset-0 pointer-events-none z-20">
      {/* Vinheta de mira telescópica (Agulha / Horizonte / Sentença) */}
      {hud.isScoped && (
        <div
          className="fixed inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, transparent 0%, transparent 32%, rgba(8,12,16,0.96) 35%, rgba(4,7,10,1) 100%)',
          }}
        >
          <div className="absolute left-0 right-0 top-1/2 h-px bg-black/80" />
          <div className="absolute top-0 bottom-0 left-1/2 w-px bg-black/80" />
        </div>
      )}

      {/* Retícula central exata */}
      <div
        className="fixed left-1/2 top-1/2"
        style={{ width: 0, height: 0, transform: 'translate(-50%, -50%)' }}
      >
        {!hud.isScoped && (
          <>
            {/* Linha superior */}
            <div
              style={{
                position: 'absolute',
                left: -config.thickness / 2,
                top: -(gap + config.size),
                width: config.thickness,
                height: config.size,
                backgroundColor: config.color,
                boxShadow: strokeStyle,
              }}
            />
            {/* Linha inferior */}
            <div
              style={{
                position: 'absolute',
                left: -config.thickness / 2,
                top: gap,
                width: config.thickness,
                height: config.size,
                backgroundColor: config.color,
                boxShadow: strokeStyle,
              }}
            />
            {/* Linha esquerda */}
            <div
              style={{
                position: 'absolute',
                top: -config.thickness / 2,
                left: -(gap + config.size),
                width: config.size,
                height: config.thickness,
                backgroundColor: config.color,
                boxShadow: strokeStyle,
              }}
            />
            {/* Linha direita */}
            <div
              style={{
                position: 'absolute',
                top: -config.thickness / 2,
                left: gap,
                width: config.size,
                height: config.thickness,
                backgroundColor: config.color,
                boxShadow: strokeStyle,
              }}
            />
          </>
        )}

        {(config.centerDot || hud.isScoped) && (
          <div
            style={{
              position: 'absolute',
              left: -Math.max(2, config.thickness) / 2,
              top: -Math.max(2, config.thickness) / 2,
              width: Math.max(2, config.thickness),
              height: Math.max(2, config.thickness),
              borderRadius: '9999px',
              backgroundColor: hud.isScoped ? palette.enemyHex : config.color,
              boxShadow: strokeStyle,
            }}
          />
        )}

        {/* Hitmarker tático ao acertar / abater */}
        {hud.hitMarker && (
          <svg
            width="36"
            height="36"
            viewBox="0 0 36 36"
            style={{
              position: 'absolute',
              left: -18,
              top: -18,
              opacity: hud.hitMarker.alpha,
            }}
            aria-hidden="true"
          >
            <g
              stroke={hud.hitMarker.kind === 'kill' ? palette.headshotHex : hud.hitMarker.kind === 'head' ? palette.enemyHex : '#ffffff'}
              strokeWidth={hud.hitMarker.kind === 'kill' ? 2.6 : 2}
              strokeLinecap="round"
            >
              <line x1="6" y1="6" x2="13" y2="13" />
              <line x1="30" y1="6" x2="23" y2="13" />
              <line x1="6" y1="30" x2="13" y2="23" />
              <line x1="30" y1="30" x2="23" y2="23" />
            </g>
          </svg>
        )}
      </div>

      {/* Indicador de ping projetado no espaço 3D */}
      {hud.activePing && hud.activePing.visible && (
        <div
          className="fixed flex flex-col items-center pointer-events-none"
          style={{
            left: hud.activePing.screenX,
            top: hud.activePing.screenY,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <div
            className="w-3.5 h-3.5 rotate-45 border-2"
            style={{ borderColor: palette.pingHex, background: 'rgba(10,16,21,0.85)' }}
          />
          <span
            className="mt-1 font-display text-xs tracking-wide px-1.5 hud-text-shadow"
            style={{ color: palette.pingHex }}
          >
            {hud.activePing.distance}m
          </span>
        </div>
      )}
    </div>
  );
}
