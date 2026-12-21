import type { AbilitySlotKey, AgentId } from './agents';

export type GameModeState = 'title' | 'agent_select' | 'playing' | 'paused';

export type MenuTab = 'jogar' | 'agentes' | 'colecao' | 'loja' | 'passe' | 'carreira';

export type RoundPhase = 'buy' | 'live' | 'planted' | 'round_end' | 'match_end';

export type TeamSide = 'attack' | 'defend';

export type WeaponCategory =
  | 'pistolas'
  | 'submetralhadoras'
  | 'escopetas'
  | 'rifles'
  | 'precisao'
  | 'pesada'
  | 'corpo_a_corpo';

export type WeaponId =
  | 'pardal'
  | 'ferrao'
  | 'marreta'
  | 'zunido'
  | 'enxame'
  | 'coice'
  | 'trovao'
  | 'corisco'
  | 'sentenca'
  | 'agulha'
  | 'horizonte'
  | 'moenda'
  | 'faca';

export type WeaponSlot = 'primary' | 'secondary' | 'melee';

export type ColorblindMode = 'padrao' | 'deuteranopia' | 'protanopia' | 'tritanopia';

export type HitZone = 'head' | 'body' | 'legs';

export interface DamageRange {
  maxMeters: number;
  head: number;
  body: number;
  legs: number;
}

export interface RecoilStep {
  pitch: number;
  yaw: number;
}

export interface WeaponDef {
  id: WeaponId;
  name: string;
  category: WeaponCategory;
  slot: WeaponSlot;
  price: number;
  automatic: boolean;
  fireRate: number;
  pellets: number;
  magSize: number;
  reserveSize: number;
  reloadTime: number;
  equipTime: number;
  moveSpeedMult: number;
  wallPenetration: 'Nenhuma' | 'Baixa' | 'Média' | 'Alta';
  scopeFov?: number;
  meleeRange?: number;
  damageRanges: DamageRange[];
  spread: {
    stand: number;
    crouch: number;
    walk: number;
    run: number;
    air: number;
    pelletSpread?: number;
    adsBonus?: number;
  };
  recoilPattern: RecoilStep[];
  recoilRecoveryRate: number;
  summary: string;
}

export interface CrosshairConfig {
  color: string;
  size: number;
  thickness: number;
  gap: number;
  centerDot: boolean;
  outline: boolean;
  dynamic: boolean;
}

export interface PaletteColors {
  label: string;
  description: string;
  allyHex: string;
  enemyHex: string;
  allyInt: number;
  enemyInt: number;
  headshotHex: string;
  siteAHex: string;
  siteBHex: string;
  pingHex: string;
}

export interface AabbBlock {
  id: string;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  kind: 'wall' | 'cover' | 'crate' | 'floor' | 'platform' | 'siteA' | 'siteB' | 'crane' | 'rail' | 'arch';
  color?: number;
  collides: boolean;
  blocksBullets: boolean;
  label?: string;
}

export interface MapRegion {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
  minX?: number;
  maxX?: number;
  minZ?: number;
  maxZ?: number;
}

export interface TargetSpawn {
  id: string;
  name: string;
  x: number;
  z: number;
  region: string;
  patrolAxis?: 'x' | 'z';
  patrolRange?: number;
  patrolSpeed?: number;
  initialArmor: number;
}

export interface BotEntity {
  id: string;
  name: string;
  agentId: AgentId;
  team: 'ally' | 'enemy';
  x: number;
  y: number;
  z: number;
  yaw: number;
  hp: number;
  maxHp: number;
  armor: number;
  maxArmor: number;
  alive: boolean;
  credits: number;
  primaryWeapon: WeaponId;
  secondaryWeapon: WeaponId;
  equippedWeapon: WeaponId;
  hitFlashTimer: number;
  knockTilt: number;
  walkPhase: number;
  fireCooldown: number;
  strafeDir: number;
  strafeTimer: number;
  waypointX: number;
  waypointZ: number;
  revealedTimer: number;
  slowTimer: number;
  kills: number;
  deaths: number;
  region: string;
}

