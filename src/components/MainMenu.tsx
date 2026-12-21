import { useState } from 'react';
import { Settings } from 'lucide-react';
import { AGENT_LIST, AGENTS, type AgentId } from '../game/agents';
import type { HudSnapshot, MenuTab, PaletteColors } from '../game/types';
import { AbilityIcon, AgentPortrait } from './AbilityAndAgentIcons';
import { WeaponSilhouette } from './WeaponIcons';

const MENU_TABS: Array<{ id: MenuTab; label: string }> = [
  { id: 'jogar', label: 'Jogar' },
  { id: 'agentes', label: 'Agentes' },
  { id: 'colecao', label: 'Coleção' },
  { id: 'loja', label: 'Loja' },
  { id: 'passe', label: 'Passe' },
  { id: 'carreira', label: 'Carreira' },
];

const COLLECTIONS = [
  {
    name: 'Carnaval Neon',
    rarity: 'Lendária',
    accent: '#f43f5e',
    weapon: 'corisco' as const,
    note: 'Modelo modificado, sons pulsantes, efeitos prismáticos e inspeção especial.',
  },
  {
    name: 'Sertão Solar',
    rarity: 'Épica',
    accent: '#f59e0b',
    weapon: 'sentenca' as const,
    note: 'Chapa escovada dourada com entalhes de xilogravura e acabamento térmico.',
  },
  {
    name: 'Abissal',
    rarity: 'Rara',
    accent: '#0ea5e9',
    weapon: 'agulha' as const,
    note: 'Casco fosco de profundidade com linhas luminosas azul-turquesa.',
  },
  {
    name: 'Relíquia de Jade',
    rarity: 'Comum',
    accent: '#10b981',
    weapon: 'ferrao' as const,
    note: 'Inserções polidas de pedra verde em armação tática leve.',
  },
];

const DAILY_OFFERS = [
  { name: 'Corisco · Carnaval Neon', rarity: 'Lendária', price: '1.750 VP', earned: false, weapon: 'corisco' as const, accent: '#f43f5e' },
  { name: 'Sentença · Sertão Solar', rarity: 'Épica', price: '1.200 VP', earned: false, weapon: 'sentenca' as const, accent: '#f59e0b' },
  { name: 'Agulha · Abissal', rarity: 'Rara', price: '4.500 CF', earned: true, weapon: 'agulha' as const, accent: '#0ea5e9' },
  { name: 'Ferrão · Relíquia de Jade', rarity: 'Comum', price: '2.200 CF', earned: true, weapon: 'ferrao' as const, accent: '#10b981' },
];

const PASS_TIERS = [
  { tier: 1, free: 'Emblema Porto Velho', paid: 'Pardal · Abissal' },
  { tier: 5, free: '300 Créditos de Fratura', paid: 'Chaveiro Guindaste' },
  { tier: 10, free: 'Título: Vigia do Cais', paid: 'Zunido · Sertão Solar' },
  { tier: 20, free: 'Spray: Onda Quebra', paid: 'Faca · Relíquia de Jade' },
  { tier: 30, free: '500 Créditos de Fratura', paid: 'Corisco · Carnaval Neon' },
];

