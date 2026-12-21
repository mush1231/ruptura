import { MAP_BOUNDS, MAP_REGIONS } from './mapPortoVelho';
import type { AabbBlock, HitZone, RecoilStep, WeaponDef } from './types';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/**
 * Calcula dano considerando distância e zona de impacto (cabeça, tronco, pernas).
 */
export function calculateWeaponDamage(
  weapon: WeaponDef,
  distanceMeters: number,
  zone: HitZone,
): number {
  const dist = Math.max(0, distanceMeters);
  const range =
    weapon.damageRanges.find((r) => dist <= r.maxMeters) ??
    weapon.damageRanges[weapon.damageRanges.length - 1];
  return range[zone];
}

/**
 * Aplica dano ao colete e vida seguindo a regra de absorção (66% absorvido pelo colete até zerar).
 */
export function applyDamageWithArmor(
  hp: number,
  armor: number,
  rawDamage: number,
): { hp: number; armor: number; dealt: number } {
  const dmg = Math.max(0, Math.round(rawDamage));
  const armorAbsorb = Math.min(armor, Math.round(dmg * 0.66));
  const hpDmg = dmg - armorAbsorb;
  return {
    hp: Math.max(0, hp - hpDmg),
    armor: Math.max(0, armor - armorAbsorb),
    dealt: dmg,
  };
}

/**
 * Imprecisão dinâmica em graus: parado é preciso, correndo é impreciso, no ar é muito impreciso.
 */
export function calculateSpreadDeg(
  weapon: WeaponDef,
  state: {
    speed: number;
    crouching: boolean;
    walking: boolean;
    airborne: boolean;
    scoped: boolean;
    recoilBloomDeg?: number;
  },
): number {
  let base = weapon.spread.stand;
  if (state.airborne) {
    base = weapon.spread.air;
  } else if (state.speed > 4.2) {
    base = weapon.spread.run;
  } else if (state.speed > 0.6) {
    base = state.walking ? weapon.spread.walk * 0.55 : weapon.spread.walk;
  } else if (state.crouching) {
    base = weapon.spread.crouch;
  }

  if (state.scoped && weapon.spread.adsBonus !== undefined) {
    base *= weapon.spread.adsBonus;
  }

  return Math.max(0, base + (state.recoilBloomDeg ?? 0));
}

/**
 * Retorna o passo do padrão de recuo aprendível para o tiro atual da rajada.
 */
export function getRecoilAtShot(weapon: WeaponDef, shotIndex: number): RecoilStep {
  const pattern = weapon.recoilPattern;
  if (pattern.length === 0) return { pitch: 0, yaw: 0 };
  const idx = Math.max(0, Math.min(shotIndex, pattern.length - 1));
  return pattern[idx];
}

/**
 * Resolve colisão cilíndrica/AABB simplificada no plano XZ para manter movimento fluido e sem travar.
 */
export function resolvePlayerCollisions(
  x: number,
  z: number,
  radius: number,
  playerHeight: number,
  blocks: AabbBlock[],
): { x: number; z: number } {
  let rx = Math.max(MAP_BOUNDS.minX + radius + 0.8, Math.min(MAP_BOUNDS.maxX - radius - 0.8, x));
  let rz = Math.max(MAP_BOUNDS.minZ + radius + 0.8, Math.min(MAP_BOUNDS.maxZ - radius - 0.8, z));

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      if (!b.collides) continue;
      const bMinY = b.y - b.h * 0.5;
      if (bMinY >= playerHeight) continue;

      const minX = b.x - b.w * 0.5;
      const maxX = b.x + b.w * 0.5;
      const minZ = b.z - b.d * 0.5;
      const maxZ = b.z + b.d * 0.5;

      const closestX = Math.max(minX, Math.min(maxX, rx));
      const closestZ = Math.max(minZ, Math.min(maxZ, rz));
      const dx = rx - closestX;
      const dz = rz - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = radius - dist;
          rx += (dx / dist) * push;
          rz += (dz / dist) * push;
        } else {
          // Empurra pelo eixo de menor penetração se estiver dentro do bloco
          const penLeft = Math.abs(rx - minX);
          const penRight = Math.abs(maxX - rx);
          const penTop = Math.abs(rz - minZ);
          const penBottom = Math.abs(maxZ - rz);
          const m = Math.min(penLeft, penRight, penTop, penBottom);
          if (m === penLeft) rx = minX - radius;
          else if (m === penRight) rx = maxX + radius;
          else if (m === penTop) rz = minZ - radius;
          else rz = maxZ + radius;
        }
      }
    }
  }

  rx = Math.max(MAP_BOUNDS.minX + radius + 0.76, Math.min(MAP_BOUNDS.maxX - radius - 0.76, rx));
  rz = Math.max(MAP_BOUNDS.minZ + radius + 0.76, Math.min(MAP_BOUNDS.maxZ - radius - 0.76, rz));
  return { x: rx, z: rz };
}

/**
 * Interseção raio vs AABB (slab method) retornando distância positiva ou null.
 */
export function rayIntersectAabb(
  origin: Vec3,
  dir: Vec3,
  min: Vec3,
  max: Vec3,
): number | null {
  let tmin = -Infinity;
  let tmax = Infinity;

  const axes: Array<'x' | 'y' | 'z'> = ['x', 'y', 'z'];
  for (const axis of axes) {
    const o = origin[axis];
    const d = dir[axis];
    const mn = min[axis];
    const mx = max[axis];
    if (Math.abs(d) < 1e-8) {
      if (o < mn || o > mx) return null;
    } else {
      let t1 = (mn - o) / d;
      let t2 = (mx - o) / d;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }
  }

  if (tmax < 0) return null;
  return tmin >= 0 ? tmin : tmax;
}

/**
 * Converte posição de mundo (x, z) em coordenadas [0..1] para o minimapa circular.
 */
export function worldToMinimap(x: number, z: number): { u: number; v: number } {
  const spanX = MAP_BOUNDS.maxX - MAP_BOUNDS.minX;
  const spanZ = MAP_BOUNDS.maxZ - MAP_BOUNDS.minZ;
  return {
    u: (x - MAP_BOUNDS.minX) / spanX,
    v: (z - MAP_BOUNDS.minZ) / spanZ,
  };
}

/**
 * Determina o nome da região do mapa Porto Velho para exibição no minimapa.
 */
export function getRegionName(x: number, z: number): string {
  for (let i = 0; i < MAP_REGIONS.length; i++) {
    const r = MAP_REGIONS[i];
    if (
      r.minX !== undefined &&
      r.maxX !== undefined &&
      r.minZ !== undefined &&
      r.maxZ !== undefined &&
      x >= r.minX &&
      x <= r.maxX &&
      z >= r.minZ &&
      z <= r.maxZ
    ) {
      return r.name;
    }
  }
  return 'Porto Velho';
}
