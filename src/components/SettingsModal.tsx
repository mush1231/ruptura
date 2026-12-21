import { COLORBLIND_PALETTES } from '../game/palette';
import type { ColorblindMode, GameSettings, PaletteColors } from '../game/types';

const CROSSHAIR_COLORS = ['#14b8a6', '#22c55e', '#facc15', '#ffffff', '#f43f5e', '#38bdf8'];

export function SettingsModal({
  settings,
  palette,
  showResume,
  onChange,
  onResume,
  onResetTargets,
  onBackToTitle,
}: {
  settings: GameSettings;
  palette: PaletteColors;
  showResume: boolean;
  onChange: (next: GameSettings) => void;
  onResume: () => void;
  onResetTargets: () => void;
  onBackToTitle: () => void;
}) {
  const ch = settings.crosshair;
  const updateCrosshair = (patch: Partial<typeof ch>) =>
    onChange({ ...settings, crosshair: { ...ch, ...patch } });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(6, 11, 16, 0.8)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Configurações e Pausa"
    >
      <div
        className="w-full max-w-2xl p-6 chamfer border border-white/15 max-h-[90vh] overflow-y-auto"
        style={{ background: 'rgba(14, 21, 27, 0.97)' }}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-5">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-wide text-white leading-none">
              {showResume ? 'Pausa · Configurações' : 'Configurações'}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Porto Velho · Etapa 2 (5v5 Bots, Economia e Núcleo)
            </p>
          </div>
          {showResume && (
            <button
              type="button"
              onClick={onResume}
              className="px-5 py-2 font-display text-base font-bold tracking-wider chamfer-sm cursor-pointer"
              style={{ background: palette.allyHex, color: '#071214' }}
            >
              Retomar
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Daltonismo e controles */}
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-white mb-2">Daltonismo e cores de equipe</h3>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(COLORBLIND_PALETTES) as ColorblindMode[]).map((mode) => {
                  const p = COLORBLIND_PALETTES[mode];
                  const active = settings.colorblindMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onChange({ ...settings, colorblindMode: mode })}
                      className="flex flex-col items-start gap-1.5 p-2.5 chamfer-sm border text-left transition-colors cursor-pointer"
                      style={{
                        background: active ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.03)',
                        borderColor: active ? p.allyHex : 'rgba(255,255,255,0.14)',
                      }}
                    >
                      <span className="text-xs font-semibold text-white">{p.label}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="w-4 h-2.5 inline-block" style={{ background: p.allyHex }} />
                        <span className="w-4 h-2.5 inline-block" style={{ background: p.enemyHex }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <label className="block">
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Sensibilidade do mouse</span>
                  <span className="font-mono-num">{settings.sensitivity.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="2.5"
                  step="0.05"
                  value={settings.sensitivity}
                  onChange={(e) => onChange({ ...settings, sensitivity: Number(e.target.value) })}
                  className="w-full accent-teal-400"
                />
              </label>

              <label className="block">
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Volume geral</span>
                  <span className="font-mono-num">{settings.muted ? 'Mudo' : `${Math.round(settings.volume * 100)}%`}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.muted ? 0 : settings.volume}
                  onChange={(e) =>
                    onChange({ ...settings, volume: Number(e.target.value), muted: Number(e.target.value) === 0 })
                  }
                  className="w-full accent-teal-400"
                />
              </label>
            </div>
          </div>

          {/* Mira personalizável */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">Mira personalizável</h3>

            {/* Prévia ao vivo */}
            <div
              className="relative h-24 w-full flex items-center justify-center chamfer-sm border border-white/10"
              style={{ background: 'linear-gradient(180deg, #5d7384 0%, #909ea8 100%)' }}
            >
              <div className="relative" style={{ width: 0, height: 0 }}>
                <div
                  style={{
                    position: 'absolute',
                    left: -ch.thickness / 2,
                    top: -(ch.gap + ch.size),
                    width: ch.thickness,
                    height: ch.size,
                    background: ch.color,
                    boxShadow: ch.outline ? '0 0 0 1px rgba(0,0,0,0.85)' : 'none',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: -ch.thickness / 2,
                    top: ch.gap,
                    width: ch.thickness,
                    height: ch.size,
                    background: ch.color,
                    boxShadow: ch.outline ? '0 0 0 1px rgba(0,0,0,0.85)' : 'none',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: -ch.thickness / 2,
                    left: -(ch.gap + ch.size),
                    width: ch.size,
                    height: ch.thickness,
                    background: ch.color,
                    boxShadow: ch.outline ? '0 0 0 1px rgba(0,0,0,0.85)' : 'none',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: -ch.thickness / 2,
                    left: ch.gap,
                    width: ch.size,
                    height: ch.thickness,
                    background: ch.color,
                    boxShadow: ch.outline ? '0 0 0 1px rgba(0,0,0,0.85)' : 'none',
                  }}
                />
                {ch.centerDot && (
                  <div
                    style={{
                      position: 'absolute',
                      left: -Math.max(2, ch.thickness) / 2,
                      top: -Math.max(2, ch.thickness) / 2,
                      width: Math.max(2, ch.thickness),
                      height: Math.max(2, ch.thickness),
                      borderRadius: '9999px',
                      background: ch.color,
                    }}
                  />
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-300 mr-1">Cor:</span>
              {CROSSHAIR_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Cor da mira ${hex}`}
                  onClick={() => updateCrosshair({ color: hex })}
                  className="w-6 h-6 chamfer-sm border-2 cursor-pointer"
                  style={{
                    background: hex,
                    borderColor: ch.color === hex ? '#ffffff' : 'rgba(0,0,0,0.35)',
                  }}
                />
              ))}
            </div>

            <label className="block text-xs text-slate-300">
              <div className="flex justify-between mb-0.5">
                <span>Tamanho</span>
                <span className="font-mono-num">{ch.size}px</span>
              </div>
              <input
                type="range"
                min="2"
                max="16"
                step="1"
                value={ch.size}
                onChange={(e) => updateCrosshair({ size: Number(e.target.value) })}
                className="w-full accent-teal-400"
              />
            </label>

            <label className="block text-xs text-slate-300">
              <div className="flex justify-between mb-0.5">
                <span>Espessura</span>
                <span className="font-mono-num">{ch.thickness}px</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={ch.thickness}
                onChange={(e) => updateCrosshair({ thickness: Number(e.target.value) })}
                className="w-full accent-teal-400"
              />
            </label>

            <label className="block text-xs text-slate-300">
              <div className="flex justify-between mb-0.5">
                <span>Abertura</span>
                <span className="font-mono-num">{ch.gap}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="12"
                step="1"
                value={ch.gap}
                onChange={(e) => updateCrosshair({ gap: Number(e.target.value) })}
                className="w-full accent-teal-400"
              />
            </label>

            <div className="flex items-center gap-4 text-xs text-slate-200 pt-1">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ch.centerDot}
                  onChange={(e) => updateCrosshair({ centerDot: e.target.checked })}
                  className="accent-teal-400"
                />
                Ponto central
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ch.dynamic}
                  onChange={(e) => updateCrosshair({ dynamic: e.target.checked })}
                  className="accent-teal-400"
                />
                Dinâmica
              </label>
            </div>
          </div>
        </div>

        {/* Rodapé de ações */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 mt-6 pt-4">
          {showResume && (
            <button
              type="button"
              onClick={() => {
                onResetTargets();
                onResume();
              }}
              className="px-4 py-2 text-xs font-semibold chamfer-sm border border-white/20 text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
            >
              Reiniciar partida
            </button>
          )}
          <button
            type="button"
            onClick={onBackToTitle}
            className="px-4 py-2 text-xs font-semibold chamfer-sm border border-white/20 text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            {showResume ? 'Voltar ao menu' : 'Fechar'}
          </button>
        </div>
      </div>
    </div>
  );
}
