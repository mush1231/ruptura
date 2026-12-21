import { useEffect, useState } from 'react';
import { Crosshair, Eye, Shield, Sparkles, Swords, Users } from 'lucide-react';
import { AGENT_LIST, AGENTS, type AbilitySlotKey, type AgentId, type AgentRole } from '../game/agents';
import type { PaletteColors } from '../game/types';
import { AbilityIcon, AgentPortrait } from './AbilityAndAgentIcons';

type RoleFilter = 'todos' | 'Duelista' | 'Controlador' | 'Iniciadora' | 'Sentinela';

const ALLY_NAMES = ['Rafa', 'Bia', 'Caju', 'Téo'];

function roleMatches(role: AgentRole, filter: RoleFilter): boolean {
  if (filter === 'todos') return true;
  if (filter === 'Controlador') return role === 'Controlador' || role === 'Controladora';
  return role === filter;
}

export function AgentSelect({
  selectedAgentId,
  palette,
  onSelectAgent,
  onLockIn,
  onBack,
}: {
  selectedAgentId: AgentId;
  palette: PaletteColors;
  onSelectAgent: (id: AgentId) => void;
  onLockIn: () => void;
  onBack: () => void;
}) {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('todos');
  const [activeInfoTab, setActiveInfoTab] = useState<'info' | AbilitySlotKey>('info');
  const [countdown, setCountdown] = useState(55);
  const [allyLocks, setAllyLocks] = useState<number>(1);
  const [enemyLocks, setEnemyLocks] = useState<number>(1);

  const agent = AGENTS[selectedAgentId];
  const otherAgents = AGENT_LIST.filter((a) => a.id !== selectedAgentId).map((a) => a.id);
  const filteredAgents = AGENT_LIST.filter((a) => roleMatches(a.role, roleFilter));

  // Contagem regressiva e travamento progressivo de aliados/inimigos bots
  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          onLockIn();
          return 0;
        }
        return prev - 1;
      });
      setAllyLocks((prev) => Math.min(4, prev + 1));
      setEnemyLocks((prev) => Math.min(5, prev + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [onLockIn]);

  const roleTabs: Array<{ id: RoleFilter; label: string; icon: React.ReactNode }> = [
    { id: 'todos', label: 'Todos', icon: <Users className="w-4 h-4" /> },
    { id: 'Duelista', label: 'Duelista', icon: <Swords className="w-4 h-4" /> },
    { id: 'Controlador', label: 'Controlador', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'Iniciadora', label: 'Iniciadora', icon: <Eye className="w-4 h-4" /> },
    { id: 'Sentinela', label: 'Sentinela', icon: <Shield className="w-4 h-4" /> },
  ];

  const activeAbility = activeInfoTab !== 'info' ? agent.abilities[activeInfoTab] : null;

  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between p-6 select-none pointer-events-none">
      {/* Gradiente sutil nas laterais deixando o agente 3D limpo ao centro */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(8,14,20,0.82) 0%, rgba(8,14,20,0.16) 32%, rgba(8,14,20,0.08) 68%, rgba(8,14,20,0.84) 100%)',
        }}
      />

      {/* === LINHA SUPERIOR: Mapa + Voltar === */}
      <div className="relative z-10 flex items-start justify-between w-full">
        {/* Card do mapa à esquerda */}
        <div
          className="flex items-center gap-3 px-4 py-2.5 border border-white/20 pointer-events-auto"
          style={{
            background: 'rgba(13, 21, 29, 0.86)',
            borderLeft: `3px solid ${palette.allyHex}`,
          }}
        >
          <div className="w-9 h-9 flex items-center justify-center border border-white/20" style={{ background: 'rgba(20,184,166,0.18)', color: palette.allyHex }}>
            <Crosshair className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-2xl font-bold tracking-[0.12em] uppercase text-white">
              PORTO VELHO
            </div>
            <div className="text-[10px] tracking-[0.2em] uppercase text-slate-300">
              Padrão · 5v5 Bots
            </div>
          </div>
        </div>

        {/* Botão voltar discreto */}
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 chamfer-sm border border-white/25 font-display text-xs font-bold uppercase tracking-widest text-slate-200 hover:bg-white/10 transition-colors cursor-pointer pointer-events-auto"
          style={{ background: 'rgba(12, 19, 25, 0.78)' }}
        >
          ← Voltar
        </button>
      </div>

      {/* === MEIO: Grade de Agentes à esquerda | Palco 3D livre ao centro | Info à direita === */}
      <div className="relative z-10 flex-1 min-h-0 flex items-center justify-between gap-6 my-4">
        {/* --- ESQUERDA: Filtro por função + Grade dos 6 agentes --- */}
        <div className="w-[292px] flex flex-col gap-3 pointer-events-auto">
          <div className="grid grid-cols-5 gap-1">
            {roleTabs.map((rt) => {
              const active = roleFilter === rt.id;
              return (
                <button
                  key={rt.id}
                  type="button"
                  title={rt.label}
                  aria-label={rt.label}
                  onClick={() => setRoleFilter(rt.id)}
                  className="h-9 flex items-center justify-center border transition-colors cursor-pointer"
                  style={{
                    background: active ? 'rgba(255,255,255,0.92)' : 'rgba(13,21,29,0.78)',
                    borderColor: active ? '#ffffff' : 'rgba(255,255,255,0.2)',
                    color: active ? '#0b141b' : '#cbd5e1',
                  }}
                >
                  {rt.icon}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {filteredAgents.map((a) => {
              const active = a.id === selectedAgentId;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    onSelectAgent(a.id);
                    setActiveInfoTab('info');
                  }}
                  className="flex flex-col items-center p-1 border transition-transform hover:scale-[1.03] cursor-pointer"
                  style={{
                    background: active ? 'rgba(20,184,166,0.28)' : 'rgba(12,19,25,0.78)',
                    borderColor: active ? palette.allyHex : 'rgba(255,255,255,0.22)',
                    boxShadow: active ? `0 0 14px rgba(20,184,166,0.35)` : 'none',
                  }}
                >
                  <AgentPortrait agentId={a.id} size={78} teamColor={active ? palette.allyHex : a.primaryColor} />
                  <span className="font-display text-xs font-bold tracking-wider uppercase text-white mt-1">
                    {a.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="text-[11px] text-slate-300 leading-snug px-2 py-1.5 border border-white/10" style={{ background: 'rgba(10,16,22,0.7)' }}>
            Selecione um agente para ver o modelo 3D em tempo real antes de entrar na partida.
          </div>
        </div>

        {/* --- DIREITA: Função, Nome gigante e Abas INFO / C / Q / E / X --- */}
        <div className="w-[330px] flex flex-col gap-3 pointer-events-auto">
          <div>
            <div className="font-display text-sm font-semibold tracking-[0.26em] uppercase text-slate-200">
              {agent.role} · {agent.origin}
            </div>
            <h1
              className="font-display text-7xl font-bold tracking-[0.06em] uppercase leading-[0.9] mt-1"
              style={{ color: '#f8fafc', textShadow: '0 4px 20px rgba(0,0,0,0.45)' }}
            >
              {agent.name}
            </h1>
          </div>

          {/* Barra INFO | C | Q | E | X */}
          <div className="grid grid-cols-5 border border-white/20" style={{ background: 'rgba(12,19,25,0.82)' }}>
            <button
              type="button"
              onClick={() => setActiveInfoTab('info')}
              className="py-2 flex flex-col items-center gap-0.5 border-r border-white/15 cursor-pointer transition-colors"
              style={{
                background: activeInfoTab === 'info' ? 'rgba(255,255,255,0.16)' : 'transparent',
                color: activeInfoTab === 'info' ? '#ffffff' : '#94a3b8',
              }}
            >
              <Crosshair className="w-4 h-4" />
              <span className="font-mono-num text-[10px] font-bold">INFO</span>
            </button>
            {(['C', 'Q', 'E', 'X'] as AbilitySlotKey[]).map((slot) => {
              const ab = agent.abilities[slot];
              const active = activeInfoTab === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setActiveInfoTab(slot)}
                  className="py-2 flex flex-col items-center gap-0.5 border-r last:border-r-0 border-white/15 cursor-pointer transition-colors"
                  style={{
                    background: active ? 'rgba(255,255,255,0.16)' : 'transparent',
                    color: active ? agent.primaryColor : '#94a3b8',
                  }}
                >
                  <AbilityIcon icon={ab.icon} className="w-4 h-4" />
                  <span className="font-mono-num text-[10px] font-bold">{slot}</span>
                </button>
              );
            })}
          </div>

          {/* Descrição ativa */}
          <div
            className="p-4 border border-white/15 min-h-[146px] flex flex-col justify-between"
            style={{ background: 'rgba(12,19,25,0.84)', borderTop: `2px solid ${agent.primaryColor}` }}
          >
            {activeInfoTab === 'info' ? (
              <>
                <p className="text-sm text-slate-100 leading-relaxed">{agent.bio}</p>
                <div className="mt-3 pt-2.5 border-t border-white/10">
                  <div className="font-display text-xs font-bold uppercase tracking-widest" style={{ color: agent.primaryColor }}>
                    {agent.role}
                  </div>
                  <p className="text-xs text-slate-300 italic mt-0.5">"{agent.voiceline}"</p>
                </div>
              </>
            ) : activeAbility ? (
              <>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xl font-bold uppercase tracking-wide text-white">
                      {activeAbility.name}
                    </span>
                    <span className="font-mono-num text-[11px] font-semibold" style={{ color: agent.primaryColor }}>
                      {activeAbility.kind === 'ultimate'
                        ? `${activeAbility.ultPoints} pts`
                        : activeAbility.cost === 0
                          ? 'Assinatura'
                          : `¤ ${activeAbility.cost}`}
                    </span>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed mt-2">
                    {activeAbility.description}
                  </p>
                </div>
                <div className="mt-2 pt-2 border-t border-white/10 text-[11px] text-slate-400">
                  Tecla [{activeAbility.slot}] · {activeAbility.maxCharges} carga(s)
                  {activeAbility.cooldownSec ? ` · recarga ${activeAbility.cooldownSec}s` : ''}
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* === RODAPÉ: Equipe 5 jogadores + Timer/CONFIRMAR central + Inimigos prontos === */}
      <div className="relative z-10 flex items-end justify-between w-full">
        {/* Espaço esquerdo para centralizar perfeitamente */}
        <div className="w-[210px] text-[11px] text-slate-300">
          Dica: escolha funções variadas para cobrir ataques e defesas.
        </div>

        {/* Centro: Timer + CONFIRMAR + tira dos 5 aliados */}
        <div className="flex flex-col items-center gap-2.5 pointer-events-auto">
          <div className="font-display text-5xl font-bold font-mono-num text-white leading-none hud-text-shadow">
            {countdown}
          </div>

          <button
            type="button"
            data-lock-in="true"
            onClick={onLockIn}
            className="px-14 py-3 chamfer font-display text-2xl font-bold tracking-[0.18em] uppercase transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
            style={{
              background: '#f43f5e',
              color: '#ffffff',
            }}
          >
            CONFIRMAR
          </button>

          {/* 5 Retratos da equipe aliada */}
          <div className="flex items-center gap-2 mt-1">
            {/* Você */}
            <div className="flex flex-col items-center">
              <AgentPortrait agentId={selectedAgentId} size={50} teamColor={palette.allyHex} />
              <span className="font-display text-[11px] font-bold text-white tracking-wider mt-0.5">
                VOCÊ
              </span>
              <span className="text-[9px] uppercase tracking-wider" style={{ color: palette.allyHex }}>
                Escolhendo
              </span>
            </div>
            {/* 4 Aliados */}
            {ALLY_NAMES.map((name, i) => {
              const aId = otherAgents[i % otherAgents.length];
              const locked = i < allyLocks;
              return (
                <div key={name} className="flex flex-col items-center">
                  <AgentPortrait
                    agentId={aId}
                    size={50}
                    teamColor={locked ? palette.allyHex : 'rgba(255,255,255,0.28)'}
                    alive={locked}
                  />
                  <span className="font-display text-[11px] font-semibold text-slate-200 tracking-wider mt-0.5">
                    {name}
                  </span>
                  <span className="text-[9px] uppercase tracking-wider text-slate-400">
                    {locked ? 'Pronto' : '...'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Direita: Inimigos prontos */}
        <div className="w-[210px] flex flex-col items-end gap-1.5">
          <span className="font-display text-xs font-bold tracking-[0.18em] uppercase text-slate-200">
            INIMIGOS PRONTOS
          </span>
          <div className="flex items-center gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <span
                key={i}
                className="w-3.5 h-3.5 rotate-45 border transition-colors"
                style={{
                  background: i < enemyLocks ? palette.enemyHex : 'rgba(15,23,42,0.45)',
                  borderColor: i < enemyLocks ? palette.enemyHex : 'rgba(255,255,255,0.45)',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