export function MainMenu({
  selectedAgentId,
  palette,
  hud,
  onSelectAgent,
  onStart,
  onOpenSettings,
}: {
  selectedAgentId: AgentId;
  palette: PaletteColors;
  hud: HudSnapshot;
  onSelectAgent: (id: AgentId) => void;
  onStart: () => void;
  onOpenSettings: () => void;
}) {
  const [tab, setTab] = useState<MenuTab>('jogar');
  const agent = AGENTS[selectedAgentId];
  const accuracy = hud.shotsFired > 0 ? Math.round((hud.shotsHit / hud.shotsFired) * 100) : 0;

  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between pointer-events-none select-none">
      {/* Gradiente lateral esquerdo suave para deixar a vitrine 3D do agente limpa à direita */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            tab === 'jogar' || tab === 'agentes'
              ? 'linear-gradient(90deg, rgba(8,14,20,0.88) 0%, rgba(8,14,20,0.62) 42%, rgba(8,14,20,0.08) 74%, rgba(8,14,20,0.22) 100%)'
              : 'rgba(9,15,22,0.84)',
        }}
      />

      {/* === BARRA DE NAVEGAÇÃO SUPERIOR === */}
      <header className="relative z-10 flex items-center justify-between px-8 py-4 pointer-events-auto border-b border-white/12" style={{ background: 'rgba(9, 14, 20, 0.72)' }}>
        <div className="flex items-center gap-7">
          <button
            type="button"
            onClick={() => setTab('jogar')}
            className="flex items-center gap-2.5 cursor-pointer"
            aria-label="Início Fratura"
          >
            <svg width="26" height="26" viewBox="0 0 36 36" aria-hidden="true">
              <polygon points="3,6 22,6 15,30 3,30" fill={palette.allyHex} />
              <polygon points="26,6 33,6 26,30 19,30" fill={palette.enemyHex} />
            </svg>
            <span className="font-display text-2xl font-bold tracking-[0.12em] text-white leading-none">
              FRATURA
            </span>
          </button>

          <nav className="flex items-center gap-5" aria-label="Menu principal">
            {MENU_TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className="relative py-1.5 font-display text-base font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
                  style={{ color: active ? '#ffffff' : '#94a3b8' }}
                >
                  {t.label}
                  {active && (
                    <span
                      className="absolute left-0 right-0 -bottom-[17px] h-[3px]"
                      style={{ background: palette.allyHex }}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 font-mono-num text-xs text-slate-200">
            <span>CF 2.400</span>
            <span className="h-3.5 w-px bg-white/20" />
            <span style={{ color: palette.enemyHex }}>VP 1.250</span>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Configurações"
            className="w-9 h-9 flex items-center justify-center chamfer-sm border border-white/20 text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* === CONTEÚDO DA ABA ATIVA === */}
      <div className="relative z-10 flex-1 min-h-0 px-8 py-6 flex items-center">
        {tab === 'jogar' && (
          <div className="w-full max-w-[520px] flex flex-col gap-5 pointer-events-auto">
            <div>
              <span className="font-display text-xs font-semibold tracking-[0.26em] uppercase" style={{ color: palette.allyHex }}>
                5v5 Tático · Porto Velho
              </span>
              <h1 className="font-display text-7xl font-bold tracking-[0.06em] text-white leading-[0.95] mt-1">
                FRATURA
              </h1>
              <p className="text-sm text-slate-200 mt-3 max-w-[400px] leading-relaxed">
                Dispute até 13 rodadas em cidades reconstruídas. Plante ou desative o Núcleo, gerencie sua economia e domine os poderes de cada agente.
              </p>
            </div>

            {/* Resumo do agente selecionado em destaque 3D à direita */}
            <div className="flex items-center gap-3.5 p-3 border border-white/15 max-w-[380px]" style={{ background: 'rgba(13, 21, 29, 0.8)' }}>
              <AgentPortrait agentId={agent.id} size={56} teamColor={agent.primaryColor} />
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-2xl font-bold text-white leading-none">{agent.name}</span>
                  <span className="text-[11px] uppercase tracking-wider" style={{ color: agent.primaryColor }}>
                    {agent.role}
                  </span>
                </div>
                <p className="text-xs text-slate-300 italic mt-1 truncate">"{agent.voiceline}"</p>
                <button
                  type="button"
                  onClick={() => setTab('agentes')}
                  className="text-[11px] font-display uppercase tracking-wider mt-1 hover:underline cursor-pointer"
                  style={{ color: palette.allyHex }}
                >
                  Trocar agente →
                </button>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                data-start="true"
                onClick={onStart}
                className="px-10 py-3.5 chamfer font-display text-xl font-bold tracking-[0.14em] uppercase transition-transform hover:scale-[1.02] active:scale-[0.99] cursor-pointer"
                style={{
                  background: palette.allyHex,
                  color: '#041214',
                }}
              >
                JOGAR 5v5
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="px-5 py-3.5 chamfer font-display text-sm font-semibold tracking-[0.12em] uppercase border border-white/25 text-slate-100 hover:bg-white/10 transition-colors cursor-pointer"
                style={{ background: 'rgba(12, 19, 25, 0.7)' }}
              >
                Configurações
              </button>
            </div>
          </div>
        )}

        {tab === 'agentes' && (
          <div className="w-full max-w-[610px] flex flex-col gap-4 pointer-events-auto">
            <div>
              <span className="font-display text-xs tracking-[0.22em] uppercase text-slate-400">
                Selecione seu agente · Prévia 3D ao vivo →
              </span>
              <h2 className="font-display text-4xl font-bold tracking-wider uppercase text-white leading-tight">
                {agent.name}{' '}
                <span className="text-xl font-medium" style={{ color: agent.primaryColor }}>
                  · {agent.role} ({agent.origin})
                </span>
              </h2>
              <p className="text-sm text-slate-200 mt-1 leading-relaxed">{agent.bio}</p>
              <p className="text-xs text-slate-400 italic mt-1">"{agent.voiceline}"</p>
            </div>

            {/* Grade dos 6 agentes */}
            <div className="grid grid-cols-6 gap-2">
              {AGENT_LIST.map((a) => {
                const active = a.id === selectedAgentId;
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => onSelectAgent(a.id)}
                    className="flex flex-col items-center p-1.5 border transition-colors cursor-pointer"
                    style={{
                      background: active ? 'rgba(20, 184, 166, 0.22)' : 'rgba(12, 19, 25, 0.78)',
                      borderColor: active ? palette.allyHex : 'rgba(255,255,255,0.16)',
                    }}
                  >
                    <AgentPortrait agentId={a.id} size={58} teamColor={active ? palette.allyHex : a.primaryColor} />
                    <span className="font-display text-xs font-bold tracking-wider text-white mt-1">
                      {a.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Poderes do agente selecionado */}
            <div className="grid grid-cols-2 gap-2.5">
              {(['C', 'Q', 'E', 'X'] as const).map((slot) => {
                const ab = agent.abilities[slot];
                return (
                  <div
                    key={slot}
                    className="flex items-start gap-3 p-3 border border-white/15"
                    style={{ background: 'rgba(12, 19, 25, 0.82)' }}
                  >
                    <div
                      className="w-10 h-10 shrink-0 flex items-center justify-center border border-white/20"
                      style={{ color: agent.primaryColor, background: 'rgba(0,0,0,0.35)' }}
                    >
                      <AbilityIcon icon={ab.icon} className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold uppercase tracking-wide text-white truncate">
                          [{slot}] {ab.name}
                        </span>
                        <span className="font-mono-num text-[10px] text-slate-300 shrink-0">
                          {ab.kind === 'ultimate' ? `${ab.ultPoints} pts` : ab.cost === 0 ? 'Grátis' : `¤ ${ab.cost}`}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-snug mt-0.5">{ab.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                data-start="true"
                onClick={onStart}
                className="px-7 py-2.5 chamfer font-display text-base font-bold uppercase tracking-widest cursor-pointer"
                style={{ background: palette.allyHex, color: '#041214' }}
              >
                Jogar com {agent.name}
              </button>
            </div>
          </div>
        )}

        {tab === 'colecao' && (
          <div className="w-full max-w-[1040px] mx-auto flex flex-col gap-5 pointer-events-auto">
            <div>
              <h2 className="font-display text-4xl font-bold tracking-wider uppercase text-white">
                Coleção de Visuais
              </h2>
              <p className="text-sm text-slate-300">
                Todas as skins são exclusivamente visuais, sem qualquer vantagem competitiva.
              </p>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {COLLECTIONS.map((col) => (
                <div
                  key={col.name}
                  className="p-4 border border-white/15 flex flex-col justify-between gap-4"
                  style={{ background: 'rgba(13, 21, 29, 0.88)', borderTop: `3px solid ${col.accent}` }}
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: col.accent }}>
                      {col.rarity}
                    </span>
                    <h3 className="font-display text-2xl font-bold text-white mt-0.5">{col.name}</h3>
                    <div className="h-24 flex items-center justify-center my-2 bg-black/25 border border-white/5">
                      <WeaponSilhouette weaponId={col.weapon} className="w-[82%] h-14" style={{ color: col.accent }} />
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-snug">{col.note}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'loja' && (
          <div className="w-full max-w-[1040px] mx-auto flex flex-col gap-5 pointer-events-auto">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="font-display text-4xl font-bold tracking-wider uppercase text-white">
                  Loja Diária
                </h2>
                <p className="text-sm text-slate-300">
                  4 ofertas diretas, preços transparentes e zero caixas aleatórias.
                </p>
              </div>
              <span className="text-xs font-mono-num text-slate-400">CF = ganhos jogando · VP = moeda paga</span>
            </div>

            {/* Pacote destaque */}
            <div
              className="p-5 border border-white/20 flex items-center justify-between gap-6"
              style={{
                background: 'linear-gradient(90deg, rgba(244,63,94,0.22) 0%, rgba(13,21,29,0.92) 60%)',
              }}
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-rose-400">Pacote em Destaque</span>
                <h3 className="font-display text-3xl font-bold uppercase text-white mt-0.5">
                  Carnaval Neon · Coleção Completa
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Visual lendário com som exclusivo, efeitos e animação de inspeção.
                </p>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono-num text-2xl font-bold text-white">3.400 VP</div>
                <div className="text-[11px] text-slate-400">Prévia visual · etapa futura</div>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              {DAILY_OFFERS.map((offer) => (
                <div
                  key={offer.name}
                  className="p-4 border border-white/15 flex flex-col justify-between gap-3"
                  style={{ background: 'rgba(13, 21, 29, 0.88)', borderTop: `2px solid ${offer.accent}` }}
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: offer.accent }}>
                      {offer.rarity}
                    </span>
                    <div className="font-display text-lg font-bold text-white mt-0.5">{offer.name}</div>
                  </div>
                  <div className="h-16 flex items-center justify-center bg-black/25">
                    <WeaponSilhouette weaponId={offer.weapon} className="w-[82%] h-11 text-slate-100" />
                  </div>
                  <div className="font-mono-num text-sm font-bold" style={{ color: offer.earned ? palette.allyHex : palette.enemyHex }}>
                    {offer.price}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'passe' && (
          <div className="w-full max-w-[920px] mx-auto flex flex-col gap-4 pointer-events-auto">
            <div>
              <h2 className="font-display text-4xl font-bold tracking-wider uppercase text-white">
                Passe de Temporada · Ato I
              </h2>
              <p className="text-sm text-slate-300">
                Trilhas grátis e paga com recompensas claras a cada marco.
              </p>
            </div>
            <div className="border border-white/15 overflow-hidden" style={{ background: 'rgba(13, 21, 29, 0.88)' }}>
              <div className="grid grid-cols-[90px_1fr_1fr] px-4 py-2 text-[11px] font-display font-bold uppercase tracking-wider text-slate-400 border-b border-white/15 bg-black/30">
                <span>Nível</span>
                <span>Trilha Grátis</span>
                <span style={{ color: palette.enemyHex }}>Trilha Paga</span>
              </div>
              {PASS_TIERS.map((p) => (
                <div key={p.tier} className="grid grid-cols-[90px_1fr_1fr] px-4 py-3 text-sm border-b last:border-b-0 border-white/10">
                  <span className="font-mono-num font-bold text-white">{p.tier}</span>
                  <span className="text-slate-200">{p.free}</span>
                  <span className="font-medium text-amber-200">{p.paid}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'carreira' && (
          <div className="w-full max-w-[820px] mx-auto flex flex-col gap-5 pointer-events-auto">
            <div>
              <h2 className="font-display text-4xl font-bold tracking-wider uppercase text-white">
                Carreira
              </h2>
              <p className="text-sm text-slate-300">
                Estatísticas da sessão atual em Porto Velho.
              </p>
            </div>
            <div className="grid grid-cols-4 gap-3.5">
              {[
                { label: 'Abates', value: hud.kills, color: palette.allyHex },
                { label: 'Mortes', value: hud.deaths, color: '#f8fafc' },
                { label: 'Headshots', value: hud.headshots, color: palette.enemyHex },
                { label: 'Precisão', value: `${accuracy}%`, color: '#f8fafc' },
              ].map((s) => (
                <div key={s.label} className="p-5 border border-white/15" style={{ background: 'rgba(13, 21, 29, 0.88)' }}>
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">{s.label}</div>
                  <div className="font-display text-5xl font-bold font-mono-num mt-1" style={{ color: s.color }}>
                    {s.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* === RODAPÉ: Controles limpos === */}
      <footer className="relative z-10 px-8 py-3 flex items-center justify-between text-[11px] text-slate-300/90 border-t border-white/10" style={{ background: 'rgba(9, 14, 20, 0.6)' }}>
        <span>
          WASD Mover · Shift Silencioso · Ctrl Agachar · Espaço Pular · Clique Atirar · B Loja · C/Q/E/X Poderes · 4/F Núcleo · Z Marcar · Esc Pausa
        </span>
        <span className="font-display uppercase tracking-widest text-slate-400">
          Etapa 2 · 5v5 Bots
        </span>
      </footer>
    </div>
  );
}
