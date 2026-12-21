import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AGENTS, AGENT_LIST, type AbilitySlotKey, type AgentId } from './agents';
import { ProceduralAudio } from './audio';
import {
  ECONOMY_RULES,
  clampCredits,
  evaluateMatchWinner,
  getLossBonus,
  getMinimumNextRoundCredits,
  shouldSwapSides,
} from './economy';
import {
  ATTACK_SPAWNS,
  BUY_BARRIERS,
  DEFEND_SPAWNS,
  MAP_BLOCKS,
  PLAYER_SPAWN,
  SITE_A_CENTER,
  SITE_B_CENTER,
  getCraneBlock,
} from './mapPortoVelho';
import {
  buildAgentCharacter,
  buildMovingCrane,
  buildNucleusProp,
  buildWeaponViewmodel,
  type CharacterRig,
} from './models';
import { getPalette } from './palette';
import {
  applyDamageWithArmor,
  calculateSpreadDeg,
  calculateWeaponDamage,
  getRecoilAtShot,
  getRegionName,
  rayIntersectAabb,
  resolvePlayerCollisions,
} from './rules';
import { createPortoVelhoTextures, type ProceduralTextureSet } from './textures';
import type {
  AabbBlock,
  AbilityRuntimeState,
  ActiveAbilityEffect,
  BotEntity,
  GameModeState,
  GameSettings,
  HitZone,
  HudRosterEntry,
  HudSnapshot,
  KillBannerState,
  KillFeedEntry,
  PingMarker,
  RoundPhase,
  TeamSide,
  WeaponId,
  WeaponSlot,
} from './types';
import { WEAPONS } from './weapons';

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');

const EYE_STAND = 1.62;
const EYE_CROUCH = 1.08;
const PLAYER_RADIUS = 0.44;
const BASE_FOV = 74;
const GRAVITY = 22.5;
const JUMP_VEL = 7.4;

const SITE_A = SITE_A_CENTER;
const SITE_B = SITE_B_CENTER;

// Rotas por corredores para impedir bots presos em paredes na versão fechada de Porto Velho
const ATTACK_ROUTES: Array<Array<{ x: number; z: number }>> = [
  [{ x: -20.5, z: 18 }, { x: -20.5, z: 6 }, { x: -21, z: -8 }], // B via Saguão B -> Corredor B
  [{ x: -20.5, z: 18 }, { x: -12, z: 10 }, { x: -4.5, z: 7 }, { x: -2, z: -8 }, { x: -10, z: -9 }, { x: -21, z: -9 }], // B via Ligação/Mercado
  [{ x: 1.5, z: 17 }, { x: 4.5, z: 7 }, { x: 9.5, z: 0 }, { x: 11, z: -6 }, { x: 22, z: -8 }], // A via Passarela/Bosque A
  [{ x: 16.5, z: 16 }, { x: 21.5, z: 6 }, { x: 23, z: -8 }], // A via Saguão A -> Corredor A
];

const DEFEND_ROUTES: Array<Array<{ x: number; z: number }>> = [
  [{ x: -16, z: -20 }, { x: -21, z: -9 }], // Ponto B
  [{ x: -15, z: -20 }, { x: -11, z: -9 }, { x: -20, z: -5 }], // B/Mercado
  [{ x: 0, z: -21 }, { x: 5, z: -15 }, { x: -2, z: -8 }, { x: -2, z: 1 }], // Praça/Meio
  [{ x: 11, z: -16 }, { x: 11, z: -6 }, { x: 21, z: -7 }], // Bosque A -> Ponto A
  [{ x: 21, z: -20 }, { x: 23, z: -8 }], // Viga A -> Ponto A
];

const BUY_BARRIER_BLOCKS: AabbBlock[] = BUY_BARRIERS.map((bar, i) => ({
  id: `buy-bar-${i}`,
  x: bar.x,
  y: 2.5,
  z: bar.z,
  w: bar.w,
  d: bar.d,
  h: 5.0,
  kind: 'wall',
  collides: true,
  blocksBullets: true,
}));

const ALLY_NAMES = ['Rafa', 'Bia', 'Caju', 'Téo'];
const ENEMY_NAMES = ['Norte', 'Sombra', 'Viga', 'Kiko', 'Duna'];

interface TracerItem {
  line: THREE.Line;
  pos: Float32Array;
  life: number;
  maxLife: number;
}

interface SparkItem {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  size: number;
}

