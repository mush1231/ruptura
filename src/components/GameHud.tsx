import { Pause, Shield, ShoppingBag, Volume2, VolumeX } from 'lucide-react';
import { AGENTS, type AbilitySlotKey } from '../game/agents';
import { WEAPONS } from '../game/weapons';
import type { CrosshairConfig, HudSnapshot, PaletteColors, WeaponSlot } from '../game/types';
import { AbilityIcon, AgentPortrait } from './AbilityAndAgentIcons';
import { Crosshair } from './Crosshair';
import { KillBanner } from './KillBanner';
import { Minimap } from './Minimap';
import { WeaponSilhouette } from './WeaponIcons';

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

export function GameHud({
  hud,
  crosshair,
  palette,
  onOpenBuyMenu,
  onOpenPause,
  onToggleMute,
  onSkipBuy,
  onStartNewMatch,
  onTriggerAbility,
  onSwitchSlot,
}: {
  hud: HudSnapshot;
  crosshair: CrosshairConfig;
  palette: PaletteColors;
  onOpenBuyMenu: () => void;
  onOpenPause: () => void;
  onToggleMute: () => void;
  onSkipBuy: () => void;
  onStartNewMatch: () => void;
  onTriggerAbility: (slot: AbilitySlotKey) => void;
  onSwitchSlot: (slot: WeaponSlot) => void;
}) {
  const weapon = WEAPONS[hud.weaponId];
  const agent = AGENTS[hud.agentId];
  const allies = hud.roster.filter((r) => r.team === 'ally');
  const enemies = hud.roster.filter((r) => r.team === 'enemy');
  const isBuy = hud.roundPhase === 'buy';
  const isPlanted = hud.roundPhase === 'planted';
  const timerValue = isPlanted ? hud.nucleusTimer : hud.roundTimer;
  const phaseLabel = isBuy
    ? 'COMPRA'
    : isPlanted
      ? `NÚCLEO ${hud.nucleusSite ?? ''}`
      : hud.roundPhase === 'round_end'
        ? 'FIM DA RODADA'
        : hud.roundPhase === 'match_end'
          ? 'FIM DE JOGO'
          : hud.playerSide === 'attack'
            ? 'ATAQUE'
            : 'DEFESA';

  return (
    <div className="fixed inset-0 z-20 pointer-events-none">
      {/* Mira central (fixa por padrão) + hitmarker + ping 3D */}
      <Crosshair config={crosshair} hud={hud} palette={palette} />

      {/* Emblema circular de abate / headshot acima das habilidades */}
      <KillBanner banner={hud.killBanner} palette={palette} />

      {/* === TOPO ESQUERDO: Minimapa circular === */}
      <div className="fixed left-4 top-4">
        <Minimap hud={hud} palette={palette} />
      </div>

      {/* === TOPO CENTRO: Placar 5v5, retratos, fase e relógio === */}
      <div className="fixed left-1/2 top-3 -translate-x-1/2 flex flex-col items-center gap-1.5">
        <div
          className="flex items-center gap-2 px-3 py-1 border border-white/15"
          style={{ background: 'rgba(12, 19, 25, 0.88)' }}
        >
          {/* 5 Aliados */}
          <div className="flex items-center gap-1">
            {allies.map((m) => (
              <div key={m.id} className="flex flex-col items-center">
                <AgentPortrait agentId={m.agentId} size={28} teamColor={palette.allyHex} alive={m.alive} />
                <div className="w-[28px] h-0.5 bg-black/60 mt-0.5">
                  <div className="h-full" style={{ width: `${m.alive ? (m.hp / 100) * 100 : 0}%`, background: palette.allyHex }} />
                </div>
              </div>
            ))}
          </div>

          <span className="font-display text-3xl font-bold leading-none font-mono-num px-2" style={{ color: palette.allyHex }}>
            {hud.allyRounds}
          </span>

          {/* Relógio central */}
          <div className="flex flex-col items-center min-w-[78px] px-2 border-x border-white/15">
            <span
              className="font-mono-num text-xl font-bold leading-none"
              style={{ color: isPlanted ? '#ef4444' : isBuy ? '#e7f8bc' : '#ffffff' }}
            >
              {formatClock(timerValue)}
            </span>
            <span
              className="font-display text-[10px] tracking-[0.14em] uppercase leading-tight mt-0.5"
              style={{ color: isPlanted ? '#fca5a5' : '#cbd5e1' }}
            >
              {phaseLabel}
            </span>
          </div>

          <span className="font-display text-3xl font-bold leading-none font-mono-num px-2" style={{ color: palette.enemyHex }}>
            {hud.enemyRounds}
          </span>

          {/* 5 Inimigos */}
          <div className="flex items-center gap-1">
            {enemies.map((m) => (
              <div key={m.id} className="flex flex-col items-center">
                <AgentPortrait agentId={m.agentId} size={28} teamColor={palette.enemyHex} alive={m.alive} />
                <div className="w-[28px] h-0.5 bg-black/60 mt-0.5">
                  <div className="h-full" style={{ width: `${m.alive ? 100 : 0}%`, background: palette.enemyHex }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Atalho discreto durante fase de compra */}
        {isBuy && (
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenBuyMenu();
              }}
              className="flex items-center gap-1.5 px-3 py-1 chamfer-sm border border-white/25 font-display text-xs font-bold uppercase tracking-wider text-white cursor-pointer hover:bg-white/15"
              style={{ background: 'rgba(12, 19, 25, 0.88)' }}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Loja [B]
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onSkipBuy();
              }}
              className="px-3 py-1 chamfer-sm border font-display text-xs font-bold uppercase tracking-wider cursor-pointer"
              style={{
                background: palette.allyHex,
                borderColor: palette.allyHex,
                color: '#041214',
              }}
            >
              Começar Rodada [F4]
            </button>
          </div>
        )}
      </div>

      {/* === TOPO DIREITO: Controles + Registro de abates === */}
      <div className="fixed right-4 top-4 flex flex-col items-end gap-2">
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <span
            className="font-mono-num text-[11px] font-medium text-slate-100 px-2.5 py-1.5 chamfer-sm border border-white/15"
            style={{ background: 'rgba(12, 19, 25, 0.86)' }}
          >
            R{hud.roundNumber} · {hud.kills}/{hud.deaths}
          </span>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Abrir loja"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenBuyMenu();
            }}
            className="w-8 h-8 flex items-center justify-center chamfer-sm border border-white/20 text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
            style={{ background: 'rgba(12, 19, 25, 0.84)' }}
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label={hud.muted ? 'Ativar som' : 'Silenciar som'}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            className="w-8 h-8 flex items-center justify-center chamfer-sm border border-white/20 text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
            style={{ background: 'rgba(12, 19, 25, 0.84)' }}
          >
            {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Pausar e configurar"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenPause();
            }}
            className="w-8 h-8 flex items-center justify-center chamfer-sm border border-white/20 text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
            style={{ background: 'rgba(12, 19, 25, 0.84)' }}
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>

        {/* Kill Feed */}
        <div className="flex flex-col items-end gap-1.5 mt-1">
          {hud.killFeed.map((k) => (
            <div
              key={k.id}
              className="flex items-center gap-2 px-2.5 py-1 chamfer-sm border border-white/15 text-xs"
              style={{ background: 'rgba(12, 19, 25, 0.86)' }}
            >
              <span
                className="font-semibold"
                style={{ color: k.attackerTeam === 'ally' ? palette.allyHex : palette.enemyHex }}
              >
                {k.attacker}
              </span>
              <WeaponSilhouette weaponId={k.weaponId} className="w-10 h-3.5 text-white" />
              {k.headshot && (
                <span className="font-display text-[11px] font-bold tracking-wider" style={{ color: palette.headshotHex }}>
                  HS
                </span>
              )}
              <span
                className="font-semibold"
                style={{ color: k.victimTeam === 'ally' ? palette.allyHex : palette.enemyHex }}
              >
                {k.victim}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* === BANNER DE FIM DE RODADA === */}
      {hud.roundPhase === 'round_end' && hud.roundWinner && (
        <div className="fixed inset-x-0 top-[30%] flex flex-col items-center pointer-events-none">
          <div
            className="px-10 py-4 border-y-2 text-center"
            style={{
              background: 'rgba(10, 16, 22, 0.88)',
              borderColor: hud.roundWinner === 'ally' ? palette.allyHex : palette.enemyHex,
            }}
          >
            <div
              className="font-display text-5xl font-bold tracking-[0.18em] uppercase leading-none"
              style={{ color: hud.roundWinner === 'ally' ? palette.allyHex : palette.enemyHex }}
            >
              {hud.roundWinner === 'ally' ? 'RODADA VENCIDA' : 'RODADA PERDIDA'}
            </div>
            <div className="font-display text-sm tracking-[0.16em] uppercase text-slate-200 mt-1.5">
              {hud.roundReason}
            </div>
          </div>
        </div>
      )}

      {/* === MODAL DE FIM DE PARTIDA === */}
      {hud.roundPhase === 'match_end' && hud.matchWinner && (
        <div className="fixed inset-0 flex items-center justify-center pointer-events-auto" style={{ background: 'rgba(8, 12, 18, 0.78)' }}>
          <div
            className="px-12 py-8 border-y-2 text-center flex flex-col items-center gap-4"
            style={{
              background: 'rgba(12, 19, 26, 0.94)',
              borderColor: hud.matchWinner === 'ally' ? palette.allyHex : palette.enemyHex,
            }}
          >
            <div
              className="font-display text-6xl font-bold tracking-[0.2em] uppercase leading-none"
              style={{ color: hud.matchWinner === 'ally' ? palette.allyHex : palette.enemyHex }}
            >
              {hud.matchWinner === 'ally' ? 'VITÓRIA' : 'DERROTA'}
            </div>
            <div className="font-mono-num text-3xl font-bold text-white">
              {hud.allyRounds} — {hud.enemyRounds}
            </div>
            <div className="text-xs text-slate-300 font-mono-num">
              {hud.kills} Abates · {hud.deaths} Mortes · {hud.headshots} Headshots
            </div>
            <button
              type="button"
              onClick={onStartNewMatch}
              className="mt-2 px-8 py-3 chamfer font-display text-lg font-bold tracking-[0.14em] uppercase cursor-pointer"
              style={{ background: palette.allyHex, color: '#041214' }}
            >
              Jogar Novamente
            </button>
          </div>
        </div>
      )}

      {/* Buff ativo */}
      {hud.activeBuffLabel && hud.playerAlive && (
        <div
          className="fixed left-1/2 bottom-[106px] -translate-x-1/2 px-3 py-0.5 chamfer-sm border font-display text-xs font-bold uppercase tracking-widest"
          style={{
            background: 'rgba(12, 19, 25, 0.88)',
            borderColor: agent.primaryColor,
            color: agent.primaryColor,
          }}
        >
          {hud.activeBuffLabel}
        </div>
      )}

      {/* Prompt / barra de plantar ou desativar Núcleo */}
      {hud.interactPrompt && hud.playerAlive && (
        <div className="fixed left-1/2 top-[62%] -translate-x-1/2 flex flex-col items-center gap-1.5">
          <span
            className="px-3 py-1 chamfer-sm border border-white/25 font-display text-sm font-bold tracking-wider uppercase text-white"
            style={{ background: 'rgba(12, 19, 25, 0.9)' }}
          >
            {hud.interactPrompt}
          </span>
          {hud.interactProgress > 0 && (
            <div className="w-44 h-2 bg-black/75 border border-white/20 overflow-hidden">
              <div
                className="h-full"
                style={{ width: `${Math.round(hud.interactProgress * 100)}%`, background: isPlanted ? palette.allyHex : palette.enemyHex }}
              />
            </div>
          )}
        </div>
      )}

      {/* Aviso de espectador se abatido */}
      {!hud.playerAlive && hud.roundPhase !== 'round_end' && hud.roundPhase !== 'match_end' && (
        <div
          className="fixed left-1/2 top-[16%] -translate-x-1/2 px-4 py-1.5 chamfer-sm border border-white/20 font-display text-sm tracking-widest uppercase text-slate-100"
          style={{ background: 'rgba(12, 19, 25, 0.86)' }}
        >
          Abatido · Aguardando fim da rodada
        </div>
      )}

      {/* Flash sutil de dano */}
      {hud.damageFlash > 0.02 && (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            boxShadow: `inset 0 0 90px rgba(239, 68, 68, ${(hud.damageFlash * 0.65).toFixed(2)})`,
          }}
        />
      )}

      {/* === INFERIOR ESQUERDO: Vida e Colete === */}
      <div className="fixed left-5 bottom-5 flex items-end gap-3">
        <div
          className="flex items-center gap-4 px-4 py-2.5 chamfer border border-white/15"
          style={{ background: 'rgba(12, 19, 25, 0.88)' }}
        >
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5" style={{ color: palette.allyHex }} />
            <div className="flex flex-col leading-none">
              <span className="font-display text-2xl font-bold text-white font-mono-num">
                {hud.armor}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-slate-400">
                Colete
              </span>
            </div>
          </div>

          <div className="h-7 w-px bg-white/15" />

          <div className="flex flex-col leading-none">
            <span
              className="font-display text-4xl font-bold font-mono-num leading-none"
              style={{ color: hud.hp <= 30 ? '#f87171' : '#ffffff' }}
            >
              {hud.hp}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-slate-400">
              {agent.name} · {hud.isCrouching ? 'Agachado' : hud.isWalking ? 'Silencioso' : hud.isAirborne ? 'No ar' : hud.moveSpeed > 0.6 ? 'Correndo' : 'Parado'}
            </span>
          </div>
        </div>
      </div>

      {/* === INFERIOR CENTRO: 4 Poderes reais do Agente (C, Q, E, X) === */}
      <div className="fixed left-1/2 bottom-4 -translate-x-1/2 flex items-end gap-2.5 pointer-events-auto">
        {(['C', 'Q', 'E', 'X'] as AbilitySlotKey[]).map((slot) => {
          const def = agent.abilities[slot];
          const rt = hud.abilities[slot];
          const isUlt = slot === 'X';
          const ready = isUlt ? hud.ultPoints >= hud.ultRequired : rt.charges > 0 && rt.cooldownLeft <= 0;
          const accent = ready ? agent.primaryColor : 'rgba(255,255,255,0.22)';

          return (
            <button
              key={slot}
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onTriggerAbility(slot);
              }}
              title={`${def.name}: ${def.description}`}
              aria-label={`${def.name} (${slot})`}
              className="group flex flex-col items-center gap-0.5 cursor-pointer"
            >
              {/* Indicadores de carga ou orbes da suprema */}
              <div className="flex items-center gap-0.5 h-2">
                {isUlt
                  ? Array.from({ length: hud.ultRequired }).map((_, i) => (
                      <span
                        key={i}
                        className="w-1.5 h-1.5 rotate-45"
                        style={{
                          background: i < hud.ultPoints ? agent.primaryColor : 'rgba(255,255,255,0.22)',
                        }}
                      />
                    ))
                  : Array.from({ length: def.maxCharges }).map((_, i) => (
                      <span
                        key={i}
                        className="w-2.5 h-1 rounded-xs"
                        style={{
                          background: i < rt.charges ? palette.allyHex : 'rgba(255,255,255,0.22)',
                        }}
                      />
                    ))}
              </div>

              <div
                className="relative w-12 h-12 hex-slot flex items-center justify-center transition-colors"
                style={{
                  background: ready ? 'rgba(15, 24, 32, 0.94)' : 'rgba(10, 15, 20, 0.72)',
                  color: ready ? '#ffffff' : 'rgba(203, 213, 225, 0.42)',
                  boxShadow: `inset 0 0 0 2px ${accent}`,
                }}
              >
                {rt.cooldownLeft > 0 ? (
                  <span className="font-mono-num text-sm font-bold text-amber-300">
                    {Math.ceil(rt.cooldownLeft)}
                  </span>
                ) : (
                  <AbilityIcon icon={def.icon} className="w-5 h-5" />
                )}
              </div>

              <span
                className="font-display text-[10px] tracking-wider uppercase px-1.5 py-0.5 chamfer-sm border border-white/10 leading-none"
                style={{ background: 'rgba(12, 19, 25, 0.86)', color: ready ? '#f8fafc' : '#94a3b8' }}
              >
                {slot}
              </span>
            </button>
          );
        })}
      </div>

      {/* === INFERIOR DIREITO: Créditos, Arma, Munição e Slots === */}
      <div className="fixed right-5 bottom-5 flex flex-col items-end gap-1.5">
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <span
            className="font-mono-num text-xs font-bold px-2.5 py-1 chamfer-sm border border-white/20 text-[#e7f8bc]"
            style={{ background: 'rgba(12, 19, 25, 0.88)' }}
          >
            ¤ {hud.credits.toLocaleString('pt-BR')}
          </span>
          {(
            [
              ...(hud.ownedPrimary ? [{ slot: 'primary' as WeaponSlot, key: '1', id: hud.ownedPrimary }] : []),
              { slot: 'secondary' as WeaponSlot, key: '2', id: hud.ownedSecondary },
              { slot: 'melee' as WeaponSlot, key: '3', id: 'faca' as const },
            ]
          ).map((item) => {
            const active = hud.slot === item.slot;
            return (
              <button
                key={item.slot}
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSwitchSlot(item.slot);
                }}
                className="px-2 py-1 chamfer-sm border text-[10px] font-display tracking-wider uppercase cursor-pointer"
                style={{
                  background: active ? palette.allyHex : 'rgba(12, 19, 25, 0.86)',
                  borderColor: active ? palette.allyHex : 'rgba(255,255,255,0.2)',
                  color: active ? '#061215' : '#dce6ec',
                  fontWeight: active ? 700 : 600,
                }}
              >
                {item.key} {WEAPONS[item.id].name}
              </button>
            );
          })}
        </div>

        <div
          className="flex items-center gap-4 px-4 py-2.5 chamfer border border-white/15 min-w-[214px] justify-between"
          style={{ background: 'rgba(12, 19, 25, 0.88)' }}
        >
          <div className="flex flex-col">
            <span className="font-display text-lg font-bold tracking-wide text-white leading-none">
              {weapon.name}
            </span>
            <WeaponSilhouette weaponId={weapon.id} className="w-16 h-5 text-slate-300 mt-1" />
          </div>

          <div className="text-right leading-none">
            {weapon.slot === 'melee' ? (
              <span className="font-display text-2xl font-bold text-slate-300">∞</span>
            ) : (
              <>
                <div className="flex items-baseline justify-end gap-1">
                  <span
                    className="font-display text-4xl font-bold font-mono-num leading-none"
                    style={{ color: hud.ammo <= Math.ceil(hud.magSize * 0.25) ? palette.enemyHex : '#ffffff' }}
                  >
                    {hud.ammo}
                  </span>
                  <span className="font-mono-num text-sm text-slate-400">
                    /{hud.reserve}
                  </span>
                </div>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">
                  {hud.isReloading ? 'Recarregando...' : hud.slot === 'primary' ? 'Principal' : 'Secundária'}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Barra fina de recarga próxima à mira */}
      {hud.isReloading && (
        <div className="fixed left-1/2 top-[56%] -translate-x-1/2 w-28 h-1.5 bg-black/60 overflow-hidden chamfer-sm">
          <div
            className="h-full"
            style={{
              width: `${Math.round(hud.reloadProgress * 100)}%`,
              background: palette.allyHex,
            }}
          />
        </div>
      )}
    </div>
  );
}
