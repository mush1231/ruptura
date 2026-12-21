import { useEffect, useRef, useState } from 'react';
import { AgentSelect } from './components/AgentSelect';
import { AgentSelect } from './components/AgentSelect';
import { BuyShop } from './components/BuyShop';
import { GameHud } from './components/GameHud';
import { MainMenu } from './components/MainMenu';
import { SettingsModal } from './components/SettingsModal';
import { AGENTS, type AbilitySlotKey, type AgentId } from './game/agents';
import { ECONOMY_RULES } from './game/economy';
import { FraturaEngine } from './game/engine';
import { getPalette } from './game/palette';
import type { GameModeState, GameSettings, HudSnapshot, WeaponId, WeaponSlot } from './game/types';

const SETTINGS_KEY = 'fratura_settings_v1';
const AGENT_KEY = 'fratura_agent_v1';

const DEFAULT_SETTINGS: GameSettings = {
  colorblindMode: 'padrao',
  sensitivity: 1.0,
  volume: 0.55,
  muted: false,
  crosshair: {
    color: '#14b8a6',
    size: 6,
    thickness: 2,
    gap: 4,
    centerDot: true,
    outline: true,
    dynamic: false, // Mira fixa ao andar por padrão
  },
};

function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      crosshair: {
        ...DEFAULT_SETTINGS.crosshair,
        ...(parsed.crosshair ?? {}),
        dynamic: parsed.crosshair?.dynamic ?? false,
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadAgent(): AgentId {
  try {
    const raw = localStorage.getItem(AGENT_KEY) as AgentId | null;
    if (raw && raw in AGENTS) return raw;
  } catch {
    // Ignora
  }
  return 'brasa';
}

function createInitialHud(agentId: AgentId): HudSnapshot {
  const agent = AGENTS[agentId];
  return {
    hp: 100,
    maxHp: 100,
    armor: 0,
    maxArmor: 50,
    playerAlive: true,
    agentId,
    weaponId: 'pardal',
    slot: 'secondary',
    ammo: 12,
    magSize: 12,
    reserve: 36,
    isReloading: false,
    reloadProgress: 0,
    isInspecting: false,
    isScoped: false,
    isCrouching: false,
    isWalking: false,
    isAirborne: false,
    spreadDeg: 0,
    moveSpeed: 0,
    regionName: 'Spawn Atacantes',
    sessionSeconds: 0,
    roundNumber: 1,
    roundPhase: 'buy',
    roundTimer: ECONOMY_RULES.buyPhaseSeconds,
    playerSide: 'attack',
    allyRounds: 0,
    enemyRounds: 0,
    credits: ECONOMY_RULES.startingCredits,
    minNextRoundCredits: ECONOMY_RULES.startingCredits + ECONOMY_RULES.lossStreakBonuses[0],
    lossStreak: 0,
    roundWinner: null,
    roundReason: '',
    matchWinner: null,
    nucleusPlanted: false,
    nucleusSite: null,
    nucleusX: 0,
    nucleusZ: 0,
    nucleusTimer: ECONOMY_RULES.nucleusFuseSeconds,
    interactPrompt: null,
    interactProgress: 0,
    abilities: {
      C: { charges: 0, cooldownLeft: 0 },
      Q: { charges: 0, cooldownLeft: 0 },
      E: { charges: agent.abilities.E.maxCharges, cooldownLeft: 0 },
      X: { charges: 0, cooldownLeft: 0 },
    },
    ultPoints: 0,
    ultRequired: agent.abilities.X.ultPoints ?? 6,
    activeBuffLabel: null,
    kills: 0,
    deaths: 0,
    headshots: 0,
    shotsFired: 0,
    shotsHit: 0,
    roundKillStreak: 0,
    targetsAlive: 5,
    targetsTotal: 5,
    muted: false,
    pointerLocked: false,
    damageFlash: 0,
    hitMarker: null,
    killBanner: null,
    playerX: 0,
    playerZ: 27,
    playerYaw: 0,
    craneX: 0,
    craneZ: -2,
    minimapUnits: [],
    roster: [],
    activePing: null,
    killFeed: [],
    ownedPrimary: null,
    ownedSecondary: 'pardal',
    buyMenuQuickCall: null,
  };
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<FraturaEngine | null>(null);

  const [mode, setMode] = useState<GameModeState>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' ? 'playing' : 'title';
  });
  const [selectedAgent, setSelectedAgent] = useState<AgentId>(() => loadAgent());
  const [buyMenuOpen, setBuyMenuOpen] = useState(false);
  const [titleSettingsOpen, setTitleSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [hud, setHud] = useState<HudSnapshot>(() => createInitialHud(loadAgent()));

  const modeRef = useRef(mode);
  const buyOpenRef = useRef(buyMenuOpen);
  modeRef.current = mode;
  buyOpenRef.current = buyMenuOpen;

  const palette = getPalette(settings.colorblindMode);

  // Salvar configurações localmente
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignora erro de quota
    }
    engineRef.current?.setSettings(settings);
  }, [settings]);

  // Salvar agente escolhido localmente
  useEffect(() => {
    try {
      localStorage.setItem(AGENT_KEY, selectedAgent);
    } catch {
      // Ignora erro
    }
  }, [selectedAgent]);

  // Montar engine Three.js exatamente uma vez
  useEffect(() => {
    if (!mountRef.current) return;
    const engine = new FraturaEngine(mountRef.current, settings, selectedAgent, {
      onHudUpdate: (snap) => setHud(snap),
      onPauseRequest: () => {
        if (buyOpenRef.current) {
          setBuyMenuOpen(false);
          setMode('playing');
          engineRef.current?.setMode('playing', true);
          return;
        }
        if (modeRef.current === 'playing') {
          setMode('paused');
          engineRef.current?.setMode('paused');
        } else if (modeRef.current === 'paused') {
          setMode('playing');
          engineRef.current?.setMode('playing', true);
        }
      },
      onBuyMenuToggle: () => {
        if (modeRef.current === 'title' || modeRef.current === 'agent_select') return;
        if (buyOpenRef.current) {
          setBuyMenuOpen(false);
          setMode('playing');
          engineRef.current?.setMode('playing', true);
        } else {
          setBuyMenuOpen(true);
          setMode('paused');
          engineRef.current?.setMode('paused');
        }
      },
    });
    engineRef.current = engine;

    const initialAuto = new URLSearchParams(window.location.search).get('autostart') === '1';
    engine.setMode(initialAuto ? 'playing' : 'title', false);

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectAgent = (agentId: AgentId) => {
    setSelectedAgent(agentId);
    engineRef.current?.selectAgent(agentId);
  };

  const handleStart = () => {
    setTitleSettingsOpen(false);
    setBuyMenuOpen(false);
    setMode('agent_select');
    engineRef.current?.setMode('agent_select', false);
  };

  const handleLockInAgent = () => {
    setTitleSettingsOpen(false);
    setBuyMenuOpen(false);
    setMode('playing');
    engineRef.current?.startNewMatch();
  };

  const handleResume = () => {
    setBuyMenuOpen(false);
    setTitleSettingsOpen(false);
    setMode('playing');
    engineRef.current?.setMode('playing', true);
  };

  const handleOpenBuyMenu = () => {
    setBuyMenuOpen(true);
    setMode('paused');
    engineRef.current?.setMode('paused');
  };

  const handleCloseBuyMenu = () => {
    setBuyMenuOpen(false);
    setMode('playing');
    engineRef.current?.setMode('playing', true);
  };

  const handleBuyWeapon = (id: WeaponId) => {
    engineRef.current?.buyWeapon(id);
  };

  const handleBuyArmor = (tier: 25 | 50) => {
    engineRef.current?.buyArmor(tier);
  };

  const handleBuyAbility = (slot: 'C' | 'Q') => {
    engineRef.current?.buyAbility(slot);
  };

  const handleTriggerAbility = (slot: AbilitySlotKey) => {
    engineRef.current?.triggerAbility(slot);
  };

  const handleSwitchSlot = (slot: WeaponSlot) => {
    engineRef.current?.switchSlot(slot);
  };

  const handleQuickCall = (msg: string) => {
    engineRef.current?.setQuickCall(msg);
  };

  const handleSkipBuy = () => {
    engineRef.current?.skipBuyPhase();
  };

  const handleStartNewMatch = () => {
    setBuyMenuOpen(false);
    setTitleSettingsOpen(false);
    setMode('playing');
    engineRef.current?.startNewMatch();
  };

  const handleBackToTitle = () => {
    setBuyMenuOpen(false);
    setTitleSettingsOpen(false);
    setMode('title');
    engineRef.current?.setMode('title');
  };

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#0e1419]">
      {/* Viewport 3D isolado do ciclo de renderização do HUD */}
      <div
        ref={mountRef}
        data-testid="game-viewport"
        className="fixed inset-0 w-full h-full"
      />

      {/* Menu principal com vitrine 3D do agente selecionado */}
      {mode === 'title' && !titleSettingsOpen && (
        <MainMenu
          selectedAgentId={selectedAgent}
          palette={palette}
          hud={hud}
          onSelectAgent={handleSelectAgent}
          onStart={handleStart}
          onOpenSettings={() => setTitleSettingsOpen(true)}
        />
      )}

      {/* Tela de seleção de agente pré-partida com vitrine 3D centralizada */}
      {mode === 'agent_select' && (
        <AgentSelect
          selectedAgentId={selectedAgent}
          palette={palette}
          onSelectAgent={handleSelectAgent}
          onLockIn={handleLockInAgent}
          onBack={handleBackToTitle}
        />
      )}

      {/* Tela de seleção de agente pré-partida com vitrine 3D centralizada */}
      {mode === 'agent_select' && (
        <AgentSelect
          selectedAgentId={selectedAgent}
          palette={palette}
          onSelectAgent={handleSelectAgent}
          onLockIn={handleLockInAgent}
          onBack={handleBackToTitle}
        />
      )}

      {/* HUD ativo durante gameplay 5v5 */}
      {mode === 'playing' && (
        <GameHud
          hud={hud}
          crosshair={settings.crosshair}
          palette={palette}
          onOpenBuyMenu={handleOpenBuyMenu}
          onOpenPause={() => {
            setMode('paused');
            engineRef.current?.setMode('paused');
          }}
          onToggleMute={() => setSettings((s) => ({ ...s, muted: !s.muted }))}
          onSkipBuy={handleSkipBuy}
          onStartNewMatch={handleStartNewMatch}
          onTriggerAbility={handleTriggerAbility}
          onSwitchSlot={handleSwitchSlot}
        />
      )}

      {/* Loja tática da rodada (tecla B) */}
      {buyMenuOpen && (
        <BuyShop
          hud={hud}
          palette={palette}
          onBuyWeapon={handleBuyWeapon}
          onBuyArmor={handleBuyArmor}
          onBuyAbility={handleBuyAbility}
          onQuickCall={handleQuickCall}
          onSkipBuy={handleSkipBuy}
          onClose={handleCloseBuyMenu}
        />
      )}

      {/* Pausa e configurações (tecla Esc ou P) */}
      {((mode === 'paused' && !buyMenuOpen) || titleSettingsOpen) && (
        <SettingsModal
          settings={settings}
          palette={palette}
          showResume={mode === 'paused' && !titleSettingsOpen}
          onChange={setSettings}
          onResume={handleResume}
          onResetTargets={handleStartNewMatch}
          onBackToTitle={handleBackToTitle}
        />
      )}
    </main>
  );
}