interface AbilityVisual {
  id: number;
  mesh: THREE.Object3D;
}

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class FraturaEngine {
  private mountEl: HTMLElement;
  private onHudUpdate: (snap: HudSnapshot) => void;
  private onPauseRequest: () => void;
  private onBuyMenuToggle: () => void;

  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: ProceduralTextureSet;
  private audio = new ProceduralAudio();

  private mode: GameModeState = 'title';
  private settings: GameSettings;
  private selectedAgentId: AgentId = 'brasa';
  private worldTime = 0;
  private sessionSeconds = 0;
  private lastPerfNow = 0;
  private rafId = 0;
  private disposed = false;
  private hudEmitAccum = 0;
  private hitstopTimer = 0;

  // === ESTADO DA PARTIDA 5V5 (ETAPA 2) ===
  private roundNumber = 1;
  private roundPhase: RoundPhase = 'buy';
  private roundTimer = ECONOMY_RULES.buyPhaseSeconds;
  private playerSide: TeamSide = 'attack';
  private allyRounds = 0;
  private enemyRounds = 0;
  private lossStreak = 0;
  private enemyLossStreak = 0;
  private roundWinner: 'ally' | 'enemy' | null = null;
  private roundReason = '';
  private matchWinner: 'ally' | 'enemy' | null = null;
  private nucleusPlanted = false;
  private nucleusSite: 'A' | 'B' | null = null;
  private nucleusX = 0;
  private nucleusZ = 0;
  private nucleusTimer = ECONOMY_RULES.nucleusFuseSeconds;
  private interactProgress = 0;
  private interactPrompt: string | null = null;
  private buyMenuQuickCall: string | null = null;

  // Estado do jogador
  private playerX = 0;
  private playerY = 0;
  private playerZ = 27;
  private playerVy = 0;
  private playerYaw = 0;
  private playerPitch = 0;
  private eyeHeight = EYE_STAND;
  private grounded = true;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private walkDistance = 0;
  private nextStepDist = 1.9;
  private hp = 100;
  private armor = 0;
  private maxArmor = 50;
  private playerAlive = true;
  private credits = ECONOMY_RULES.startingCredits;
  private moveSpeed = 0;
  private recoilPitch = 0;
  private recoilYaw = 0;
  private targetRecoilPitch = 0;
  private targetRecoilYaw = 0;
  private burstShotIndex = 0;
  private lastShotTime = -99;
  private recoilBloomDeg = 0;
  private shakeTrauma = 0;
  private damageFlash = 0;

  // Habilidades e Suprema
  private abilities: Record<AbilitySlotKey, AbilityRuntimeState> = {
    C: { charges: 0, cooldownLeft: 0 },
    Q: { charges: 0, cooldownLeft: 0 },
    E: { charges: 1, cooldownLeft: 0 },
    X: { charges: 0, cooldownLeft: 0 },
  };
  private ultPoints = 0;
  private ghostBuffTimer = 0;
  private solarArmorTimer = 0;
  private activeEffects: ActiveAbilityEffect[] = [];
  private abilityVisuals: AbilityVisual[] = [];
  private nextEffectId = 1;

  // Armamento e munição
  private ownedPrimary: WeaponId | null = null;
  private ownedSecondary: WeaponId = 'pardal';
  private currentWeaponId: WeaponId = 'pardal';
  private ammoMap: Record<WeaponId, { mag: number; reserve: number }> = {} as Record<WeaponId, { mag: number; reserve: number }>;
  private fireCooldown = 0;
  private equipTimer = 0;
  private reloadTimer = 0;
  private reloadTotal = 0;
  private inspectTimer = 0;
  private isScoped = false;
  private weaponKickZ = 0;
  private weaponKickPitch = 0;

  // Estatísticas
  private kills = 0;
  private deaths = 0;
  private headshots = 0;
  private shotsFired = 0;
  private shotsHit = 0;
  private roundKillStreak = 0;
  private hitMarker: { kind: 'normal' | 'head' | 'kill'; timer: number; maxTimer: number } | null = null;
  private killBanner: (KillBannerState & { timer: number; maxTimer: number }) | null = null;
  private nextBannerId = 1;
  private killFeed: KillFeedEntry[] = [];
  private nextKillId = 1;
  private ping: PingMarker | null = null;
  private nextPingId = 1;

  // Input
  private keys = new Set<string>();
  private mouseHeld = false;
  private triggerJustPressed = false;
  private pointerLocked = false;
  private isDraggingLook = false;
  private lastDragX = 0;
  private lastDragY = 0;

  // Cena 3D
  private craneGroup!: THREE.Group;
  private currentCraneBlock: AabbBlock = getCraneBlock(0);
  private viewmodelHolder = new THREE.Group();
  private viewmodelGroup: THREE.Group | null = null;
  private muzzleLight!: THREE.PointLight;
  private muzzleFlashMesh!: THREE.Mesh;
  private muzzleFlashTimer = 0;
  private muzzleLocalPos = new THREE.Vector3(0, 0.03, -0.8);
  private pingBeacon!: THREE.Group;
  private pingRing!: THREE.Mesh;
  private nucleusProp!: { group: THREE.Group; core: THREE.Mesh; ring: THREE.Mesh };
  private buyBarrierAtk!: THREE.Group;
  private buyBarrierDef!: THREE.Group;
  private showcaseGroup = new THREE.Group();
  private showcaseRig: CharacterRig | null = null;
  private botRoutes = new Map<string, Array<{ x: number; z: number }>>();
  private botRouteIdx = new Map<string, number>();

  // Bots 5v5
  private bots: BotEntity[] = [];
  private botRigs = new Map<string, CharacterRig>();

  // Pools
  private tracers: TracerItem[] = [];
  private tracerCursor = 0;
  private sparkMesh!: THREE.InstancedMesh;
  private sparks: SparkItem[] = [];
  private sparkCursor = 0;

  private resizeObserver: ResizeObserver;
  private viewWidth = 1280;
  private viewHeight = 720;

  constructor(
    mountEl: HTMLElement,
    initialSettings: GameSettings,
    initialAgent: AgentId,
    callbacks: {
      onHudUpdate: (snap: HudSnapshot) => void;
      onPauseRequest: () => void;
      onBuyMenuToggle: () => void;
    },
  ) {
    this.mountEl = mountEl;
    this.settings = initialSettings;
    this.selectedAgentId = initialAgent;
    this.onHudUpdate = callbacks.onHudUpdate;
    this.onPauseRequest = callbacks.onPauseRequest;
    this.onBuyMenuToggle = callbacks.onBuyMenuToggle;

    this.audio.setVolume(initialSettings.volume);
    this.audio.setMuted(initialSettings.muted);
    this.refillAllAmmo();

    this.isSoftwareGl = detectSoftwareGl();
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const rect = mountEl.getBoundingClientRect();
    this.viewWidth = Math.max(320, Math.round(rect.width || window.innerWidth));
    this.viewHeight = Math.max(200, Math.round(rect.height || window.innerHeight));
    this.renderer.setSize(this.viewWidth, this.viewHeight);
    mountEl.innerHTML = '';
    mountEl.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xbcd3e2);
    this.scene.fog = new THREE.Fog(0xbcd3e2, 46, 175);

    this.camera = new THREE.PerspectiveCamera(BASE_FOV, this.viewWidth / this.viewHeight, 0.05, 260);
    this.camera.rotation.order = 'YXZ';
    this.camera.add(this.viewmodelHolder);
    this.scene.add(this.camera);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.textures = createPortoVelhoTextures(this.renderer.capabilities.getMaxAnisotropy());

    this.setupLighting();
    this.buildEnvironment();
    this.buildNucleusAndBarriers();
    this.buildShowcaseStage();
    this.initRoster();
    this.setupPools();
    this.setupPingBeacon();
    this.setupMuzzleFlash();
    this.resetRound(true);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(mountEl);

    this.updateTitleCamera(0);
    this.emitHud();
    this.lastPerfNow = performance.now();
    this.startLoop();
  }

  private refillAllAmmo(): void {
    for (const id of Object.keys(WEAPONS) as WeaponId[]) {
      this.ammoMap[id] = { mag: WEAPONS[id].magSize, reserve: WEAPONS[id].reserveSize };
    }
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0xd9eeff, 0x7c8488, 0.94);
    hemi.position.set(0, 60, 0);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff1d6, 1.55);
    sun.position.set(34, 48, 28);
    sun.castShadow = !this.isSoftwareGl;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 140;
    sun.shadow.camera.left = -42;
    sun.shadow.camera.right = 42;
    sun.shadow.camera.top = 42;
    sun.shadow.camera.bottom = -42;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0x88c9e0, 0.45);
    rim.position.set(-28, 22, -32);
    this.scene.add(rim);
  }

  private buildEnvironment(): void {
    const palette = getPalette(this.settings.colorblindMode);

    const waterMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(360, 360),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: this.textures.water,
        roughness: 0.35,
        metalness: 0.12,
      }),
    );
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.y = -1.6;
    this.scene.add(waterMesh);

    const pierSlab = new THREE.Mesh(
      new THREE.BoxGeometry(78, 1.8, 78),
      new THREE.MeshStandardMaterial({ color: 0x67727c, roughness: 0.85, metalness: 0.05 }),
    );
    pierSlab.position.set(0, -0.9, 0);
    pierSlab.receiveShadow = true;
    this.scene.add(pierSlab);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(68, 68),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: this.textures.ground,
        roughness: 0.88,
        metalness: 0.04,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.005;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const midGuide = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 54),
      new THREE.MeshBasicMaterial({
        color: 0x5c7180,
        transparent: true,
        opacity: 0.25,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
    );
    midGuide.rotation.x = -Math.PI / 2;
    midGuide.position.set(0, 0.015, 0);
    this.scene.add(midGuide);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.textures.wall, roughness: 0.84, metalness: 0.06 });
    const coverMat = new THREE.MeshStandardMaterial({ color: 0x8d99a4, roughness: 0.78, metalness: 0.1 });
    const crateMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.textures.crate, roughness: 0.65, metalness: 0.18 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x3b4852, roughness: 0.4, metalness: 0.7 });
    const archMat = new THREE.MeshStandardMaterial({ color: 0x566470, roughness: 0.6, metalness: 0.22 });
    const siteAMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.textures.siteA, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -1 });
    const siteBMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.textures.siteB, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -1 });

    for (const b of MAP_BLOCKS) {
      let mat: THREE.Material = wallMat;
      if (b.kind === 'cover') mat = coverMat;
      else if (b.kind === 'crate') mat = crateMat;
      else if (b.kind === 'rail') mat = railMat;
      else if (b.kind === 'arch') mat = archMat;
      else if (b.kind === 'siteA') mat = siteAMat;
      else if (b.kind === 'siteB') mat = siteBMat;

      const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), mat);
      mesh.position.set(b.x, b.y, b.z);
      mesh.castShadow = b.kind !== 'siteA' && b.kind !== 'siteB' && b.kind !== 'rail';
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      if (b.kind === 'wall' && b.h >= 4.0) {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.14, 0.22, b.d + 0.14), archMat);
        cap.position.set(b.x, b.y + b.h * 0.5 + 0.08, b.z);
        this.scene.add(cap);
      }
    }

    this.craneGroup = buildMovingCrane(this.textures.hazard, palette.allyInt);
    this.craneGroup.position.set(this.currentCraneBlock.x, 0, this.currentCraneBlock.z);
    this.scene.add(this.craneGroup);

    const skylineMat = new THREE.MeshStandardMaterial({ color: 0x7b93a4, roughness: 0.9, metalness: 0.05 });
    const skylineAccentMat = new THREE.MeshStandardMaterial({ color: 0x5c7587, roughness: 0.78, metalness: 0.15 });
    const towerCount = 26;
    const towerInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), skylineMat, towerCount);
    for (let i = 0; i < towerCount; i++) {
      const angle = (i / towerCount) * Math.PI * 2;
      const dist = 84 + ((i * 19) % 44);
      const tw = 9 + ((i * 7) % 11);
      const td = 9 + ((i * 11) % 10);
      const th = 14 + ((i * 17) % 34);
      _mat4.compose(_v1.set(Math.cos(angle) * dist, th * 0.5 - 2, Math.sin(angle) * dist), _quat.identity(), _scale.set(tw, th, td));
      towerInst.setMatrixAt(i, _mat4);
    }
    towerInst.computeBoundingSphere();
    this.scene.add(towerInst);

    const distantCranes = [[-52, -48, 0.3], [54, -44, -0.4], [-56, 40, 0.8]];
    for (const [cx, cz, rot] of distantCranes) {
      const g = new THREE.Group();
      const mast = new THREE.Mesh(new THREE.BoxGeometry(2.2, 28, 2.2), skylineAccentMat);
      mast.position.y = 12;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 24), skylineAccentMat);
      arm.position.set(0, 26, 4);
      g.add(mast, arm);
      g.position.set(cx, 0, cz);
      g.rotation.y = rot;
      this.scene.add(g);
    }
  }

  private buildNucleusAndBarriers(): void {
    this.nucleusProp = buildNucleusProp();
    this.nucleusProp.group.visible = false;
    this.scene.add(this.nucleusProp.group);

    const atkMat = new THREE.MeshBasicMaterial({
      color: 0x14b8a6,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const defMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.buyBarrierAtk = new THREE.Group();
    this.buyBarrierDef = new THREE.Group();
    for (const bar of BUY_BARRIERS) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(Math.max(0.18, bar.w), 5.2, Math.max(0.18, bar.d)),
        bar.side === 'attack' ? atkMat : defMat,
      );
      m.position.set(bar.x, 2.6, bar.z);
      if (bar.side === 'attack') this.buyBarrierAtk.add(m);
      else this.buyBarrierDef.add(m);
    }
    this.scene.add(this.buyBarrierAtk, this.buyBarrierDef);
  }

  private buildShowcaseStage(): void {
    // Palco centralizado dentro do amplo Spawn Atacantes (sem paredes na frente)
    this.showcaseGroup.position.set(-2, 0, 26);
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.65, 0.25, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e2c36, roughness: 0.4, metalness: 0.65 }),
    );
    pedestal.position.y = 0.125;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.48, 1.6, 32),
      new THREE.MeshBasicMaterial({ color: 0x14b8a6, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.26;
    this.showcaseGroup.add(pedestal, ring);
    this.scene.add(this.showcaseGroup);
    this.rebuildShowcaseAgent();
  }

  private rebuildShowcaseAgent(): void {
    if (this.showcaseRig) {
      this.showcaseGroup.remove(this.showcaseRig.group);
    }
    const palette = getPalette(this.settings.colorblindMode);
    this.showcaseRig = buildAgentCharacter(this.selectedAgentId, 'ally', palette.allyInt, false);
    this.showcaseRig.group.position.set(0, 0.25, 0);
    this.showcaseRig.group.scale.set(1.22, 1.22, 1.22);
    this.showcaseGroup.add(this.showcaseRig.group);
  }

  private initRoster(): void {
    // Remover visuais antigos
    this.botRigs.forEach((rig) => this.scene.remove(rig.group));
    this.botRigs.clear();

    const palette = getPalette(this.settings.colorblindMode);
    const otherAgents = AGENT_LIST.map((a) => a.id).filter((id) => id !== this.selectedAgentId);

    const allyBots: BotEntity[] = ALLY_NAMES.map((name, i) => ({
      id: `ally-${i}`,
      name,
      agentId: otherAgents[i % otherAgents.length],
      team: 'ally',
      x: -6 + i * 4,
      y: 0,
      z: 25,
      yaw: 0,
      hp: 100,
      maxHp: 100,
      armor: 0,
      maxArmor: 50,
      alive: true,
      credits: ECONOMY_RULES.startingCredits,
      primaryWeapon: 'pardal',
      secondaryWeapon: 'pardal',
      equippedWeapon: 'pardal',
      hitFlashTimer: 0,
      knockTilt: 0,
      walkPhase: 0,
      fireCooldown: 0.4 + Math.random() * 0.5,
      strafeDir: Math.random() > 0.5 ? 1 : -1,
      strafeTimer: 1.5,
      waypointX: 0,
      waypointZ: 0,
      revealedTimer: 0,
      slowTimer: 0,
      kills: 0,
      deaths: 0,
      region: 'Spawn',
    }));

    const enemyBots: BotEntity[] = ENEMY_NAMES.map((name, i) => ({
      id: `enemy-${i}`,
      name,
      agentId: AGENT_LIST[(i + 1) % AGENT_LIST.length].id,
      team: 'enemy',
      x: -10 + i * 5,
      y: 0,
      z: -25,
      yaw: Math.PI,
      hp: 100,
      maxHp: 100,
      armor: 0,
      maxArmor: 50,
      alive: true,
      credits: ECONOMY_RULES.startingCredits,
      primaryWeapon: 'pardal',
      secondaryWeapon: 'pardal',
      equippedWeapon: 'pardal',
      hitFlashTimer: 0,
      knockTilt: 0,
      walkPhase: 0,
      fireCooldown: 0.5 + Math.random() * 0.6,
      strafeDir: Math.random() > 0.5 ? 1 : -1,
      strafeTimer: 1.5,
      waypointX: 0,
      waypointZ: 0,
      revealedTimer: 0,
      slowTimer: 0,
      kills: 0,
      deaths: 0,
      region: 'Spawn',
    }));

    this.bots = [...allyBots, ...enemyBots];

    for (const bot of this.bots) {
      const color = bot.team === 'ally' ? palette.allyInt : palette.enemyInt;
      const rig = buildAgentCharacter(bot.agentId, bot.team, color, true);
      rig.group.position.set(bot.x, 0, bot.z);
      this.scene.add(rig.group);
      this.botRigs.set(bot.id, rig);
    }
  }

  private setupPools(): void {
    for (let i = 0; i < 24; i++) {
      const pos = new Float32Array(6);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xffe8a3, transparent: true, opacity: 0 }));
      line.frustumCulled = false;
      this.scene.add(line);
      this.tracers.push({ line, pos, life: 0, maxLife: 0.09 });
    }

    const sparkCount = 96;
    this.sparkMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: 0xffd56a }), sparkCount);
    this.sparkMesh.frustumCulled = false;
    this.sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < sparkCount; i++) {
      this.sparks.push({ active: false, pos: new THREE.Vector3(0, -100, 0), vel: new THREE.Vector3(), life: 0, maxLife: 0.25, size: 1 });
      _mat4.makeTranslation(0, -100, 0);
      this.sparkMesh.setMatrixAt(i, _mat4);
    }
    this.scene.add(this.sparkMesh);
  }

  private setupPingBeacon(): void {
    const palette = getPalette(this.settings.colorblindMode);
    this.pingBeacon = new THREE.Group();
    this.pingBeacon.visible = false;
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 4.2, 8),
      new THREE.MeshBasicMaterial({ color: palette.pingHex, transparent: true, opacity: 0.5 }),
    );
    beam.position.y = 2.1;
    const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshBasicMaterial({ color: palette.pingHex }));
    diamond.position.y = 2.4;
    this.pingRing = new THREE.Mesh(
      new THREE.RingGeometry(0.35, 0.52, 20),
      new THREE.MeshBasicMaterial({ color: palette.pingHex, side: THREE.DoubleSide, transparent: true, opacity: 0.75 }),
    );
    this.pingRing.rotation.x = -Math.PI / 2;
    this.pingRing.position.y = 0.04;
    this.pingBeacon.add(beam, diamond, this.pingRing);
    this.scene.add(this.pingBeacon);
  }

  private setupMuzzleFlash(): void {
    this.muzzleFlashMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.085, 0),
      new THREE.MeshBasicMaterial({ color: 0xffefb0, transparent: true, opacity: 0.92 }),
    );
    this.muzzleFlashMesh.visible = false;
    this.viewmodelHolder.add(this.muzzleFlashMesh);

    this.muzzleLight = new THREE.PointLight(0xffcb74, 0, 5.5, 2);
    this.viewmodelHolder.add(this.muzzleLight);
  }

  private rebuildViewmodel(): void {
    if (this.viewmodelGroup) {
      this.viewmodelHolder.remove(this.viewmodelGroup);
      this.viewmodelGroup.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
    }
    const agent = AGENTS[this.selectedAgentId];
    const built = buildWeaponViewmodel(this.currentWeaponId, agent.primaryInt);
    this.viewmodelGroup = built.group;
    this.muzzleLocalPos.copy(built.muzzlePoint);
    this.viewmodelHolder.add(this.viewmodelGroup);
    this.muzzleFlashMesh.position.copy(this.muzzleLocalPos);
    this.muzzleLight.position.copy(this.muzzleLocalPos);
  }

  private clearActiveEffects(): void {
    for (const v of this.abilityVisuals) {
      this.scene.remove(v.mesh);
    }
    this.abilityVisuals = [];
    this.activeEffects = [];
  }

  private resetRound(isMatchStart = false): void {
    this.clearActiveEffects();
    this.refillAllAmmo();
    this.nucleusPlanted = false;
    this.nucleusSite = null;
    this.nucleusProp.group.visible = false;
    this.nucleusTimer = ECONOMY_RULES.nucleusFuseSeconds;
    this.interactProgress = 0;
    this.interactPrompt = null;
    this.roundKillStreak = 0;
    this.ghostBuffTimer = 0;
    this.solarArmorTimer = 0;
    this.roundWinner = null;
    this.roundReason = '';

    // Habilidade assinatura (E) sempre recarregada no início da rodada
    const agent = AGENTS[this.selectedAgentId];
    this.abilities.E = { charges: agent.abilities.E.maxCharges, cooldownLeft: 0 };
    if (isMatchStart) {
      this.abilities.C = { charges: 0, cooldownLeft: 0 };
      this.abilities.Q = { charges: 0, cooldownLeft: 0 };
      this.credits = ECONOMY_RULES.startingCredits;
      this.ultPoints = 0;
      this.ownedPrimary = null;
      this.ownedSecondary = 'pardal';
      this.currentWeaponId = 'pardal';
      this.armor = 0;
      this.kills = 0;
      this.deaths = 0;
      this.headshots = 0;
      this.shotsFired = 0;
      this.shotsHit = 0;
      this.allyRounds = 0;
      this.enemyRounds = 0;
      this.lossStreak = 0;
      this.enemyLossStreak = 0;
      this.roundNumber = 1;
      this.playerSide = 'attack';
      this.matchWinner = null;
      this.killFeed = [];
    } else if (!this.playerAlive) {
      // Se morreu na rodada anterior, volta com Pardal e sem colete
      this.ownedPrimary = null;
      this.ownedSecondary = 'pardal';
      this.currentWeaponId = 'pardal';
      this.armor = 0;
    }

    this.hp = 100;
    this.playerAlive = true;
    this.isScoped = false;
    this.reloadTimer = 0;
    this.buyMenuQuickCall = null;

    // Posição conforme lado (Atacante = Sul Z=27, Defensor = Norte Z=-26.5)
    const mySpawns = this.playerSide === 'attack' ? ATTACK_SPAWNS : DEFEND_SPAWNS;
    const enemySpawns = this.playerSide === 'attack' ? DEFEND_SPAWNS : ATTACK_SPAWNS;
    this.playerX = this.playerSide === 'attack' ? PLAYER_SPAWN.x : mySpawns[2].x;
    this.playerY = 0;
    this.playerZ = this.playerSide === 'attack' ? PLAYER_SPAWN.z : mySpawns[2].z;
    this.playerYaw = this.playerSide === 'attack' ? 0 : Math.PI;
    this.playerPitch = 0;

    let allyIdx = 0;
    let enemyIdx = 0;
    const allySpawnOrder = [0, 1, 3, 4];
    const allyRoutesPool = this.playerSide === 'attack' ? ATTACK_ROUTES : DEFEND_ROUTES;
    const enemyRoutesPool = this.playerSide === 'attack' ? DEFEND_ROUTES : ATTACK_ROUTES;

    for (const bot of this.bots) {
      bot.alive = true;
      bot.hp = 100;
      bot.knockTilt = 0;
      bot.hitFlashTimer = 0;
      bot.revealedTimer = 0;
      bot.slowTimer = 0;
      bot.fireCooldown = 0.25 + Math.random() * 0.25;
      if (isMatchStart) {
        bot.credits = ECONOMY_RULES.startingCredits;
        bot.primaryWeapon = 'ferrao';
        bot.secondaryWeapon = 'ferrao';
        bot.armor = 0;
        bot.credits = 300;
        bot.kills = 0;
        bot.deaths = 0;
      } else {
        // IA compra melhor baseado nos créditos
        if (bot.credits >= 3900) {
          bot.primaryWeapon = 'corisco';
          bot.armor = 50;
          bot.credits -= 3900;
        } else if (bot.credits >= 3350) {
          bot.primaryWeapon = 'sentenca';
          bot.armor = 50;
          bot.credits -= 3350;
        } else if (bot.credits >= 2600) {
          bot.primaryWeapon = 'enxame';
          bot.armor = 50;
          bot.credits -= 2600;
        } else if (bot.credits >= 2000) {
          bot.primaryWeapon = 'enxame';
          bot.armor = 25;
          bot.credits -= 2000;
        } else if (bot.credits >= 1200) {
          bot.primaryWeapon = 'marreta';
          bot.armor = 25;
          bot.credits -= 1200;
        } else if (bot.credits >= 500) {
          bot.primaryWeapon = 'ferrao';
          bot.armor = bot.credits >= 900 ? 25 : 0;
          bot.credits -= bot.armor > 0 ? 900 : 500;
        } else {
          bot.primaryWeapon = 'pardal';
          bot.armor = 0;
        }
      }
      bot.equippedWeapon = bot.primaryWeapon;

      if (bot.team === 'ally') {
        const sp = mySpawns[allySpawnOrder[allyIdx % allySpawnOrder.length]];
        bot.x = sp.x;
        bot.z = sp.z;
        bot.yaw = this.playerSide === 'attack' ? 0 : Math.PI;
        const route = allyRoutesPool[allyIdx % allyRoutesPool.length];
        this.botRoutes.set(bot.id, route);
        this.botRouteIdx.set(bot.id, 0);
        bot.waypointX = route[0].x;
        bot.waypointZ = route[0].z;
        allyIdx++;
      } else {
        const sp = enemySpawns[enemyIdx % enemySpawns.length];
        bot.x = sp.x;
        bot.z = sp.z;
        bot.yaw = this.playerSide === 'attack' ? Math.PI : 0;
        const route = enemyRoutesPool[enemyIdx % enemyRoutesPool.length];
        this.botRoutes.set(bot.id, route);
        this.botRouteIdx.set(bot.id, 0);
        bot.waypointX = route[0].x;
        bot.waypointZ = route[0].z;
        enemyIdx++;
      }

      const rig = this.botRigs.get(bot.id);
      if (rig) {
        rig.group.visible = true;
        rig.group.position.set(bot.x, 0, bot.z);
        rig.group.rotation.set(0, bot.yaw, 0);
      }
    }

    this.roundPhase = 'buy';
    this.roundTimer = ECONOMY_RULES.buyPhaseSeconds;
    this.buyBarrierAtk.visible = true;
    this.buyBarrierDef.visible = true;
    this.rebuildViewmodel();
    this.emitHud();
  }

  private finishRound(winner: 'ally' | 'enemy', reason: string): void {
    if (this.roundPhase === 'round_end' || this.roundPhase === 'match_end') return;
    this.roundWinner = winner;
    this.roundReason = reason;
    this.roundPhase = 'round_end';
    this.roundTimer = 3.5;

    if (winner === 'ally') {
      this.allyRounds += 1;
      this.lossStreak = 0;
      this.enemyLossStreak += 1;
      this.credits = clampCredits(this.credits + ECONOMY_RULES.winBonus);
      for (const b of this.bots) {
        b.credits = clampCredits(b.credits + (b.team === 'ally' ? ECONOMY_RULES.winBonus : getLossBonus(this.enemyLossStreak)));
      }
    } else {
      this.enemyRounds += 1;
      this.lossStreak += 1;
      this.enemyLossStreak = 0;
      const lossCash = getLossBonus(this.lossStreak);
      this.credits = clampCredits(this.credits + lossCash);
      for (const b of this.bots) {
        b.credits = clampCredits(b.credits + (b.team === 'enemy' ? ECONOMY_RULES.winBonus : lossCash));
      }
    }

    const matchWin = evaluateMatchWinner(this.allyRounds, this.enemyRounds);
    if (matchWin) {
      this.matchWinner = matchWin;
      this.roundPhase = 'match_end';
    }

    this.emitHud();
  }

  public skipBuyPhase(): void {
    if (this.roundPhase === 'buy') {
      this.roundPhase = 'live';
      this.roundTimer = ECONOMY_RULES.roundSeconds;
      this.buyBarrierAtk.visible = false;
      this.buyBarrierDef.visible = false;
      this.audio.playPing();
      this.emitHud();
    }
  }

  public startNewMatch(): void {
    this.resetRound(true);
    this.setMode('playing', true);
  }

  public selectAgent(agentId: AgentId): void {
    this.selectedAgentId = agentId;
    this.rebuildShowcaseAgent();
    this.initRoster();
    this.resetRound(true);
    this.emitHud();
  }

  public setQuickCall(msg: string): void {
    this.buyMenuQuickCall = msg;
    this.audio.playPing();
    this.emitHud();
  }

  public buyWeapon(weaponId: WeaponId): boolean {
    const def = WEAPONS[weaponId];
    if (!def || def.slot === 'melee') return false;
    if (this.roundPhase !== 'buy') return false;

    if (def.slot === 'primary' && this.ownedPrimary === weaponId) {
      this.equipWeapon(weaponId);
      return true;
    }
    if (def.slot === 'secondary' && this.ownedSecondary === weaponId) {
      this.equipWeapon(weaponId);
      return true;
    }
    if (this.credits < def.price) return false;

    // Devolve valor da arma anterior do mesmo slot (como na loja tática!)
    const prevId = def.slot === 'primary' ? this.ownedPrimary : this.ownedSecondary;
    const refund = prevId ? WEAPONS[prevId].price : 0;
    this.credits = clampCredits(this.credits + refund - def.price);

    if (def.slot === 'primary') this.ownedPrimary = weaponId;
    else this.ownedSecondary = weaponId;
    this.ammoMap[weaponId] = { mag: def.magSize, reserve: def.reserveSize };
    this.equipWeapon(weaponId);
    return true;
  }

  public buyArmor(tier: 25 | 50): boolean {
    if (this.roundPhase !== 'buy') return false;
    const cost = tier === 50 ? ECONOMY_RULES.heavyArmorCost : ECONOMY_RULES.lightArmorCost;
    if (this.armor >= tier) return false;
    const diffCost = this.armor === 25 && tier === 50 ? ECONOMY_RULES.heavyArmorCost - ECONOMY_RULES.lightArmorCost : cost;
    if (this.credits < diffCost) return false;
    this.credits -= diffCost;
    this.armor = tier;
    this.maxArmor = tier;
    this.audio.playEquip();
    this.emitHud();
    return true;
  }

  public buyAbility(slot: 'C' | 'Q'): boolean {
    if (this.roundPhase !== 'buy') return false;
    const def = AGENTS[this.selectedAgentId].abilities[slot];
    const rt = this.abilities[slot];
    if (rt.charges >= def.maxCharges || this.credits < def.cost) return false;
    this.credits -= def.cost;
    rt.charges += 1;
    this.audio.playEquip();
    this.emitHud();
    return true;
  }

  public triggerAbility(slot: AbilitySlotKey): void {
    if (this.mode !== 'playing' || !this.playerAlive || this.roundPhase === 'round_end' || this.roundPhase === 'match_end') return;
    const agent = AGENTS[this.selectedAgentId];
    const def = agent.abilities[slot];
    const rt = this.abilities[slot];

    if (slot === 'X') {
      const req = def.ultPoints ?? 6;
      if (this.ultPoints < req) return;
      this.ultPoints = 0;
    } else {
      if (rt.charges <= 0 || rt.cooldownLeft > 0) return;
      rt.charges -= 1;
      if (def.cooldownSec && rt.charges === 0) {
        rt.cooldownLeft = def.cooldownSec;
      }
    }

    this.audio.playPing();
    _dir.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    const spawnDist = 7.5;
    const tx = Math.max(-30, Math.min(30, this.playerX + _dir.x * spawnDist));
    const tz = Math.max(-30, Math.min(30, this.playerZ + _dir.z * spawnDist));

    // Efeitos de mobilidade / buff pessoal
    if (def.icon === 'dash' || def.icon === 'hook') {
      const next = resolvePlayerCollisions(this.playerX + _dir.x * 6.5, this.playerZ + _dir.z * 6.5, PLAYER_RADIUS, 1.7, [...MAP_BLOCKS, this.currentCraneBlock]);
      this.playerX = next.x;
      this.playerZ = next.z;
      this.shakeTrauma = 0.28;
    } else if (def.icon === 'doublejump') {
      this.playerVy = JUMP_VEL * 1.25;
      this.grounded = false;
    } else if (def.icon === 'ghost') {
      this.ghostBuffTimer = 10;
    } else if (def.icon === 'armor_ult') {
      this.solarArmorTimer = 12;
      this.armor = 50;
      this.hp = Math.min(100, this.hp + 25);
    } else if (def.icon === 'mist' || def.icon === 'smoke' as string) {
      this.spawnEffect('smoke', tx, 1.8, tz, 3.6, agent.primaryInt, 12, false, true, false, false);
    } else if (def.icon === 'heatwall' || def.icon === 'veil' || def.icon === 'barrier') {
      this.spawnEffect('wall', tx, 1.6, tz, 4.5, agent.primaryInt, 12, def.icon === 'barrier', true, false, def.icon === 'heatwall');
    } else if (def.icon === 'slowpool' || def.icon === 'slowpulse' || def.icon === 'wave' || def.icon === 'tripwire') {
      this.spawnEffect('pool', tx, 0.08, tz, 4.2, agent.primaryInt, 8, false, false, true, false);
    } else if (def.icon === 'spark' || def.icon === 'magnet') {
      this.spawnEffect('spark', tx, 0.12, tz, 3.8, 0xf97316, 6, false, false, false, true);
    } else if (def.icon === 'flare' || def.icon === 'dart' || def.icon === 'dog' || def.icon === 'sensor' || def.icon === 'decoy' || def.icon === 'reveal') {
      const revealRadius = def.icon === 'reveal' ? 40 : 18;
      this.spawnEffect('reveal', tx, 0.15, tz, revealRadius, agent.primaryInt, 4.5, false, false, false, false);
      for (const b of this.bots) {
        if (b.team === 'enemy' && b.alive) {
          const d = Math.hypot(b.x - tx, b.z - tz);
          if (d <= revealRadius) b.revealedTimer = 5.0;
        }
      }
    } else if (def.icon === 'lockdown' || def.icon === 'flood' || def.icon === 'emp') {
      this.spawnEffect(def.icon === 'lockdown' ? 'lockdown' : def.icon === 'emp' ? 'emp' : 'pool', tx, 0.2, tz, 9.5, agent.primaryInt, 8, false, false, true, false);
      for (const b of this.bots) {
        if (b.team === 'enemy' && b.alive && Math.hypot(b.x - tx, b.z - tz) <= 9.5) {
          b.slowTimer = 6;
          b.revealedTimer = 4;
        }
      }
    }

    this.emitHud();
  }

  private spawnEffect(
    kind: ActiveAbilityEffect['kind'],
    x: number,
    y: number,
    z: number,
    radius: number,
    colorHex: number,
    duration: number,
    blocksBullets: boolean,
    blocksSight: boolean,
    slows: boolean,
    damages: boolean,
  ): void {
    const id = this.nextEffectId++;
    const rotY = this.playerYaw;
    this.activeEffects.push({
      id,
      kind,
      x,
      y,
      z,
      radius,
      rotationY: rotY,
      colorHex,
      expiresAt: this.worldTime + duration,
      ownerTeam: 'ally',
      blocksBullets,
      blocksSight,
      slows,
      damages,
    });

    let mesh: THREE.Object3D;
    if (kind === 'smoke') {
      mesh = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 16, 12),
        new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.9, transparent: true, opacity: 0.86 }),
      );
      mesh.position.set(x, y, z);
    } else if (kind === 'wall') {
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(radius * 2, 3.2, 0.45),
        new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.35, transparent: true, opacity: 0.82 }),
      );
      mesh.position.set(x, y, z);
      mesh.rotation.y = rotY;
    } else if (kind === 'lockdown' || kind === 'emp' || kind === 'reveal') {
      mesh = new THREE.Mesh(
        new THREE.RingGeometry(radius - 0.35, radius, 36),
        new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.72 }),
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, 0.08, z);
    } else {
      mesh = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 28),
        new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.48 }),
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, 0.06, z);
    }

    this.scene.add(mesh);
    this.abilityVisuals.push({ id, mesh });
  }

  private applyPaletteToScene(): void {
    const palette = getPalette(this.settings.colorblindMode);
    this.bots.forEach((b) => {
      const rig = this.botRigs.get(b.id);
      if (!rig) return;
      const c = b.team === 'ally' ? palette.allyInt : palette.enemyInt;
      for (const m of rig.teamMeshes) {
        const mat = m.material as THREE.MeshStandardMaterial | THREE.MeshBasicMaterial;
        mat.color.setHex(c);
        if ('emissive' in mat) mat.emissive.setHex(c);
      }
    });
    this.rebuildShowcaseAgent();
    this.rebuildViewmodel();
  }

  public setMode(newMode: GameModeState, requestLock = false): void {
    this.mode = newMode;
    document.body.dataset.state = newMode;
    this.keys.clear();
    this.mouseHeld = false;
    this.isDraggingLook = false;
    if (newMode === 'playing') {
      this.audio.unlock();
      this.showcaseGroup.visible = false;
      this.camera.position.set(this.playerX, this.playerY + this.eyeHeight, this.playerZ);
      this.camera.rotation.set(this.playerPitch, this.playerYaw, 0, 'YXZ');
      this.viewmodelHolder.visible = !this.isScoped;
      this.lastPerfNow = performance.now();
      if (requestLock && !this.isSoftwareGl) this.requestPointerLock();
    } else {
      this.showcaseGroup.visible = newMode === 'title' || newMode === 'agent_select';
      this.isScoped = false;
      this.camera.fov = BASE_FOV;
      this.camera.updateProjectionMatrix();
      this.exitPointerLock();
    }
    this.emitHud();
  }

  public requestPointerLock(): void {
    try {
      const el = this.renderer.domElement;
      if (document.pointerLockElement !== el && el.requestPointerLock) {
        const p = el.requestPointerLock() as unknown as Promise<void> | undefined;
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } catch {
      // Ignora
    }
  }

  public exitPointerLock(): void {
    try {
      if (document.pointerLockElement) document.exitPointerLock?.();
    } catch {
      // Ignora
    }
  }

  public setSettings(next: GameSettings): void {
    const colorChanged = next.colorblindMode !== this.settings.colorblindMode;
    this.settings = next;
    this.audio.setVolume(next.volume);
    this.audio.setMuted(next.muted);
    if (colorChanged) this.applyPaletteToScene();
    this.emitHud();
  }

  public equipWeapon(weaponId: WeaponId): void {
    const def = WEAPONS[weaponId];
    if (!def) return;
    if (def.slot === 'primary' && this.ownedPrimary !== weaponId) return;
    this.currentWeaponId = weaponId;
    this.reloadTimer = 0;
    this.inspectTimer = 0;
    this.isScoped = false;
    this.camera.fov = BASE_FOV;
    this.camera.updateProjectionMatrix();
    this.equipTimer = def.equipTime;
    this.burstShotIndex = 0;
    this.recoilBloomDeg = 0;
    this.rebuildViewmodel();
    this.audio.playEquip();
    this.emitHud();
  }

  public switchSlot(slot: WeaponSlot): void {
    if (slot === 'primary' && this.ownedPrimary) this.equipWeapon(this.ownedPrimary);
    else if (slot === 'secondary') this.equipWeapon(this.ownedSecondary);
    else if (slot === 'melee') this.equipWeapon('faca');
  }

  public placePing(): void {
    if (this.mode !== 'playing') return;
    _dir.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    const origin = { x: this.camera.position.x, y: this.camera.position.y, z: this.camera.position.z };
    const dir = { x: _dir.x, y: _dir.y, z: _dir.z };
    let bestDist = 75;
    for (const b of [...MAP_BLOCKS, this.currentCraneBlock]) {
      if (!b.blocksBullets) continue;
      const hit = rayIntersectAabb(origin, dir, { x: b.x - b.w * 0.5, y: b.y - b.h * 0.5, z: b.z - b.d * 0.5 }, { x: b.x + b.w * 0.5, y: b.y + b.h * 0.5, z: b.z + b.d * 0.5 });
      if (hit !== null && hit < bestDist) bestDist = hit;
    }
    if (dir.y < -0.01) {
      const fd = -origin.y / dir.y;
      if (fd > 0.5 && fd < bestDist) bestDist = fd;
    }
    const px = origin.x + dir.x * bestDist;
    const pz = origin.z + dir.z * bestDist;
    this.ping = { id: this.nextPingId++, x: px, y: 0, z: pz, label: getRegionName(px, pz), expiresAt: this.worldTime + 6.5 };
    this.pingBeacon.position.set(px, 0, pz);
    this.pingBeacon.visible = true;
    this.audio.playPing();
    this.emitHud();
  }

  private startReload(): void {
    const def = WEAPONS[this.currentWeaponId];
    if (def.magSize <= 0 || this.reloadTimer > 0) return;
    const stock = this.ammoMap[this.currentWeaponId];
    if (stock.mag >= def.magSize || stock.reserve <= 0) return;
    this.isScoped = false;
    this.reloadTotal = def.reloadTime;
    this.reloadTimer = def.reloadTime;
    this.inspectTimer = 0;
    this.audio.playReload();
    this.emitHud();
  }

  private handleFire(): void {
    if (!this.playerAlive) return;
    const def = WEAPONS[this.currentWeaponId];
    if (this.fireCooldown > 0 || this.equipTimer > 0 || this.reloadTimer > 0) return;

    if (def.slot !== 'melee') {
      const stock = this.ammoMap[this.currentWeaponId];
      if (stock.mag <= 0) {
        this.audio.playEmptyClick();
        this.startReload();
        this.fireCooldown = 0.25;
        return;
      }
      stock.mag -= 1;
      if (stock.mag === 0 && stock.reserve > 0) this.startReload();
    }

    this.fireCooldown = 1 / def.fireRate;
    this.inspectTimer = 0;
    this.shotsFired += 1;
    this.audio.playShot(def.category, this.currentWeaponId === 'ferrao');
    this.weaponKickZ = def.slot === 'melee' ? -0.18 : 0.085;
    this.weaponKickPitch = def.category === 'precisao' ? 0.14 : def.category === 'escopetas' ? 0.18 : 0.055;
    this.shakeTrauma = Math.min(1, this.shakeTrauma + (def.category === 'precisao' ? 0.35 : 0.15));

    if (def.slot !== 'melee') {
      this.muzzleFlashTimer = 0.045;
      this.muzzleFlashMesh.visible = true;
      this.muzzleLight.intensity = 2.6;
    }

    if (this.worldTime - this.lastShotTime > 0.38) this.burstShotIndex = 0;
    this.lastShotTime = this.worldTime;

    const spreadDeg = calculateSpreadDeg(def, {
      speed: this.moveSpeed,
      crouching: this.isCrouching(),
      walking: this.isWalking(),
      airborne: !this.grounded,
      scoped: this.isScoped,
      recoilBloomDeg: this.recoilBloomDeg,
    });
    const rec = getRecoilAtShot(def, this.burstShotIndex);
    this.targetRecoilPitch = rec.pitch * (Math.PI / 180);
    this.targetRecoilYaw = rec.yaw * (Math.PI / 180);
    this.burstShotIndex += 1;
    this.recoilBloomDeg = Math.min(2.8, this.recoilBloomDeg + (def.automatic ? 0.26 : 0.5));

    const origin = { x: this.camera.position.x, y: this.camera.position.y, z: this.camera.position.z };
    const allBlocks = [...MAP_BLOCKS, this.currentCraneBlock];
    let anyHit = false;
    let bestHitKind: 'normal' | 'head' | 'kill' | null = null;

    for (let p = 0; p < def.pellets; p++) {
      const totalRad = (spreadDeg + (def.spread.pelletSpread ?? 0)) * (Math.PI / 180);
      const ang = Math.random() * Math.PI * 2;
      const rad = Math.sqrt(Math.random()) * totalRad;
      _euler.set(this.playerPitch + this.recoilPitch + Math.sin(ang) * rad, this.playerYaw + this.recoilYaw + Math.cos(ang) * rad, 0, 'YXZ');
      _dir.set(0, 0, -1).applyEuler(_euler).normalize();
      const dir = { x: _dir.x, y: _dir.y, z: _dir.z };

      let hitDist = def.meleeRange ?? 140;
      let hitBot: BotEntity | null = null;
      let hitZone: HitZone = 'body';

      for (const b of allBlocks) {
        if (!b.blocksBullets) continue;
        const d = rayIntersectAabb(origin, dir, { x: b.x - b.w * 0.5, y: b.y - b.h * 0.5, z: b.z - b.d * 0.5 }, { x: b.x + b.w * 0.5, y: b.y + b.h * 0.5, z: b.z + b.d * 0.5 });
        if (d !== null && d < hitDist) hitDist = d;
      }

      for (const bot of this.bots) {
        if (!bot.alive || bot.team !== 'enemy') continue;
        const zones: Array<{ zone: HitZone; minY: number; maxY: number; hw: number }> = [
          { zone: 'head', minY: 1.46, maxY: 1.82, hw: 0.23 },
          { zone: 'body', minY: 0.88, maxY: 1.46, hw: 0.34 },
          { zone: 'legs', minY: 0.0, maxY: 0.88, hw: 0.28 },
        ];
        for (const z of zones) {
          const d = rayIntersectAabb(origin, dir, { x: bot.x - z.hw, y: z.minY, z: bot.z - z.hw }, { x: bot.x + z.hw, y: z.maxY, z: bot.z + z.hw });
          if (d !== null && d < hitDist) {
            hitDist = d;
            hitBot = bot;
            hitZone = z.zone;
          }
        }
      }

      const endX = origin.x + dir.x * hitDist;
      const endY = origin.y + dir.y * hitDist;
      const endZ = origin.z + dir.z * hitDist;

      if (def.slot !== 'melee') {
        this.viewmodelHolder.localToWorld(_v1.copy(this.muzzleLocalPos));
        this.spawnTracer(_v1.x, _v1.y, _v1.z, endX, endY, endZ, hitBot ? 0xffe066 : 0xffffff);
      }

      if (hitBot) {
        anyHit = true;
        const rawDmg = calculateWeaponDamage(def, hitDist, hitZone);
        const applied = applyDamageWithArmor(hitBot.hp, hitBot.armor, rawDmg);
        hitBot.hp = applied.hp;
        hitBot.armor = applied.armor;
        hitBot.hitFlashTimer = 0.085;
        this.spawnSparks(endX, endY, endZ, hitZone === 'head' ? 14 : 7, hitZone === 'head' ? 0xfbbf24 : 0xf59e0b);

        if (hitBot.hp <= 0) {
          this.registerBotKill(hitBot, 'Você', 'ally', def.id, hitZone === 'head', hitDist, applied.dealt, true);
          bestHitKind = 'kill';
        } else if (bestHitKind !== 'kill') {
          bestHitKind = hitZone === 'head' ? 'head' : 'normal';
          this.audio.playHit(hitZone === 'head', false);
        }
      } else if (hitDist < 140) {
        this.spawnSparks(endX, endY, endZ, 5, 0xe2e8f0);
      }
    }

    if (anyHit) {
      this.shotsHit += 1;
      if (bestHitKind) {
        this.hitMarker = { kind: bestHitKind, timer: bestHitKind === 'kill' ? 0.28 : 0.16, maxTimer: bestHitKind === 'kill' ? 0.28 : 0.16 };
      }
    }
    this.emitHud();
  }

  private registerBotKill(
    victim: BotEntity,
    attackerName: string,
    attackerTeam: 'ally' | 'enemy',
    weaponId: WeaponId,
    headshot: boolean,
    dist: number,
    damage: number,
    isPlayerKill: boolean,
  ): void {
    victim.alive = false;
    victim.deaths += 1;
    victim.knockTilt = 0.01;

    this.killFeed.unshift({
      id: this.nextKillId++,
      attacker: attackerName,
      attackerTeam,
      victim: victim.name,
      victimTeam: victim.team,
      weaponId,
      weaponName: WEAPONS[weaponId].name,
      headshot,
      distanceMeters: Math.round(dist),
      damage,
      timestamp: this.worldTime,
    });
    if (this.killFeed.length > 5) this.killFeed.length = 5;

    if (isPlayerKill) {
      this.kills += 1;
      this.roundKillStreak += 1;
      if (headshot) this.headshots += 1;
      this.credits = clampCredits(this.credits + ECONOMY_RULES.killBonus);
      this.ultPoints = Math.min(AGENTS[this.selectedAgentId].abilities.X.ultPoints ?? 6, this.ultPoints + 1);
      if (this.solarArmorTimer > 0) {
        this.hp = Math.min(100, this.hp + 45);
        this.armor = Math.min(50, this.armor + 25);
      }
      this.hitstopTimer = headshot ? 0.045 : 0.025;
      this.killBanner = {
        id: this.nextBannerId++,
        victimName: victim.name,
        headshot,
        streak: this.roundKillStreak,
        weaponName: WEAPONS[weaponId].name,
        alpha: 1,
        scale: 1,
        timer: 2.2,
        maxTimer: 2.2,
      };
      this.audio.playHit(headshot, true);
    }

    this.checkRoundElimination();
  }

  private checkRoundElimination(): void {
    if (this.roundPhase !== 'live' && this.roundPhase !== 'planted') return;
    const alliesAlive = (this.playerAlive ? 1 : 0) + this.bots.filter((b) => b.team === 'ally' && b.alive).length;
    const enemiesAlive = this.bots.filter((b) => b.team === 'enemy' && b.alive).length;

    if (enemiesAlive === 0) {
      if (this.nucleusPlanted && this.playerSide === 'defend') return;
      this.finishRound('ally', 'Time inimigo eliminado');
    } else if (alliesAlive === 0) {
      if (this.nucleusPlanted && this.playerSide === 'attack') return;
      this.finishRound('enemy', 'Equipe aliada eliminada');
    }
  }

  private spawnTracer(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, colorHex: number): void {
    const item = this.tracers[this.tracerCursor];
    this.tracerCursor = (this.tracerCursor + 1) % this.tracers.length;
    item.pos[0] = x1; item.pos[1] = y1; item.pos[2] = z1;
    item.pos[3] = x2; item.pos[4] = y2; item.pos[5] = z2;
    (item.line.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    const mat = item.line.material as THREE.LineBasicMaterial;
    mat.color.setHex(colorHex);
    mat.opacity = 0.85;
    item.life = item.maxLife;
  }

  private spawnSparks(x: number, y: number, z: number, count: number, colorHex: number): void {
    (this.sparkMesh.material as THREE.MeshBasicMaterial).color.setHex(colorHex);
    for (let i = 0; i < count; i++) {
      const s = this.sparks[this.sparkCursor];
      this.sparkCursor = (this.sparkCursor + 1) % this.sparks.length;
      s.active = true;
      s.pos.set(x, y, z);
      s.vel.set((Math.random() - 0.5) * 6.5, 1.5 + Math.random() * 5.0, (Math.random() - 0.5) * 6.5);
      s.maxLife = 0.16 + Math.random() * 0.2;
      s.life = s.maxLife;
      s.size = 0.65 + Math.random() * 0.9;
    }
  }

  private isCrouching(): boolean {
    return this.keys.has('ControlLeft') || this.keys.has('ControlRight');
  }

  private isWalking(): boolean {
    return this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
  }

  private updateSimulation(dt: number): void {
    this.worldTime += dt;
    this.currentCraneBlock = getCraneBlock(this.worldTime);
    this.craneGroup.position.set(this.currentCraneBlock.x, 0, this.currentCraneBlock.z);

    if (this.mode === 'title' || this.mode === 'agent_select') {
      this.updateTitleCamera(this.worldTime);
      this.updateEffects(dt);
      return;
    }

    if (this.mode !== 'playing') {
      this.updateEffects(dt);
      return;
    }

    this.sessionSeconds += dt;

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      this.updateEffects(dt * 0.25);
      return;
    }

    // Atualizar fase de rodada
    this.updateRoundTimers(dt);

    // Atualizar cooldowns de habilidades e buffs
    for (const k of ['C', 'Q', 'E', 'X'] as AbilitySlotKey[]) {
      if (this.abilities[k].cooldownLeft > 0) {
        this.abilities[k].cooldownLeft = Math.max(0, this.abilities[k].cooldownLeft - dt);
        if (this.abilities[k].cooldownLeft === 0 && k === 'E') {
          this.abilities.E.charges = Math.min(AGENTS[this.selectedAgentId].abilities.E.maxCharges, this.abilities.E.charges + 1);
        }
      }
    }
    this.ghostBuffTimer = Math.max(0, this.ghostBuffTimer - dt);
    this.solarArmorTimer = Math.max(0, this.solarArmorTimer - dt);

    // Efeitos ativos (fumaça, parede, poça, faísca)
    for (let i = this.activeEffects.length - 1; i >= 0; i--) {
      const fx = this.activeEffects[i];
      if (fx.damages) {
        for (const bot of this.bots) {
          if (bot.team === 'enemy' && bot.alive && Math.hypot(bot.x - fx.x, bot.z - fx.z) <= fx.radius) {
            bot.hp -= 28 * dt;
            if (bot.hp <= 0) {
              this.registerBotKill(bot, 'Você', 'ally', this.currentWeaponId, false, Math.hypot(bot.x - this.playerX, bot.z - this.playerZ), 28, true);
            }
          }
        }
      }
      if (fx.slows) {
        for (const bot of this.bots) {
          if (bot.team === 'enemy' && bot.alive && Math.hypot(bot.x - fx.x, bot.z - fx.z) <= fx.radius) {
            bot.slowTimer = 0.5;
          }
        }
      }
      if (this.worldTime >= fx.expiresAt) {
        const visIdx = this.abilityVisuals.findIndex((v) => v.id === fx.id);
        if (visIdx >= 0) {
          this.scene.remove(this.abilityVisuals[visIdx].mesh);
          this.abilityVisuals.splice(visIdx, 1);
        }
        this.activeEffects.splice(i, 1);
      }
    }

    // Atualizar movimento e combate dos bots
    this.updateBots(dt);

    // Movimento do jogador
    if (this.playerAlive) {
      this.updatePlayerMovement(dt);
      this.updateNucleusInteraction(dt);
    }

    // Atualizar efeitos, killBanner, hitmarker
    if (this.ping && this.worldTime >= this.ping.expiresAt) {
      this.ping = null;
      this.pingBeacon.visible = false;
    }
    if (this.hitMarker) {
      this.hitMarker.timer -= dt;
      if (this.hitMarker.timer <= 0) this.hitMarker = null;
    }
    if (this.killBanner) {
      this.killBanner.timer -= dt;
      const ratio = this.killBanner.timer / this.killBanner.maxTimer;
      this.killBanner.alpha = Math.min(1, ratio * 2.5);
      this.killBanner.scale = ratio > 0.85 ? 1 + (ratio - 0.85) * 1.2 : 1;
      if (this.killBanner.timer <= 0) this.killBanner = null;
    }
    if (this.damageFlash > 0) this.damageFlash = Math.max(0, this.damageFlash - dt * 2.4);

    if (this.nucleusPlanted) {
      this.nucleusProp.core.rotation.y += dt * 4.5;
      const p = 1 + Math.sin(this.worldTime * 8) * 0.14;
      this.nucleusProp.ring.scale.set(p, p, 1);
    }

    this.updateEffects(dt);

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.08) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private updateRoundTimers(dt: number): void {
    if (this.roundPhase === 'buy') {
      this.roundTimer -= dt;
      if (this.roundTimer <= 0) {
        this.roundPhase = 'live';
        this.roundTimer = ECONOMY_RULES.roundSeconds;
        this.buyBarrierAtk.visible = false;
        this.buyBarrierDef.visible = false;
      }
    } else if (this.roundPhase === 'live') {
      this.roundTimer -= dt;
      if (this.roundTimer <= 0) {
        const winner: 'ally' | 'enemy' = this.playerSide === 'defend' ? 'ally' : 'enemy';
        this.finishRound(winner, 'Tempo esgotado');
      }
    } else if (this.roundPhase === 'planted') {
      this.nucleusTimer -= dt;
      if (this.nucleusTimer <= 0) {
        const winner: 'ally' | 'enemy' = this.playerSide === 'attack' ? 'ally' : 'enemy';
        this.finishRound(winner, 'Núcleo detonado');
      }
    } else if (this.roundPhase === 'round_end') {
      this.roundTimer -= dt;
      if (this.roundTimer <= 0) {
        const totalDone = this.allyRounds + this.enemyRounds;
        if (shouldSwapSides(totalDone)) {
          this.playerSide = this.playerSide === 'attack' ? 'defend' : 'attack';
        }
        this.roundNumber += 1;
        this.resetRound(false);
      }
    }
  }

  private updateNucleusInteraction(dt: number): void {
    const holdingInteract = this.keys.has('Digit4') || this.keys.has('KeyF');
    this.interactPrompt = null;

    if (this.roundPhase === 'live' && this.playerSide === 'attack' && !this.nucleusPlanted) {
      const inA = Math.hypot(this.playerX - SITE_A.x, this.playerZ - SITE_A.z) <= SITE_A.radius;
      const inB = Math.hypot(this.playerX - SITE_B.x, this.playerZ - SITE_B.z) <= SITE_B.radius;
      if (inA || inB) {
        this.interactPrompt = holdingInteract ? 'Plantando Núcleo...' : 'Segure [4] ou [F] para plantar o Núcleo';
        if (holdingInteract) {
          this.interactProgress += dt / ECONOMY_RULES.plantTimeSeconds;
          if (this.interactProgress >= 1) {
            this.nucleusPlanted = true;
            this.nucleusSite = inA ? 'A' : 'B';
            this.nucleusX = this.playerX;
            this.nucleusZ = this.playerZ;
            this.nucleusTimer = ECONOMY_RULES.nucleusFuseSeconds;
            this.roundPhase = 'planted';
            this.credits = clampCredits(this.credits + ECONOMY_RULES.plantDefuseBonus);
            this.ultPoints = Math.min(AGENTS[this.selectedAgentId].abilities.X.ultPoints ?? 6, this.ultPoints + 1);
            this.nucleusProp.group.position.set(this.nucleusX, 0, this.nucleusZ);
            this.nucleusProp.group.visible = true;
            this.interactProgress = 0;
            this.audio.playPing();
          }
          return;
        }
      }
    } else if (this.roundPhase === 'planted' && this.playerSide === 'defend') {
      const near = Math.hypot(this.playerX - this.nucleusX, this.playerZ - this.nucleusZ) <= 3.8;
      if (near) {
        this.interactPrompt = holdingInteract ? 'Desativando Núcleo...' : 'Segure [4] ou [F] para desativar o Núcleo';
        if (holdingInteract) {
          this.interactProgress += dt / ECONOMY_RULES.defuseTimeSeconds;
          if (this.interactProgress >= 1) {
            this.credits = clampCredits(this.credits + ECONOMY_RULES.plantDefuseBonus);
            this.ultPoints = Math.min(AGENTS[this.selectedAgentId].abilities.X.ultPoints ?? 6, this.ultPoints + 1);
            this.interactProgress = 0;
            this.finishRound('ally', 'Núcleo desativado');
          }
          return;
        }
      }
    }
    this.interactProgress = Math.max(0, this.interactProgress - dt * 2);
  }

  private updatePlayerMovement(dt: number): void {
    this.fireCooldown = Math.max(0, this.fireCooldown - dt);
    this.equipTimer = Math.max(0, this.equipTimer - dt);
    if (this.inspectTimer > 0) this.inspectTimer = Math.max(0, this.inspectTimer - dt);

    if (this.reloadTimer > 0) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        this.reloadTimer = 0;
        const def = WEAPONS[this.currentWeaponId];
        const stock = this.ammoMap[this.currentWeaponId];
        const take = Math.min(def.magSize - stock.mag, stock.reserve);
        stock.mag += take;
        stock.reserve -= take;
      }
    }

    const def = WEAPONS[this.currentWeaponId];
    const crouching = this.isCrouching();
    const walking = this.isWalking();
    let moveX = 0;
    let moveZ = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveZ += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveZ -= 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;

    _forward.set(-Math.sin(this.playerYaw), 0, -Math.cos(this.playerYaw));
    _right.set(Math.cos(this.playerYaw), 0, -Math.sin(this.playerYaw));
    _v1.set(0, 0, 0);
    if (moveX !== 0 || moveZ !== 0) _v1.addScaledVector(_forward, moveZ).addScaledVector(_right, moveX).normalize();

    const ghostMult = this.ghostBuffTimer > 0 ? 1.32 : 1.0;
    const maxSpeed = (crouching ? 2.6 : walking ? 3.2 : 6.1) * def.moveSpeedMult * (this.isScoped ? 0.65 : 1) * ghostMult;
    const colliders = this.roundPhase === 'buy'
      ? [...MAP_BLOCKS, this.currentCraneBlock, ...BUY_BARRIER_BLOCKS]
      : [...MAP_BLOCKS, this.currentCraneBlock];

    const resolved = resolvePlayerCollisions(
      this.playerX + _v1.x * maxSpeed * dt,
      this.playerZ + _v1.z * maxSpeed * dt,
      PLAYER_RADIUS,
      crouching ? 1.25 : 1.75,
      colliders,
    );

    const finalZ = resolved.z;
    const dx = resolved.x - this.playerX;
    const dz = finalZ - this.playerZ;
    this.playerX = resolved.x;
    this.playerZ = finalZ;
    this.moveSpeed = Math.sqrt(dx * dx + dz * dz) / Math.max(dt, 0.001);

    if (this.grounded) this.coyoteTimer = 0.1;
    else this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    if (this.jumpBufferTimer > 0) this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.playerVy = JUMP_VEL;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
    }
    this.playerVy -= GRAVITY * dt;
    this.playerY += this.playerVy * dt;
    if (this.playerY <= 0) {
      this.playerY = 0;
      this.playerVy = 0;
      this.grounded = true;
    }

    if (this.grounded && this.moveSpeed > 0.8 && this.ghostBuffTimer <= 0) {
      this.walkDistance += this.moveSpeed * dt;
      if (this.walkDistance >= this.nextStepDist) {
        this.walkDistance = 0;
        this.nextStepDist = crouching ? 1.55 : walking ? 1.85 : 2.15;
        this.audio.playFootstep(crouching || walking);
      }
    }

    this.eyeHeight = THREE.MathUtils.damp(this.eyeHeight, crouching ? EYE_CROUCH : EYE_STAND, 16, dt);

    if (this.triggerJustPressed || (def.automatic && this.mouseHeld)) {
      this.handleFire();
      this.triggerJustPressed = false;
    }

    this.recoilPitch = THREE.MathUtils.damp(this.recoilPitch, this.targetRecoilPitch, 18, dt);
    this.recoilYaw = THREE.MathUtils.damp(this.recoilYaw, this.targetRecoilYaw, 18, dt);
    this.targetRecoilPitch = THREE.MathUtils.damp(this.targetRecoilPitch, 0, def.recoilRecoveryRate, dt);
    this.targetRecoilYaw = THREE.MathUtils.damp(this.targetRecoilYaw, 0, def.recoilRecoveryRate, dt);
    this.recoilBloomDeg = THREE.MathUtils.damp(this.recoilBloomDeg, 0, def.recoilRecoveryRate * 1.4, dt);

    this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.8);
    const sa = this.shakeTrauma * this.shakeTrauma * 0.018;
    this.camera.position.set(this.playerX, this.playerY + this.eyeHeight, this.playerZ);
    this.camera.rotation.set(
      THREE.MathUtils.clamp(this.playerPitch + this.recoilPitch + (Math.random() - 0.5) * sa, -1.42, 1.42),
      this.playerYaw + this.recoilYaw + (Math.random() - 0.5) * sa,
      0,
      'YXZ',
    );

    const wantFov = this.isScoped && def.scopeFov ? def.scopeFov : BASE_FOV;
    if (Math.abs(this.camera.fov - wantFov) > 0.1) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, wantFov, 20, dt);
      this.camera.updateProjectionMatrix();
    }

    this.weaponKickZ = THREE.MathUtils.damp(this.weaponKickZ, 0, 18, dt);
    this.weaponKickPitch = THREE.MathUtils.damp(this.weaponKickPitch, 0, 16, dt);
    const bobAmp = this.grounded ? Math.min(1, this.moveSpeed / 5.5) * 0.012 : 0.004;
    const equipDrop = this.equipTimer > 0 ? (this.equipTimer / Math.max(0.2, def.equipTime)) * 0.28 : 0;
    const reloadTilt = this.reloadTimer > 0 ? Math.sin((1 - this.reloadTimer / Math.max(0.2, this.reloadTotal)) * Math.PI) * 0.42 : 0;
    const inspectRot = this.inspectTimer > 0 ? Math.sin(this.inspectTimer * Math.PI * 1.15) * 0.55 : 0;
    this.viewmodelHolder.visible = !(this.isScoped && def.scopeFov && def.scopeFov < 35);
    this.viewmodelHolder.position.set(
      0.24 + Math.cos(this.worldTime * 8.5) * bobAmp,
      -0.23 + Math.sin(this.worldTime * 17) * bobAmp * 0.65 - equipDrop - reloadTilt * 0.18,
      -0.42 + this.weaponKickZ,
    );
    this.viewmodelHolder.rotation.set(
      this.weaponKickPitch - reloadTilt * 0.35 + inspectRot * 0.2,
      inspectRot * 0.55,
      -reloadTilt * 0.5 - inspectRot * 0.35,
    );
  }

  private hasLineOfSight(x1: number, z1: number, x2: number, z2: number): boolean {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.5) return true;
    const origin = { x: x1, y: 1.35, z: z1 };
    const dir = { x: dx / dist, y: 0, z: dz / dist };
    for (const b of [...MAP_BLOCKS, this.currentCraneBlock]) {
      if (!b.blocksBullets) continue;
      const hit = rayIntersectAabb(origin, dir, { x: b.x - b.w * 0.5, y: b.y - b.h * 0.5, z: b.z - b.d * 0.5 }, { x: b.x + b.w * 0.5, y: b.y + b.h * 0.5, z: b.z + b.d * 0.5 });
      if (hit !== null && hit < dist - 0.5) return false;
    }
    return true;
  }

  private updateBots(dt: number): void {
    const canAct = this.roundPhase === 'live' || this.roundPhase === 'planted';

    for (const bot of this.bots) {
      const rig = this.botRigs.get(bot.id);
      if (!rig) continue;

      if (!bot.alive) {
        bot.knockTilt = Math.min(Math.PI / 2, bot.knockTilt + dt * 5.0);
        rig.group.rotation.x = bot.knockTilt;
        if (bot.knockTilt >= Math.PI / 2 - 0.06) rig.group.visible = false;
        continue;
      }

      bot.revealedTimer = Math.max(0, bot.revealedTimer - dt);
      bot.slowTimer = Math.max(0, bot.slowTimer - dt);
      bot.fireCooldown = Math.max(0, bot.fireCooldown - dt);

      if (bot.hitFlashTimer > 0) {
        bot.hitFlashTimer = Math.max(0, bot.hitFlashTimer - dt);
        const on = bot.hitFlashTimer > 0;
        for (const m of rig.bodyMeshes) {
          const mat = m.material as THREE.MeshStandardMaterial;
          mat.emissive.setHex(on ? 0xffffff : 0x000000);
          mat.emissiveIntensity = on ? 0.5 : 0;
        }
      }

      let moving = false;
      if (canAct) {
        // Procurar inimigo visível mais próximo
        let bestTarget: { x: number; z: number; dist: number; bot?: BotEntity; isPlayer?: boolean } | null = null;

        if (bot.team === 'enemy' && this.playerAlive) {
          const d = Math.hypot(this.playerX - bot.x, this.playerZ - bot.z);
          if (d < 40 && this.hasLineOfSight(bot.x, bot.z, this.playerX, this.playerZ)) {
            bestTarget = { x: this.playerX, z: this.playerZ, dist: d, isPlayer: true };
          }
        }
        for (const other of this.bots) {
          if (!other.alive || other.team === bot.team) continue;
          const d = Math.hypot(other.x - bot.x, other.z - bot.z);
          if (d < 38 && (!bestTarget || d < bestTarget.dist) && this.hasLineOfSight(bot.x, bot.z, other.x, other.z)) {
            bestTarget = { x: other.x, z: other.z, dist: d, bot: other };
          }
        }

        const speed = bot.slowTimer > 0 ? 1.9 : 4.15;
        if (bestTarget) {
          // Encarar alvo com leve reação tática e strafe mais agressivo
          bot.yaw = Math.atan2(bestTarget.x - bot.x, bestTarget.z - bot.z);
          bot.strafeTimer -= dt;
          if (bot.strafeTimer <= 0) {
            bot.strafeDir *= -1;
            bot.strafeTimer = 0.65 + Math.random() * 0.9;
          }
          const sx = Math.cos(bot.yaw) * bot.strafeDir * speed * 0.62 * dt;
          const sz = -Math.sin(bot.yaw) * bot.strafeDir * speed * 0.62 * dt;
          const res = resolvePlayerCollisions(bot.x + sx, bot.z + sz, PLAYER_RADIUS, 1.75, [...MAP_BLOCKS, this.currentCraneBlock]);
          bot.x = res.x;
          bot.z = res.z;
          moving = true;

          if (bot.fireCooldown <= 0) {
            const wDef = WEAPONS[bot.primaryWeapon];
            const isFastWeapon = wDef.automatic;
            bot.fireCooldown = isFastWeapon ? 0.34 + Math.random() * 0.22 : 0.48 + Math.random() * 0.24;
            const hitChance = Math.max(0.28, 0.72 - bestTarget.dist * 0.01);
            const hit = Math.random() < hitChance;
            const isHeadshot = hit && Math.random() < 0.2;
            const tracerY = isHeadshot ? 1.58 : 1.24;
            this.spawnTracer(
              bot.x,
              1.32,
              bot.z,
              bestTarget.x + (hit ? 0 : (Math.random() - 0.5) * 1.15),
              tracerY,
              bestTarget.z + (hit ? 0 : (Math.random() - 0.5) * 1.15),
              bot.team === 'ally' ? 0x2dd4bf : 0xf59e0b,
            );
            if (hit) {
              const raw = calculateWeaponDamage(wDef, bestTarget.dist, isHeadshot ? 'head' : 'body');
              const dmg = Math.round(raw * 0.72); // Escalonamento justo para 5v5 contra bots mais difíceis
              if (bestTarget.isPlayer && this.playerAlive) {
                const resDmg = applyDamageWithArmor(this.hp, this.armor, dmg);
                this.hp = resDmg.hp;
                this.armor = resDmg.armor;
                this.damageFlash = isHeadshot ? 0.92 : 0.68;
                if (this.hp <= 0) {
                  this.playerAlive = false;
                  this.deaths += 1;
                  this.killFeed.unshift({
                    id: this.nextKillId++,
                    attacker: bot.name,
                    attackerTeam: bot.team,
                    victim: 'Você',
                    victimTeam: 'ally',
                    weaponId: bot.primaryWeapon,
                    weaponName: wDef.name,
                    headshot: isHeadshot,
                    distanceMeters: Math.round(bestTarget.dist),
                    damage: resDmg.dealt,
                    timestamp: this.worldTime,
                  });
                  this.checkRoundElimination();
                }
              } else if (bestTarget.bot) {
                const resDmg = applyDamageWithArmor(bestTarget.bot.hp, bestTarget.bot.armor, dmg);
                bestTarget.bot.hp = resDmg.hp;
                bestTarget.bot.armor = resDmg.armor;
                bestTarget.bot.hitFlashTimer = 0.08;
                if (bestTarget.bot.hp <= 0) {
                  bot.kills += 1;
                  bot.credits = clampCredits(bot.credits + ECONOMY_RULES.killBonus);
                  this.registerBotKill(bestTarget.bot, bot.name, bot.team, bot.primaryWeapon, isHeadshot, bestTarget.dist, resDmg.dealt, false);
                }
              }
            }
          }
        } else {
          // Seguir rota pelos corredores até o objetivo ou Núcleo plantado
          const route = this.botRoutes.get(bot.id) ?? [];
          let idx = this.botRouteIdx.get(bot.id) ?? 0;
          let gx = this.nucleusPlanted ? this.nucleusX : bot.waypointX;
          let gz = this.nucleusPlanted ? this.nucleusZ : bot.waypointZ;

          if (!this.nucleusPlanted && route.length > 0) {
            gx = route[Math.min(idx, route.length - 1)].x;
            gz = route[Math.min(idx, route.length - 1)].z;
          }

          const dx = gx - bot.x;
          const dz = gz - bot.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 2.2 && !this.nucleusPlanted && idx < route.length - 1) {
            idx += 1;
            this.botRouteIdx.set(bot.id, idx);
            bot.waypointX = route[idx].x;
            bot.waypointZ = route[idx].z;
          } else if (dist > 1.5) {
            bot.yaw = Math.atan2(dx, dz);
            const prevX = bot.x;
            const prevZ = bot.z;
            const res = resolvePlayerCollisions(bot.x + (dx / dist) * speed * dt, bot.z + (dz / dist) * speed * dt, PLAYER_RADIUS, 1.75, [...MAP_BLOCKS, this.currentCraneBlock]);
            const moved = Math.hypot(res.x - prevX, res.z - prevZ);
            if (moved < speed * dt * 0.28) {
              // Desvio lateral anti-travamento em quinas/paredes
              const perpX = (-dz / dist) * bot.strafeDir * speed * 0.9 * dt;
              const perpZ = (dx / dist) * bot.strafeDir * speed * 0.9 * dt;
              const slide = resolvePlayerCollisions(bot.x + perpX, bot.z + perpZ, PLAYER_RADIUS, 1.75, [...MAP_BLOCKS, this.currentCraneBlock]);
              bot.x = slide.x;
              bot.z = slide.z;
            } else {
              bot.x = res.x;
              bot.z = res.z;
            }
            moving = true;
          }
        }
      }

      // Animação articulada de caminhada
      if (moving) bot.walkPhase += dt * 10.5;
      else bot.walkPhase = THREE.MathUtils.damp(bot.walkPhase, 0, 8, dt);
      const stride = moving ? Math.sin(bot.walkPhase) * 0.56 : 0;
      rig.leftLegPivot.rotation.x = stride;
      rig.rightLegPivot.rotation.x = -stride;

      rig.group.position.set(bot.x, 0, bot.z);
      rig.group.rotation.set(0, bot.yaw, 0);
      rig.hpBarFill.scale.x = Math.max(0.01, bot.hp / bot.maxHp);
      rig.armorBarFill.visible = bot.armor > 0;
      if (bot.armor > 0) rig.armorBarFill.scale.x = Math.max(0.01, bot.armor / 50);
    }
  }

  private updateTitleCamera(t: number): void {
    this.viewmodelHolder.visible = false;
    if (this.mode === 'agent_select') {
      // Palco centralizado como na tela de seleção de agente
      this.camera.position.set(-2.0, 1.54, 29.85);
      this.camera.lookAt(-2.0, 1.24, 26.0);
    } else {
      // Menu principal: agente em destaque hero 3/4 à direita do texto
      this.camera.position.set(-3.15, 1.66, 29.9);
      this.camera.lookAt(-2.58, 1.28, 26.0);
    }
    if (this.showcaseRig) {
      this.showcaseRig.group.rotation.y = -0.22 + Math.sin(t * 0.55) * 0.34;
      this.showcaseRig.weaponPivot.rotation.set(0.28, -0.32, 0.08);
    }
  }

  private updateEffects(dt: number): void {
    if (this.muzzleFlashTimer > 0) {
      this.muzzleFlashTimer -= dt;
      if (this.muzzleFlashTimer <= 0) {
        this.muzzleFlashMesh.visible = false;
        this.muzzleLight.intensity = 0;
      }
    }
    for (const tr of this.tracers) {
      if (tr.life > 0) {
        tr.life -= dt;
        (tr.line.material as THREE.LineBasicMaterial).opacity = Math.max(0, tr.life / tr.maxLife);
      }
    }
    let anyDirty = false;
    for (let i = 0; i < this.sparks.length; i++) {
      const s = this.sparks[i];
      if (!s.active) continue;
      anyDirty = true;
      s.life -= dt;
      if (s.life <= 0) {
        s.active = false;
        _mat4.makeTranslation(0, -100, 0);
        this.sparkMesh.setMatrixAt(i, _mat4);
      } else {
        s.vel.y -= 14 * dt;
        s.pos.addScaledVector(s.vel, dt);
        const k = (s.life / s.maxLife) * s.size;
        _mat4.compose(s.pos, _quat.identity(), _scale.set(k, k, k));
        this.sparkMesh.setMatrixAt(i, _mat4);
      }
    }
    if (anyDirty) this.sparkMesh.instanceMatrix.needsUpdate = true;

    if (this.pingBeacon.visible) {
      const p = 1 + Math.sin(this.worldTime * 5.0) * 0.18;
      this.pingRing.scale.set(p, p, 1);
    }
  }

  private emitHud(): void {
    const def = WEAPONS[this.currentWeaponId];
    const stock = this.ammoMap[this.currentWeaponId];
    const agent = AGENTS[this.selectedAgentId];

    let activePing: HudSnapshot['activePing'] = null;
    if (this.ping) {
      _v2.set(this.ping.x, 2.2, this.ping.z);
      const dist = Math.round(_v2.distanceTo(this.camera.position));
      _v3.copy(_v2).project(this.camera);
      activePing = {
        x: this.ping.x,
        z: this.ping.z,
        label: this.ping.label,
        screenX: (_v3.x * 0.5 + 0.5) * this.viewWidth,
        screenY: (-_v3.y * 0.5 + 0.5) * this.viewHeight,
        visible: _v3.z >= -1 && _v3.z <= 1,
        distance: dist,
      };
    }

    const roster: HudRosterEntry[] = [
      {
        id: 'player',
        name: 'Você',
        agentId: this.selectedAgentId,
        team: 'ally',
        alive: this.playerAlive,
        hp: Math.round(this.hp),
        armor: Math.round(this.armor),
        credits: this.credits,
        primaryWeapon: this.ownedPrimary ?? this.ownedSecondary,
        secondaryWeapon: this.ownedSecondary,
        kills: this.kills,
        deaths: this.deaths,
        isPlayer: true,
      },
      ...this.bots.map((b) => ({
        id: b.id,
        name: b.name,
        agentId: b.agentId,
        team: b.team,
        alive: b.alive,
        hp: Math.round(b.hp),
        armor: Math.round(b.armor),
        credits: b.credits,
        primaryWeapon: b.primaryWeapon,
        secondaryWeapon: b.secondaryWeapon,
        kills: b.kills,
        deaths: b.deaths,
      })),
    ];

    const enemyBots = this.bots.filter((b) => b.team === 'enemy');

    this.onHudUpdate({
      hp: Math.round(this.hp),
      maxHp: 100,
      armor: Math.round(this.armor),
      maxArmor: this.maxArmor,
      playerAlive: this.playerAlive,
      agentId: this.selectedAgentId,
      weaponId: this.currentWeaponId,
      slot: def.slot,
      ammo: stock.mag,
      magSize: def.magSize,
      reserve: stock.reserve,
      isReloading: this.reloadTimer > 0,
      reloadProgress: this.reloadTotal > 0 ? 1 - this.reloadTimer / this.reloadTotal : 0,
      isInspecting: this.inspectTimer > 0,
      isScoped: this.isScoped,
      isCrouching: this.isCrouching(),
      isWalking: this.isWalking(),
      isAirborne: !this.grounded,
      spreadDeg: this.settings.crosshair.dynamic
        ? calculateSpreadDeg(def, {
            speed: this.moveSpeed,
            crouching: this.isCrouching(),
            walking: this.isWalking(),
            airborne: !this.grounded,
            scoped: this.isScoped,
            recoilBloomDeg: this.recoilBloomDeg,
          })
        : 0,
      moveSpeed: this.moveSpeed,
      regionName: getRegionName(this.playerX, this.playerZ),
      sessionSeconds: this.sessionSeconds,
      roundNumber: this.roundNumber,
      roundPhase: this.roundPhase,
      roundTimer: this.roundPhase === 'planted' ? this.nucleusTimer : this.roundTimer,
      playerSide: this.playerSide,
      allyRounds: this.allyRounds,
      enemyRounds: this.enemyRounds,
      credits: this.credits,
      minNextRoundCredits: getMinimumNextRoundCredits(this.credits, this.lossStreak),
      lossStreak: this.lossStreak,
      roundWinner: this.roundWinner,
      roundReason: this.roundReason,
      matchWinner: this.matchWinner,
      nucleusPlanted: this.nucleusPlanted,
      nucleusSite: this.nucleusSite,
      nucleusX: this.nucleusX,
      nucleusZ: this.nucleusZ,
      nucleusTimer: this.nucleusTimer,
      interactPrompt: this.interactPrompt,
      interactProgress: this.interactProgress,
      abilities: {
        C: { ...this.abilities.C },
        Q: { ...this.abilities.Q },
        E: { ...this.abilities.E },
        X: { ...this.abilities.X },
      },
      ultPoints: this.ultPoints,
      ultRequired: agent.abilities.X.ultPoints ?? 6,
      activeBuffLabel:
        this.solarArmorTimer > 0
          ? `Armadura Solar · ${Math.ceil(this.solarArmorTimer)}s`
          : this.ghostBuffTimer > 0
            ? `Passo Fantasma · ${Math.ceil(this.ghostBuffTimer)}s`
            : null,
      kills: this.kills,
      deaths: this.deaths,
      headshots: this.headshots,
      shotsFired: this.shotsFired,
      shotsHit: this.shotsHit,
      roundKillStreak: this.roundKillStreak,
      targetsAlive: enemyBots.filter((b) => b.alive).length,
      targetsTotal: enemyBots.length,
      muted: this.settings.muted,
      pointerLocked: this.pointerLocked,
      damageFlash: this.damageFlash,
      hitMarker: this.hitMarker ? { kind: this.hitMarker.kind, alpha: Math.max(0, this.hitMarker.timer / this.hitMarker.maxTimer) } : null,
      killBanner: this.killBanner
        ? {
            id: this.killBanner.id,
            victimName: this.killBanner.victimName,
            headshot: this.killBanner.headshot,
            streak: this.killBanner.streak,
            weaponName: this.killBanner.weaponName,
            alpha: this.killBanner.alpha,
            scale: this.killBanner.scale,
          }
        : null,
      playerX: this.playerX,
      playerZ: this.playerZ,
      playerYaw: this.playerYaw,
      craneX: this.currentCraneBlock.x,
      craneZ: this.currentCraneBlock.z,
      minimapUnits: this.bots.map((b) => ({ id: b.id, x: b.x, z: b.z, alive: b.alive, team: b.team, revealed: b.revealedTimer > 0 })),
      roster,
      activePing,
      killFeed: [...this.killFeed],
      ownedPrimary: this.ownedPrimary,
      ownedSecondary: this.ownedSecondary,
      buyMenuQuickCall: this.buyMenuQuickCall,
    });
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    if (!sync) {
      this.rafId = window.setTimeout(cb, 80);
      return;
    }
    const poll = () => {
      if (this.disposed) {
        gl.deleteSync(sync);
        return;
      }
      if (gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.UNSIGNALED) {
        this.rafId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        this.rafId = window.setTimeout(cb, 80);
      }
    };
    this.rafId = window.setTimeout(poll, 5);
  }

  private startLoop(): void {
    const tick = () => {
      if (this.disposed) return;
      const now = performance.now();
      const dt = Math.min(Math.max((now - this.lastPerfNow) / 1000, 0.001), 0.05);
      this.lastPerfNow = now;
      this.updateSimulation(dt);
      this.renderer.render(this.scene, this.camera);
      if (this.isSoftwareGl) this.afterDraw(tick);
      else this.rafId = requestAnimationFrame(tick);
    };
    tick();
  }

  private handleResize(): void {
    const rect = this.mountEl.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width || window.innerWidth));
    const h = Math.max(200, Math.round(rect.height || window.innerHeight));
    if (w === this.viewWidth && h === this.viewHeight) return;
    this.viewWidth = w;
    this.viewHeight = h;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.mode === 'title') {
      if (e.code === 'Enter') {
        e.preventDefault();
        this.setMode('playing', true);
      }
      return;
    }
    if (e.code === 'Escape' || e.code === 'KeyP') {
      e.preventDefault();
      this.onPauseRequest();
      return;
    }
    if (e.code === 'KeyB') {
      e.preventDefault();
      this.onBuyMenuToggle();
      return;
    }
    if (this.mode !== 'playing') return;

    this.keys.add(e.code);
    if (e.code === 'Space') { e.preventDefault(); this.jumpBufferTimer = 0.12; }
    else if (e.code === 'KeyR') this.startReload();
    else if (e.code === 'KeyC') this.triggerAbility('C');
    else if (e.code === 'KeyQ') this.triggerAbility('Q');
    else if (e.code === 'KeyE') this.triggerAbility('E');
    else if (e.code === 'KeyX') this.triggerAbility('X');
    else if (e.code === 'Digit1') this.switchSlot('primary');
    else if (e.code === 'Digit2') this.switchSlot('secondary');
    else if (e.code === 'Digit3') this.switchSlot('melee');
    else if (e.code === 'KeyZ') this.placePing();
    else if (e.code === 'F4') this.skipBuyPhase();
    else if (e.code === 'KeyM') this.setSettings({ ...this.settings, muted: !this.settings.muted });
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private onMouseMove = (e: MouseEvent): void => {
    if (this.mode !== 'playing') return;
    const sens = this.settings.sensitivity * (this.isScoped ? 0.45 : 1) * 0.0022;
    if (this.pointerLocked) {
      this.playerYaw -= e.movementX * sens;
      this.playerPitch = THREE.MathUtils.clamp(this.playerPitch - e.movementY * sens, -1.4, 1.4);
    } else if (this.isDraggingLook) {
      const dx = e.clientX - this.lastDragX;
      const dy = e.clientY - this.lastDragY;
      this.lastDragX = e.clientX;
      this.lastDragY = e.clientY;
      this.playerYaw -= dx * sens * 1.4;
      this.playerPitch = THREE.MathUtils.clamp(this.playerPitch - dy * sens * 1.4, -1.4, 1.4);
    }
  };

  private onMouseDown = (e: MouseEvent): void => {
    if (this.mode !== 'playing') return;
    this.audio.unlock();
    if (e.button === 0) {
      this.mouseHeld = true;
      this.triggerJustPressed = true;
      if (!this.pointerLocked) {
        this.isDraggingLook = true;
        this.lastDragX = e.clientX;
        this.lastDragY = e.clientY;
        if (!this.isSoftwareGl) this.requestPointerLock();
      }
    } else if (e.button === 1) {
      e.preventDefault();
      this.placePing();
    } else if (e.button === 2) {
      if (WEAPONS[this.currentWeaponId].scopeFov) {
        this.isScoped = !this.isScoped;
        this.audio.playEquip();
        this.emitHud();
      }
    }
  };

  private onMouseUp = (e: MouseEvent): void => {
    if (e.button === 0) {
      this.mouseHeld = false;
      this.isDraggingLook = false;
    }
  };

  private onContextMenu = (e: MouseEvent): void => {
    if (this.mode === 'playing') e.preventDefault();
  };

  private onWheel = (e: WheelEvent): void => {
    if (this.mode !== 'playing') return;
    const order: WeaponSlot[] = ['primary', 'secondary', 'melee'];
    const curSlot = WEAPONS[this.currentWeaponId].slot;
    const nextIdx = (order.indexOf(curSlot) + (e.deltaY > 0 ? 1 : order.length - 1)) % order.length;
    this.switchSlot(order[nextIdx]);
  };

  private onPointerLockChange = (): void => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.emitHud();
  };

  private onBlur = (): void => {
    this.keys.clear();
    this.mouseHeld = false;
    this.isDraggingLook = false;
  };

  private onContextLost = (e: Event): void => {
    e.preventDefault();
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    document.addEventListener('visibilitychange', this.onBlur);
    document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('mouseup', this.onMouseUp);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    const canvas = this.renderer.domElement;
    canvas.addEventListener('mousedown', this.onMouseDown);
    canvas.addEventListener('contextmenu', this.onContextMenu);
    canvas.addEventListener('wheel', this.onWheel, { passive: true });
    canvas.addEventListener('webglcontextlost', this.onContextLost);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    clearTimeout(this.rafId);
    this.resizeObserver.disconnect();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    document.removeEventListener('visibilitychange', this.onBlur);
    document.removeEventListener('mousemove', this.onMouseMove);
    document.removeEventListener('mouseup', this.onMouseUp);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('mousedown', this.onMouseDown);
    canvas.removeEventListener('contextmenu', this.onContextMenu);
    canvas.removeEventListener('wheel', this.onWheel);
    canvas.removeEventListener('webglcontextlost', this.onContextLost);
    this.audio.dispose();
    this.textures.dispose();
    this.renderer.dispose();
  }
}
