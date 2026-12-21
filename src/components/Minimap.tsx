import { BUY_BARRIERS, CRANE_CONFIG, MAP_BLOCKS } from '../game/mapPortoVelho';
import { worldToMinimap } from '../game/rules';
import type { HudSnapshot, PaletteColors } from '../game/types';

export function Minimap({
  hud,
  palette,
}: {
  hud: HudSnapshot;
  palette: PaletteColors;
}) {
  const size = 176;
  const p = worldToMinimap(hud.playerX, hud.playerZ);
  const px = p.u * size;
  const py = p.v * size;
  const cranePos = worldToMinimap(hud.craneX, hud.craneZ);
  const craneW = (CRANE_CONFIG.w / 68) * size;
  const craneD = (CRANE_CONFIG.d / 68) * size;
  const lookAngleDeg = (-hud.playerYaw * 180) / Math.PI;

  const zoneRect = (minX: number, minZ: number, maxX: number, maxZ: number, fill: string) => {
    const a = worldToMinimap(minX, minZ);
    const b = worldToMinimap(maxX, maxZ);
    return (
      <rect
        x={a.u * size}
        y={a.v * size}
        width={(b.u - a.u) * size}
        height={(b.v - a.v) * size}
        fill={fill}
      />
    );
  };

  return (
    <div className="flex flex-col items-center gap-1 pointer-events-none">
      <div
        className="relative rounded-full overflow-hidden border border-white/25"
        style={{
          width: size,
          height: size,
          background: 'rgba(11, 17, 23, 0.88)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.48)',
        }}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-label="Minimapa de Porto Velho">
          <circle cx={size / 2} cy={size / 2} r={size / 2 - 2} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />

          {/* Áreas coloridas por controle: Atacantes (turquesa), Meio (cinza), Defensores (âmbar/rosa) */}
          {zoneRect(-16, 21, 14, 33, 'rgba(20, 184, 166, 0.28)')}
          {zoneRect(-30, 12, -13, 26, 'rgba(20, 184, 166, 0.28)')}
          {zoneRect(9, 10, 26, 23, 'rgba(20, 184, 166, 0.28)')}

          {zoneRect(-27, 0, -15, 12, 'rgba(148, 163, 184, 0.28)')}
          {zoneRect(-15, 6, -10, 14, 'rgba(148, 163, 184, 0.28)')}
          {zoneRect(-10, -2, 8, 21, 'rgba(148, 163, 184, 0.26)')}
          {zoneRect(13, 1, 33, 10, 'rgba(148, 163, 184, 0.28)')}

          {zoneRect(-33, -18, -13, 0, 'rgba(180, 104, 108, 0.30)')}
          {zoneRect(-14, -33, 14, -18, 'rgba(180, 104, 108, 0.30)')}
          {zoneRect(-13, -18, 15, -2, 'rgba(180, 104, 108, 0.26)')}
          {zoneRect(15, -22, 32, 1, 'rgba(180, 104, 108, 0.30)')}

          {/* Blocos reais do mapa */}
          {MAP_BLOCKS.map((b) => {
            if (b.kind === 'arch') return null;
            const c = worldToMinimap(b.x, b.z);
            const bw = (b.w / 68) * size;
            const bd = (b.d / 68) * size;
            const bx = c.u * size - bw / 2;
            const by = c.v * size - bd / 2;
            if (b.kind === 'siteA' || b.kind === 'siteB') {
              return (
                <g key={b.id}>
                  <rect
                    x={bx}
                    y={by}
                    width={bw}
                    height={bd}
                    fill={b.kind === 'siteA' ? palette.siteAHex : palette.siteBHex}
                    fillOpacity="0.28"
                    stroke={b.kind === 'siteA' ? palette.siteAHex : palette.siteBHex}
                    strokeWidth="1.2"
                  />
                  <text
                    x={c.u * size}
                    y={c.v * size + 4}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="11"
                    fontWeight="700"
                    className="font-display"
                  >
                    {b.label}
                  </text>
                </g>
              );
            }
            if (b.kind === 'rail') {
              return <rect key={b.id} x={bx} y={by} width={bw} height={bd} fill="rgba(234,179,8,0.35)" />;
            }
            return (
              <rect
                key={b.id}
                x={bx}
                y={by}
                width={bw}
                height={bd}
                fill={b.kind === 'wall' ? 'rgba(226,232,240,0.72)' : 'rgba(148,163,184,0.55)'}
              />
            );
          })}

          {/* Barreiras da fase de compra (turquesa = atacantes, vermelho = defensores) */}
          {hud.roundPhase === 'buy' &&
            BUY_BARRIERS.map((bar, i) => {
              const c = worldToMinimap(bar.x, bar.z);
              const bw = Math.max(2, (bar.w / 68) * size);
              const bd = Math.max(2, (bar.d / 68) * size);
              return (
                <rect
                  key={i}
                  x={c.u * size - bw / 2}
                  y={c.v * size - bd / 2}
                  width={bw}
                  height={bd}
                  fill={bar.side === 'attack' ? palette.allyHex : '#ef4444'}
                />
              );
            })}

          {/* Guindaste móvel no Pátio Central */}
          <rect
            x={cranePos.u * size - craneW / 2}
            y={cranePos.v * size - craneD / 2}
            width={craneW}
            height={craneD}
            fill="#eab308"
            fillOpacity="0.82"
          />

          {/* Ping ativo */}
          {hud.activePing && (() => {
            const pm = worldToMinimap(hud.activePing.x, hud.activePing.z);
            return (
              <g transform={`translate(${pm.u * size}, ${pm.v * size})`}>
                <circle r="5" fill="none" stroke={palette.pingHex} strokeWidth="1.5" />
                <circle r="2" fill={palette.pingHex} />
              </g>
            );
          })()}

          {/* Núcleo plantado */}
          {hud.nucleusPlanted && (() => {
            const np = worldToMinimap(hud.nucleusX, hud.nucleusZ);
            return (
              <g transform={`translate(${np.u * size}, ${np.v * size})`}>
                <circle r="7" fill="none" stroke="#ef4444" strokeWidth="1.6" />
                <polygon points="0,-4 4,0 0,4 -4,0" fill="#ef4444" />
              </g>
            );
          })()}

          {/* Unidades 5v5 */}
          {hud.minimapUnits.map((u) => {
            if (!u.alive) return null;
            if (u.team === 'enemy' && !u.revealed) return null;
            const tp = worldToMinimap(u.x, u.z);
            return (
              <circle
                key={u.id}
                cx={tp.u * size}
                cy={tp.v * size}
                r={u.team === 'ally' ? '3.4' : '3.6'}
                fill={u.team === 'ally' ? palette.allyHex : palette.enemyHex}
                stroke="#0c1319"
                strokeWidth="1.1"
              />
            );
          })}

          {/* Cone de visão do jogador */}
          <g transform={`translate(${px}, ${py}) rotate(${lookAngleDeg})`}>
            <path d="M0,0 L-11,-20 A22,22 0 0,1 11,-20 Z" fill={palette.allyHex} fillOpacity="0.3" />
            <circle r="4.0" fill={palette.allyHex} stroke="#ffffff" strokeWidth="1.4" />
          </g>
        </svg>
      </div>
      <div
        className="font-display text-xs tracking-wider uppercase px-2.5 py-0.5 chamfer-sm border border-white/15"
        style={{ background: 'rgba(12, 19, 25, 0.88)', color: '#f1f5f9' }}
      >
        {hud.regionName}
      </div>
    </div>
  );
}
