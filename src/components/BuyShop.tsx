import { useState } from 'react';
import { Shield, X } from 'lucide-react';
import { AGENTS } from '../game/agents';
import { ECONOMY_RULES } from '../game/economy';
import { WEAPONS } from '../game/weapons';
import type { HudSnapshot, PaletteColors, WeaponId } from '../game/types';
import { AbilityIcon, AgentPortrait } from './AbilityAndAgentIcons';
import { WeaponSilhouette } from './WeaponIcons';

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

type PreviewItem =
  | { kind: 'weapon'; id: WeaponId }
  | { kind: 'armor'; tier: 25 | 50 }
  | { kind: 'ability'; slot: 'C' | 'Q' | 'E' };

function ArmorShieldSvg({ tier, className = 'w-14 h-14' }: { tier: 25 | 50; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <path
        d="M32 6L52 14v17c0 13-8.6 22.8-20 27-11.4-4.2-20-14-20-27V14L32 6z"
        fill="currentColor"
        fillOpacity={tier === 50 ? '0.92' : '0.2'}
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {tier === 50 ? (
        <path
          d="M32 16l11 4.5v10.2c0 7.2-4.7 12.6-11 15-6.3-2.4-11-7.8-11-15V20.5L32 16z"
          fill="#0c151c"
          fillOpacity="0.65"
        />
      ) : (
        <path d="M32 16L43 20.5v10c0 6.5-4.3 11.4-11 13.7V16z" fill="currentColor" fillOpacity="0.55" />
      )}
      {tier === 50 && (
        <path d="M32 23v14M25 30h14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function BuyShop({
  hud,
  palette,
  onBuyWeapon,
  onBuyArmor,
  onBuyAbility,
  onQuickCall,
  onSkipBuy,
  onClose,
}: {
  hud: HudSnapshot;
  palette: PaletteColors;
  onBuyWeapon: (id: WeaponId) => void;
  onBuyArmor: (tier: 25 | 50) => void;
  onBuyAbility: (slot: 'C' | 'Q') => void;
  onQuickCall: (msg: string) => void;
  onSkipBuy: () => void;
  onClose: () => void;
}) {
  const [preview, setPreview] = useState<PreviewItem>({
    kind: 'weapon',
    id: hud.ownedPrimary ?? hud.weaponId,
  });

  const canBuyPhase = hud.roundPhase === 'buy';
  const agent = AGENTS[hud.agentId];
  const allies = hud.roster.filter((r) => r.team === 'ally');
  const enemies = hud.roster.filter((r) => r.team === 'enemy');
  const teammates = allies.filter((r) => !r.isPlayer);

  const isOwnedWeapon = (id: WeaponId) => hud.ownedPrimary === id || hud.ownedSecondary === id;

  const canAffordWeapon = (id: WeaponId) => {
    const def = WEAPONS[id];
    if (isOwnedWeapon(id)) return true;
    const prevId = def.slot === 'primary' ? hud.ownedPrimary : hud.ownedSecondary;
    const refund = prevId ? WEAPONS[prevId].price : 0;
    return hud.credits + refund >= def.price;
  };

  const renderWeaponCard = (id: WeaponId, heightClass = 'h-[76px]') => {
    const def = WEAPONS[id];
    const owned = isOwnedWeapon(id);
    const affordable = canAffordWeapon(id);
    const selected = preview.kind === 'weapon' && preview.id === id;

    return (
      <button
        key={id}
        type="button"
        onMouseEnter={() => setPreview({ kind: 'weapon', id })}
        onFocus={() => setPreview({ kind: 'weapon', id })}
        onClick={() => {
          setPreview({ kind: 'weapon', id });
          if (canBuyPhase) onBuyWeapon(id);
        }}
        disabled={!canBuyPhase && !owned}
        className={`relative w-full ${heightClass} px-2.5 py-1.5 flex flex-col justify-between text-left border transition-colors cursor-pointer disabled:cursor-default`}
        style={{
          background: owned
            ? 'rgba(20, 184, 166, 0.28)'
            : selected
              ? 'rgba(255, 255, 255, 0.14)'
              : 'rgba(19, 28, 36, 0.72)',
          borderColor: owned
            ? palette.allyHex
            : selected
              ? 'rgba(255,255,255,0.55)'
              : 'rgba(255,255,255,0.1)',
          opacity: !owned && !affordable ? 0.52 : 1,
        }}
      >
        <div className="flex-1 flex items-center justify-center min-h-0">
          <WeaponSilhouette
            weaponId={id}
            className="w-[82%] max-h-[38px] text-slate-100 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]"
          />
        </div>
        <div className="flex flex-col leading-tight">
          {owned ? (
            <span className="font-mono-num text-[10px] font-bold tracking-wider uppercase" style={{ color: palette.allyHex }}>
              EQUIPADA
            </span>
          ) : (
            <span
              className="font-mono-num text-[11px] font-semibold"
              style={{ color: affordable ? '#f8fafc' : '#fca5a5' }}
            >
              {def.price === 0 ? 'GRÁTIS' : `¤ ${def.price.toLocaleString('pt-BR')}`}
            </span>
          )}
          <span className="font-display text-[13px] font-semibold tracking-wider uppercase text-slate-100 truncate">
            {def.name}
          </span>
        </div>
      </button>
    );
  };

  const renderArmorCard = (tier: 25 | 50) => {
    const cost = tier === 50 ? ECONOMY_RULES.heavyArmorCost : ECONOMY_RULES.lightArmorCost;
    const owned = tier === 50 ? hud.armor >= 50 : hud.armor >= 25 && hud.armor < 50;
    const diffCost = hud.armor === 25 && tier === 50 ? 600 : cost;
    const affordable = hud.credits >= diffCost;
    const selected = preview.kind === 'armor' && preview.tier === tier;

    return (
      <button
        key={tier}
        type="button"
        onMouseEnter={() => setPreview({ kind: 'armor', tier })}
        onFocus={() => setPreview({ kind: 'armor', tier })}
        onClick={() => {
          setPreview({ kind: 'armor', tier });
          if (canBuyPhase && !owned && hud.armor < tier) onBuyArmor(tier);
        }}
        className="relative w-full flex-1 px-3 py-3 flex flex-col justify-between items-center text-left border transition-colors cursor-pointer"
        style={{
          background: owned
            ? 'rgba(20, 184, 166, 0.28)'
            : selected
              ? 'rgba(255,255,255,0.14)'
              : 'rgba(19, 28, 36, 0.72)',
          borderColor: owned ? palette.allyHex : selected ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.1)',
          opacity: !owned && !affordable && hud.armor < tier ? 0.55 : 1,
        }}
      >
        <div className="flex-1 flex flex-col items-center justify-center gap-1.5">
          <ArmorShieldSvg
            tier={tier}
            className={`w-14 h-14 ${owned ? 'text-white' : 'text-slate-200'}`}
          />
          {owned && (
            <span className="font-mono-num text-xs font-bold" style={{ color: palette.allyHex }}>
              {hud.armor}/{tier}
            </span>
          )}
        </div>
        <div className="w-full leading-tight">
          {owned ? (
            <span className="font-mono-num text-[10px] font-bold tracking-wider uppercase" style={{ color: palette.allyHex }}>
              EQUIPADO
            </span>
          ) : (
            <span className="font-mono-num text-[11px] font-semibold" style={{ color: affordable ? '#f8fafc' : '#fca5a5' }}>
              {hud.armor > tier ? 'INCLUSO' : `¤ ${diffCost.toLocaleString('pt-BR')}`}
            </span>
          )}
          <div className="font-display text-[13px] font-semibold tracking-wider uppercase text-slate-100">
            {tier === 25 ? 'COLETE LEVE' : 'COLETE PESADO'}
          </div>
          <div className="text-[10px] text-slate-400">+{tier} escudo</div>
        </div>
      </button>
    );
  };

  const renderAbilityCard = (slot: 'C' | 'Q' | 'E') => {
    const def = agent.abilities[slot];
    const rt = hud.abilities[slot];
    const full = rt.charges >= def.maxCharges;
    const isSig = slot === 'E';
    const affordable = isSig || hud.credits >= def.cost;
    const selected = preview.kind === 'ability' && preview.slot === slot;

    return (
      <button
        key={slot}
        type="button"
        onMouseEnter={() => setPreview({ kind: 'ability', slot })}
        onFocus={() => setPreview({ kind: 'ability', slot })}
        onClick={() => {
          setPreview({ kind: 'ability', slot });
          if (canBuyPhase && !isSig) onBuyAbility(slot);
        }}
        className="relative flex-1 h-[84px] px-4 py-2.5 flex items-center justify-between border transition-colors cursor-pointer"
        style={{
          background: full
            ? 'rgba(20, 184, 166, 0.24)'
            : selected
              ? 'rgba(255,255,255,0.14)'
              : 'rgba(19, 28, 36, 0.72)',
          borderColor: full ? palette.allyHex : selected ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.14)',
        }}
      >
        <div className="flex flex-col justify-between h-full items-start">
          {/* Tecla + pontos de carga */}
          <div className="flex items-center gap-2">
            <span className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 bg-black/45 border border-white/25 text-slate-200">
              {slot}
            </span>
            <div className="flex items-center gap-1">
              {Array.from({ length: def.maxCharges }).map((_, i) => (
                <span
                  key={i}
                  className="w-2.5 h-2.5 rotate-45 border"
                  style={{
                    background: i < rt.charges ? palette.allyHex : 'transparent',
                    borderColor: i < rt.charges ? palette.allyHex : 'rgba(255,255,255,0.45)',
                  }}
                />
              ))}
            </div>
          </div>

          <div className="text-left leading-tight">
            <div
              className="font-mono-num text-[10px] font-bold uppercase tracking-wider"
              style={{ color: full ? palette.allyHex : affordable ? '#e2e8f0' : '#fca5a5' }}
            >
              {full ? 'CHEIO' : isSig ? 'ASSINATURA' : `¤ ${def.cost}`}
            </div>
            <div className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              {def.name}
            </div>
          </div>
        </div>

        <div className="w-12 h-12 flex items-center justify-center text-white/90">
          <AbilityIcon icon={def.icon} className="w-10 h-10" />
        </div>
      </button>
    );
  };

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col justify-between p-4 select-none"
      style={{ background: 'rgba(10, 15, 22, 0.88)' }}
      role="dialog"
      aria-label="Loja da Rodada"
    >
      {/* === TOPO: Retratos 5v5, placar, timer e fechar === */}
      <div className="relative flex items-center justify-center w-full mb-2">
        <div
          className="flex items-center gap-2 px-3 py-1 border border-white/15"
          style={{ background: 'rgba(13, 21, 29, 0.92)' }}
        >
          {/* Aliados */}
          <div className="flex items-center gap-1">
            {allies.map((m) => (
              <div key={m.id} className="flex flex-col items-center">
                <AgentPortrait agentId={m.agentId} size={30} teamColor={palette.allyHex} alive={m.alive} />
                <div className="w-[30px] h-1 bg-black/60 mt-0.5">
                  <div className="h-full" style={{ width: `${m.alive ? (m.hp / 100) * 100 : 0}%`, background: palette.allyHex }} />
                </div>
              </div>
            ))}
          </div>

          <span className="font-display text-2xl font-bold font-mono-num px-2.5" style={{ color: palette.allyHex }}>
            {hud.allyRounds}
          </span>

          {/* Timer central */}
          <div className="flex flex-col items-center min-w-[78px] px-2 border-x border-white/15">
            <span className="font-mono-num text-xl font-bold text-white leading-none">
              {formatClock(hud.roundTimer)}
            </span>
            <span className="font-display text-[10px] tracking-widest uppercase text-slate-300 mt-0.5">
              {canBuyPhase ? 'COMPRA' : 'EM JOGO'}
            </span>
          </div>

          <span className="font-display text-2xl font-bold font-mono-num px-2.5" style={{ color: palette.enemyHex }}>
            {hud.enemyRounds}
          </span>

          {/* Inimigos */}
          <div className="flex items-center gap-1">
            {enemies.map((m) => (
              <div key={m.id} className="flex flex-col items-center">
                <AgentPortrait agentId={m.agentId} size={30} teamColor={palette.enemyHex} alive={m.alive} />
                <div className="w-[30px] h-1 bg-black/60 mt-0.5">
                  <div className="h-full" style={{ width: `${m.alive ? 100 : 0}%`, background: palette.enemyHex }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Botões direita do topo */}
        <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {canBuyPhase && (
            <button
              type="button"
              onClick={() => {
                onSkipBuy();
                onClose();
              }}
              className="px-3 py-1.5 chamfer-sm font-display text-xs font-bold uppercase tracking-wider cursor-pointer border"
              style={{
                background: palette.allyHex,
                borderColor: palette.allyHex,
                color: '#041214',
              }}
            >
              Começar [F4]
            </button>
          )}
          <button
            type="button"
            aria-label="Fechar loja"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center border border-white/25 text-slate-100 hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* === CORPO: 3 Zonas Principais (Esquerda / Centro 5 Colunas + Habilidades / Direita Preview) === */}
      <div className="flex-1 min-h-0 w-full max-w-[1380px] mx-auto grid grid-cols-[238px_1fr_256px] gap-4 items-stretch">
        {/* --- COLUNA ESQUERDA: Créditos, chamadas e 4 aliados --- */}
        <div className="flex flex-col gap-1.5 min-h-0">
          {/* Card do jogador */}
          <div className="border border-white/20 overflow-hidden" style={{ background: 'rgba(18, 28, 37, 0.86)' }}>
            <div className="flex items-center gap-2.5 p-2">
              <AgentPortrait agentId={hud.agentId} size={58} teamColor={palette.allyHex} alive={hud.playerAlive} />
              <div className="flex-1 min-w-0 leading-tight">
                <div className="font-mono-num text-xl font-bold text-[#e7f8bc]">
                  ¤ {hud.credits.toLocaleString('pt-BR')}
                </div>
                <div className="font-display text-[10px] tracking-wider uppercase text-slate-300 mt-0.5">
                  MÍN. PRÓX.: <span className="font-mono-num text-white">¤ {hud.minNextRoundCredits.toLocaleString('pt-BR')}</span>
                </div>
                <div className="flex items-center gap-2 mt-1.5 text-slate-200">
                  <span className="flex items-center gap-0.5 text-[10px] font-mono-num">
                    <Shield className="w-3.5 h-3.5" style={{ color: hud.armor > 0 ? palette.allyHex : '#64748b' }} />
                    {hud.armor}
                  </span>
                  <WeaponSilhouette weaponId={hud.ownedSecondary} className="w-6 h-3 text-slate-300" />
                  {hud.ownedPrimary && (
                    <WeaponSilhouette weaponId={hud.ownedPrimary} className="w-10 h-3.5 text-white" />
                  )}
                </div>
              </div>
            </div>
            {/* Chamadas rápidas */}
            <div className="grid grid-cols-3 border-t border-white/15">
              {[
                { label: 'COMPRAR', full: 'VAMOS COMPRAR' },
                { label: 'SOBRA ¤', full: 'TENHO CRÉDITOS' },
                { label: 'POUPAR', full: 'VAMOS POUPAR' },
              ].map((c) => {
                const active = hud.buyMenuQuickCall === c.full;
                return (
                  <button
                    key={c.full}
                    type="button"
                    onClick={() => onQuickCall(c.full)}
                    className="py-1.5 font-display text-[10px] font-bold tracking-wider uppercase border-r last:border-r-0 border-white/15 hover:bg-white/10 transition-colors cursor-pointer"
                    style={{
                      background: active ? 'rgba(20,184,166,0.28)' : 'rgba(9,14,19,0.55)',
                      color: active ? palette.allyHex : '#e2e8f0',
                    }}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          {hud.buyMenuQuickCall && (
            <div
              className="px-2.5 py-1 border font-display text-[11px] font-bold tracking-wider uppercase text-center"
              style={{ borderColor: palette.allyHex, color: palette.allyHex, background: 'rgba(20,184,166,0.14)' }}
            >
              Chamada: {hud.buyMenuQuickCall}
            </div>
          )}

          {/* 4 Aliados */}
          <div className="flex flex-col gap-1.5 mt-0.5">
            {teammates.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-2 p-2 border border-white/12"
                style={{ background: 'rgba(18, 28, 37, 0.72)' }}
              >
                <AgentPortrait agentId={m.agentId} size={44} teamColor={palette.allyHex} alive={m.alive} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-sm font-semibold tracking-wide text-white truncate">
                      {m.name}
                    </span>
                    <span className="font-mono-num text-[11px] text-slate-200">
                      ¤ {m.credits.toLocaleString('pt-BR')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="flex items-center gap-0.5 text-[10px] font-mono-num text-slate-300">
                      <Shield className="w-3 h-3" style={{ color: m.armor > 0 ? palette.allyHex : '#475569' }} />
                      {m.armor}
                    </span>
                    <WeaponSilhouette weaponId={m.secondaryWeapon} className="w-5 h-2.5 text-slate-300" />
                    {m.primaryWeapon !== m.secondaryWeapon && (
                      <WeaponSilhouette weaponId={m.primaryWeapon} className="w-10 h-3 text-slate-100" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {!canBuyPhase && (
            <div className="mt-auto p-2.5 border border-amber-400/40 bg-amber-950/40 text-amber-200 text-[11px] leading-snug">
              Fase de compra encerrada. Você pode inspecionar armas ou voltar à rodada.
            </div>
          )}
        </div>

        {/* --- COLUNA CENTRAL: Grade 5 colunas + Habilidades --- */}
        <div className="flex flex-col justify-between gap-3 min-h-0">
          {/* 5 colunas de equipamento */}
          <div className="grid grid-cols-[1fr_1.1fr_1.15fr_1.15fr_0.92fr] gap-2.5 flex-1 min-h-0">
            {/* Coluna 1: PISTOLAS */}
            <div className="flex flex-col gap-1.5">
              <div className="px-2 py-0.5 font-display text-[11px] font-bold tracking-[0.16em] uppercase text-slate-100 border-b-2" style={{ borderColor: palette.allyHex, background: 'rgba(255,255,255,0.06)' }}>
                PISTOLAS
              </div>
              <div className="flex flex-col gap-1.5 flex-1">
                {renderWeaponCard('pardal', 'flex-1 min-h-[78px]')}
                {renderWeaponCard('ferrao', 'flex-1 min-h-[78px]')}
                {renderWeaponCard('marreta', 'flex-1 min-h-[78px]')}
              </div>
            </div>

            {/* Coluna 2: SUBMETRALHADORAS + ESCOPETAS */}
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-1.5 flex-1">
                <div className="px-2 py-0.5 font-display text-[11px] font-bold tracking-[0.16em] uppercase text-slate-100 border-b-2" style={{ borderColor: palette.allyHex, background: 'rgba(255,255,255,0.06)' }}>
                  SUBMETRALHADORAS
                </div>
                {renderWeaponCard('zunido', 'flex-1 min-h-[68px]')}
                {renderWeaponCard('enxame', 'flex-1 min-h-[68px]')}
              </div>
              <div className="flex flex-col gap-1.5 flex-1">
                <div className="px-2 py-0.5 font-display text-[11px] font-bold tracking-[0.16em] uppercase text-slate-100 border-b-2" style={{ borderColor: palette.allyHex, background: 'rgba(255,255,255,0.06)' }}>
                  ESCOPETAS
                </div>
                {renderWeaponCard('coice', 'flex-1 min-h-[68px]')}
                {renderWeaponCard('trovao', 'flex-1 min-h-[68px]')}
              </div>
            </div>

            {/* Coluna 3: RIFLES */}
            <div className="flex flex-col gap-1.5">
              <div className="px-2 py-0.5 font-display text-[11px] font-bold tracking-[0.16em] uppercase text-slate-100 border-b-2" style={{ borderColor: palette.allyHex, background: 'rgba(255,255,255,0.06)' }}>
                RIFLES
              </div>
              <div className="flex flex-col gap-1.5 flex-1">
                {renderWeaponCard('corisco', 'flex-1 min-h-[112px]')}
                {renderWeaponCard('sentenca', 'flex-1 min-h-[112px]')}
              </div>
            </div>

            {/* Coluna 4: PRECISÃO + PESADA */}
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-1.5 flex-[1.6]">
                <div className="px-2 py-0.5 font-display text-[11px] font-bold tracking-[0.16em] uppercase text-slate-100 border-b-2" style={{ borderColor: palette.allyHex, background: 'rgba(255,255,255,0.06)' }}>
                  PRECISÃO
                </div>
                {renderWeaponCard('agulha', 'flex-1 min-h-[72px]')}
                {renderWeaponCard('horizonte', 'flex-1 min-h-[72px]')}
              </div>
              <div className="flex flex-col gap-1.5 flex-1">
                <div className="px-2 py-0.5 font-display text-[11px] font-bold tracking-[0.16em] uppercase text-slate-100 border-b-2" style={{ borderColor: palette.allyHex, background: 'rgba(255,255,255,0.06)' }}>
                  PESADA
                </div>
                {renderWeaponCard('moenda', 'flex-1 min-h-[72px]')}
              </div>
            </div>

            {/* Coluna 5: COLETE */}
            <div className="flex flex-col gap-1.5">
              <div className="px-2 py-0.5 font-display text-[11px] font-bold tracking-[0.16em] uppercase text-slate-100 border-b-2" style={{ borderColor: palette.allyHex, background: 'rgba(255,255,255,0.06)' }}>
                COLETE
              </div>
              <div className="flex flex-col gap-2 flex-1">
                {renderArmorCard(25)}
                {renderArmorCard(50)}
              </div>
            </div>
          </div>

          {/* Linha inferior: HABILIDADES */}
          <div className="flex flex-col gap-1.5">
            <div
              className="px-2 py-0.5 text-center font-display text-[11px] font-bold tracking-[0.22em] uppercase text-slate-100 border-b-2"
              style={{ borderColor: palette.allyHex, background: 'rgba(255,255,255,0.06)' }}
            >
              HABILIDADES · {agent.name}
            </div>
            <div className="flex items-stretch gap-2.5">
              {renderAbilityCard('C')}
              {renderAbilityCard('Q')}
              {renderAbilityCard('E')}
            </div>
          </div>
        </div>

        {/* --- COLUNA DIREITA: Painel de prévia e estatísticas --- */}
        <div
          className="flex flex-col justify-between p-4 border border-white/15"
          style={{ background: 'rgba(15, 23, 31, 0.86)' }}
        >
          {preview.kind === 'weapon' && (() => {
            const w = WEAPONS[preview.id];
            return (
              <>
                <div className="flex flex-col items-center">
                  <div className="w-full h-36 flex items-center justify-center border-b border-white/10">
                    <WeaponSilhouette weaponId={w.id} className="w-[88%] max-h-24 text-white drop-shadow-[0_6px_12px_rgba(0,0,0,0.5)]" />
                  </div>
                  <h2 className="font-display text-3xl font-bold tracking-wider uppercase text-white mt-3">
                    {w.name}
                  </h2>
                  <p className="text-[11px] text-slate-300 text-center mt-1 leading-snug">{w.summary}</p>
                </div>

                <div className="space-y-3 text-xs border-t border-white/10 pt-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">Disparo Principal</div>
                    <div className="text-slate-100 font-medium mt-0.5">
                      {w.automatic ? 'Automático' : 'Semiautomático'} · <span className="font-mono-num">{w.fireRate.toFixed(1)} tiros/s</span>
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1">Dano por Distância</div>
                    <div className="space-y-1">
                      {w.damageRanges.map((r, i) => {
                        const prevMax = i === 0 ? 0 : w.damageRanges[i - 1].maxMeters;
                        const rangeLabel = Number.isFinite(r.maxMeters) ? `${prevMax}-${r.maxMeters}m` : `${prevMax}m+`;
                        return (
                          <div key={i} className="flex items-center justify-between text-[11px] font-mono-num bg-white/5 px-2 py-1">
                            <span className="text-slate-300">
                              {rangeLabel}
                            </span>
                            <span className="text-white">
                              C:{r.head} T:{r.body} P:{r.legs}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="bg-white/5 px-2 py-1.5">
                      <div className="text-[10px] text-slate-400 uppercase">Pente</div>
                      <div className="font-mono-num font-bold text-white">{w.magSize}/{w.reserveSize}</div>
                    </div>
                    <div className="bg-white/5 px-2 py-1.5">
                      <div className="text-[10px] text-slate-400 uppercase">Penetração</div>
                      <div className="font-semibold text-white">{w.wallPenetration}</div>
                    </div>
                  </div>
                </div>
              </>
            );
          })()}

          {preview.kind === 'armor' && (
            <>
              <div className="flex flex-col items-center">
                <div className="w-full h-36 flex items-center justify-center border-b border-white/10">
                  <ArmorShieldSvg tier={preview.tier} className="w-24 h-24 text-white" />
                </div>
                <h2 className="font-display text-3xl font-bold tracking-wider uppercase text-white mt-3">
                  {preview.tier === 50 ? 'Colete Pesado' : 'Colete Leve'}
                </h2>
                <p className="text-xs text-slate-300 text-center mt-1 leading-snug">
                  Absorve 66% do dano recebido antes de atingir sua vida.
                </p>
              </div>
              <div className="space-y-2 border-t border-white/10 pt-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Proteção</span>
                  <span className="font-mono-num text-white font-bold">+{preview.tier}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Preço</span>
                  <span className="font-mono-num text-white font-bold">
                    ¤ {preview.tier === 50 ? ECONOMY_RULES.heavyArmorCost : ECONOMY_RULES.lightArmorCost}
                  </span>
                </div>
              </div>
            </>
          )}

          {preview.kind === 'ability' && (() => {
            const ab = agent.abilities[preview.slot];
            return (
              <>
                <div className="flex flex-col items-center">
                  <div className="w-full h-36 flex items-center justify-center border-b border-white/10" style={{ color: palette.allyHex }}>
                    <AbilityIcon icon={ab.icon} className="w-20 h-20" />
                  </div>
                  <span className="mt-3 font-mono-num text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 border border-white/20 text-slate-300">
                    Tecla {preview.slot} · {ab.kind === 'signature' ? 'Assinatura' : 'Comprável'}
                  </span>
                  <h2 className="font-display text-2xl font-bold tracking-wider uppercase text-white mt-2 text-center">
                    {ab.name}
                  </h2>
                  <p className="text-xs text-slate-300 text-center mt-2 leading-relaxed">{ab.description}</p>
                </div>
                <div className="space-y-2 border-t border-white/10 pt-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Máximo de cargas</span>
                    <span className="font-mono-num text-white font-bold">{ab.maxCharges}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Custo</span>
                    <span className="font-mono-num text-white font-bold">
                      {ab.cost === 0 ? 'Grátis (Recarrega)' : `¤ ${ab.cost}`}
                    </span>
                  </div>
                  {ab.cooldownSec && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Recarga</span>
                      <span className="font-mono-num text-white font-bold">{ab.cooldownSec}s</span>
                    </div>
                  )}
                </div>
              </>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