export interface ActiveAbilityEffect {
  id: number;
  kind: 'smoke' | 'wall' | 'pool' | 'reveal' | 'lockdown' | 'emp' | 'spark';
  x: number;
  y: number;
  z: number;
  radius: number;
  rotationY: number;
  colorHex: number;
  expiresAt: number;
  ownerTeam: 'ally' | 'enemy';
  blocksBullets: boolean;
  blocksSight: boolean;
  slows: boolean;
  damages: boolean;
}

export interface KillFeedEntry {
  id: number;
  attacker: string;
  attackerTeam: 'ally' | 'enemy';
  victim: string;
  victimTeam: 'ally' | 'enemy';
  weaponId: WeaponId;
  weaponName: string;
  headshot: boolean;
  distanceMeters: number;
  damage: number;
  timestamp: number;
}

export interface KillBannerState {
  id: number;
  victimName: string;
  headshot: boolean;
  streak: number;
  weaponName: string;
  alpha: number;
  scale: number;
}

export interface PingMarker {
  id: number;
  x: number;
  y: number;
  z: number;
  label: string;
  expiresAt: number;
}

export interface HudRosterEntry {
  id: string;
  name: string;
  agentId: AgentId;
  team: 'ally' | 'enemy';
  alive: boolean;
  hp: number;
  armor: number;
  credits: number;
  primaryWeapon: WeaponId;
  secondaryWeapon: WeaponId;
  kills: number;
  deaths: number;
  isPlayer?: boolean;
}

export interface AbilityRuntimeState {
  charges: number;
  cooldownLeft: number;
}

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  armor: number;
  maxArmor: number;
  playerAlive: boolean;
  agentId: AgentId;
  weaponId: WeaponId;
  slot: WeaponSlot;
  ammo: number;
  magSize: number;
  reserve: number;
  isReloading: boolean;
  reloadProgress: number;
  isInspecting: boolean;
  isScoped: boolean;
  isCrouching: boolean;
  isWalking: boolean;
  isAirborne: boolean;
  spreadDeg: number;
  moveSpeed: number;
  regionName: string;
  sessionSeconds: number;
  // Economia e rodadas (Etapa 2)
  roundNumber: number;
  roundPhase: RoundPhase;
  roundTimer: number;
  playerSide: TeamSide;
  allyRounds: number;
  enemyRounds: number;
  credits: number;
  minNextRoundCredits: number;
  lossStreak: number;
  roundWinner: 'ally' | 'enemy' | null;
  roundReason: string;
  matchWinner: 'ally' | 'enemy' | null;
  nucleusPlanted: boolean;
  nucleusSite: 'A' | 'B' | null;
  nucleusX: number;
  nucleusZ: number;
  nucleusTimer: number;
  interactPrompt: string | null;
  interactProgress: number;
  // Poderes do agente selecionado
  abilities: Record<AbilitySlotKey, AbilityRuntimeState>;
  ultPoints: number;
  ultRequired: number;
  activeBuffLabel: string | null;
  // Estatísticas
  kills: number;
  deaths: number;
  headshots: number;
  shotsFired: number;
  shotsHit: number;
  roundKillStreak: number;
  targetsAlive: number;
  targetsTotal: number;
  muted: boolean;
  pointerLocked: boolean;
  damageFlash: number;
  hitMarker: { kind: 'normal' | 'head' | 'kill'; alpha: number } | null;
  killBanner: KillBannerState | null;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  craneX: number;
  craneZ: number;
  minimapUnits: Array<{ id: string; x: number; z: number; alive: boolean; team: 'ally' | 'enemy'; revealed: boolean }>;
  roster: HudRosterEntry[];
  activePing: { x: number; z: number; label: string; screenX: number; screenY: number; visible: boolean; distance: number } | null;
  killFeed: KillFeedEntry[];
  ownedPrimary: WeaponId | null;
  ownedSecondary: WeaponId;
  buyMenuQuickCall: string | null;
}

export interface GameSettings {
  colorblindMode: ColorblindMode;
  sensitivity: number;
  volume: number;
  muted: boolean;
  crosshair: CrosshairConfig;
}
