import type { AabbBlock, MapRegion, TargetSpawn } from './types';

/**
 * Mapa tático fechado em 3 rotas: PORTO VELHO (v2)
 * Inspirado em arquitetura fechada de corredores, gargalos e conectores múltiplos,
 * impedindo contato visual imediato dos spawns no início da rodada.
 * Coordenadas em metros, eixo Y para cima, Z negativo = norte (Defensores).
 */
export const MAP_BOUNDS = {
  minX: -34,
  maxX: 34,
  minZ: -34,
  maxZ: 34,
};

export const PLAYER_SPAWN = {
  x: -2,
  z: 27,
  yaw: 0,
};

export const ATTACK_SPAWNS = [
  { x: -10, z: 27 },
  { x: -6, z: 27 },
  { x: -2, z: 27 },
  { x: 2, z: 27 },
  { x: 6, z: 27 },
];

export const DEFEND_SPAWNS = [
  { x: -8, z: -26.5 },
  { x: -4, z: -26.5 },
  { x: 0, z: -26.5 },
  { x: 4, z: -26.5 },
  { x: 8, z: -26.5 },
];

export const SITE_A_CENTER = { x: 23, z: -8, radius: 6.2 };
export const SITE_B_CENTER = { x: -21, z: -9, radius: 6.2 };

export const CRANE_CONFIG = {
  id: 'crane-mid',
  baseX: -4,
  z: 5.5,
  w: 3.4,
  h: 2.2,
  d: 2.0,
  rangeX: 3.2,
  speed: 0.48,
};

export interface BuyBarrierDef {
  x: number;
  z: number;
  w: number;
  d: number;
  side: 'attack' | 'defend';
}

export const BUY_BARRIERS: BuyBarrierDef[] = [
  // Barreiras azuis (Atacantes) fechando saídas dos saguões e Meio Alto
  { x: -20.5, z: 12.2, w: 7.2, d: 0.3, side: 'attack' },
  { x: -12.6, z: 10.6, w: 0.3, d: 4.8, side: 'attack' },
  { x: 1.5, z: 15.0, w: 6.0, d: 0.3, side: 'attack' },
  { x: 16.5, z: 10.2, w: 7.0, d: 0.3, side: 'attack' },
  // Barreiras âmbar/vermelhas (Defensores) nas entradas de B, Meio, Bosque A e Corredor A
  { x: -20.5, z: 0.6, w: 7.4, d: 0.3, side: 'defend' },
  { x: -2.0, z: -2.4, w: 6.4, d: 0.3, side: 'defend' },
  { x: 11.2, z: -1.8, w: 5.4, d: 0.3, side: 'defend' },
  { x: 21.8, z: 1.4, w: 6.4, d: 0.3, side: 'defend' },
];

export const MAP_REGIONS: MapRegion[] = [
  { id: 'spawn-atk', name: 'Spawn Atacantes', x: -2, z: 27, radius: 11, minX: -16, maxX: 14, minZ: 21, maxZ: 33 },
  { id: 'saguao-b', name: 'Saguão B', x: -21, z: 18, radius: 8, minX: -30, maxX: -13, minZ: 12, maxZ: 26 },
  { id: 'corredor-b', name: 'Corredor B', x: -21, z: 6, radius: 7, minX: -27, maxX: -15, minZ: 0, maxZ: 12 },
  { id: 'ponto-b', name: 'Ponto B', x: -21, z: -9, radius: 9, minX: -28, maxX: -13, minZ: -18, maxZ: 0 },
  { id: 'casa-barco', name: 'Casa do Barco', x: -30.5, z: -8, radius: 4, minX: -33.5, maxX: -28, minZ: -14, maxZ: -2 },
  { id: 'ligacao-b', name: 'Ligação B', x: -12.5, z: 10.5, radius: 4, minX: -15, maxX: -10, minZ: 6, maxZ: 14 },
  { id: 'meio-alto', name: 'Meio Alto', x: 1, z: 17.5, radius: 5, minX: -5, maxX: 8, minZ: 14, maxZ: 21 },
  { id: 'patio-central', name: 'Pátio Central', x: -4, z: 7, radius: 7, minX: -10, maxX: 2, minZ: 1, maxZ: 14 },
  { id: 'passarela', name: 'Passarela Meio', x: 4.5, z: 7, radius: 6, minX: 2, maxX: 8, minZ: 0, maxZ: 14 },
  { id: 'nicho-meio', name: 'Nicho Meio', x: 8.5, z: 0.5, radius: 4, minX: 4, maxX: 13, minZ: -2, maxZ: 4 },
  { id: 'mercado', name: 'Mercado', x: -9.5, z: -9, radius: 6, minX: -13, maxX: -6, minZ: -15, maxZ: -3 },
  { id: 'praca-central', name: 'Praça Central', x: -2, z: -9, radius: 7, minX: -6, maxX: 5, minZ: -17, maxZ: -2 },
  { id: 'bosque-a', name: 'Bosque A', x: 11, z: -6, radius: 5, minX: 7, maxX: 15, minZ: -10, maxZ: -2 },
  { id: 'jardim-a', name: 'Jardim A', x: 11, z: -14, radius: 5, minX: 7, maxX: 15, minZ: -19, maxZ: -10 },
  { id: 'saguao-a', name: 'Saguão A', x: 17, z: 16, radius: 7, minX: 9, maxX: 26, minZ: 10, maxZ: 23 },
  { id: 'corredor-a', name: 'Corredor A', x: 20, z: 5.5, radius: 7, minX: 13, maxX: 26, minZ: 1, maxZ: 10 },
  { id: 'adega-a', name: 'Adega A', x: 28.5, z: 5, radius: 4, minX: 26, maxX: 33, minZ: 1, maxZ: 9 },
  { id: 'ponto-a', name: 'Ponto A', x: 23, z: -8, radius: 9, minX: 15, maxX: 32, minZ: -16, maxZ: 1 },
  { id: 'viga-a', name: 'Viga A', x: 22, z: -18.5, radius: 7, minX: 15, maxX: 31, minZ: -22, maxZ: -16 },
  { id: 'spawn-def', name: 'Spawn Defensores', x: 0, z: -26.5, radius: 11, minX: -14, maxX: 14, minZ: -33, maxZ: -20 },
];

export const MAP_BLOCKS: AabbBlock[] = [
  // === PAREDES PERIMETRAIS ALTAS (5.8m) ===
  { id: 'wall-south', x: 0, y: 2.9, z: 34, w: 69.5, h: 5.8, d: 1.5, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'wall-north', x: 0, y: 2.9, z: -34, w: 69.5, h: 5.8, d: 1.5, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'wall-west', x: -34, y: 2.9, z: 0, w: 1.5, h: 5.8, d: 69.5, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'wall-east', x: 34, y: 2.9, z: 0, w: 1.5, h: 5.8, d: 69.5, kind: 'wall', collides: true, blocksBullets: true },

  // === PISOS DOS PONTOS DE PLANTIO A E B ===
  { id: 'site-a-pad', x: 23, y: 0.04, z: -8, w: 11.5, h: 0.08, d: 11.5, kind: 'siteA', collides: false, blocksBullets: false, label: 'A' },
  { id: 'site-b-pad', x: -21, y: 0.04, z: -9, w: 11.5, h: 0.08, d: 11.5, kind: 'siteB', collides: false, blocksBullets: false, label: 'B' },

  // === DIVISÓRIA SUL: SPAWN ATACANTES -> CORREDORES (bloqueia visão reta ao Meio) ===
  { id: 'atk-baffle-w', x: -10.5, y: 2.9, z: 21.0, w: 10.2, h: 5.8, d: 1.4, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'atk-baffle-e', x: 8.2, y: 2.9, z: 21.0, w: 6.4, h: 5.8, d: 1.4, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'atk-baffle-mid', x: -1.8, y: 2.9, z: 14.5, w: 4.8, h: 5.8, d: 1.4, kind: 'wall', collides: true, blocksBullets: true },

  // === ALA OESTE: SAGUÃO B / CORREDOR B / PONTO B / CASA DO BARCO ===
  // Parede oeste fechando Saguão e Corredor B
  { id: 'b-outer-sw', x: -29.8, y: 2.9, z: 20.5, w: 1.4, h: 5.8, d: 18.0, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'b-funnel-l', x: -29.0, y: 2.9, z: 6.2, w: 8.8, h: 5.8, d: 1.4, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'b-lane-w', x: -25.4, y: 2.9, z: 6.0, w: 1.4, h: 5.8, d: 12.6, kind: 'wall', collides: true, blocksBullets: true },
  // Parede leste do Saguão B com vão para Ligação B (z: 8.2..13.0)
  { id: 'b-lobby-e-s', x: -12.6, y: 2.9, z: 17.5, w: 1.4, h: 5.8, d: 8.8, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'b-lane-e', x: -14.8, y: 2.9, z: 4.2, w: 1.4, h: 5.8, d: 8.4, kind: 'wall', collides: true, blocksBullets: true },
  // Gargalo / arco entrada do Ponto B (vão x: -24.0..-16.8)
  { id: 'b-entry-w', x: -28.8, y: 2.9, z: 0.4, w: 9.2, h: 5.8, d: 1.5, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'b-entry-e', x: -14.6, y: 2.9, z: 0.4, w: 4.4, h: 5.8, d: 1.5, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'b-entry-arch', x: -20.5, y: 4.9, z: 0.4, w: 7.4, h: 1.8, d: 1.6, kind: 'arch', collides: false, blocksBullets: true },
  // Casa do Barco (alcove oeste do Ponto B)
  { id: 'b-boathouse-n', x: -31.0, y: 2.9, z: -13.5, w: 5.2, h: 5.8, d: 1.3, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'b-boathouse-s', x: -31.0, y: 2.9, z: -2.5, w: 5.2, h: 5.8, d: 1.3, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'b-boathouse-div', x: -28.6, y: 2.9, z: -11.4, w: 1.2, h: 5.8, d: 4.2, kind: 'wall', collides: true, blocksBullets: true },
  // Coberturas do Ponto B
  { id: 'b-site-box-1', x: -20.8, y: 1.15, z: -8.6, w: 3.0, h: 2.3, d: 2.4, kind: 'crate', collides: true, blocksBullets: true },
  { id: 'b-site-box-2', x: -24.5, y: 0.72, z: -6.2, w: 2.2, h: 1.44, d: 2.0, kind: 'cover', collides: true, blocksBullets: true },
  { id: 'b-site-back', x: -23.5, y: 0.95, z: -15.2, w: 4.0, h: 1.9, d: 1.5, kind: 'cover', collides: true, blocksBullets: true },
  // Parede separando Ponto B de Mercado / Spawn Defensores (vãos: Mercado z=-11..-6.5, Def Norte x=-18..-12.5)
  { id: 'b-east-n', x: -13.2, y: 2.9, z: -15.2, w: 1.4, h: 5.8, d: 7.4, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'b-east-s', x: -13.2, y: 2.9, z: -3.2, w: 1.4, h: 5.8, d: 6.4, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'b-north-w', x: -26.2, y: 2.9, z: -18.5, w: 14.8, h: 5.8, d: 1.5, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'b-north-e', x: -9.8, y: 2.9, z: -18.5, w: 5.4, h: 5.8, d: 1.5, kind: 'wall', collides: true, blocksBullets: true },

  // === CENTRO: PÁTIO CENTRAL / PASSARELA / MEIO BAIXO / PRAÇA / MERCADO ===
  // Parede entre Pátio e Passarela (evita campo aberto largo)
  { id: 'mid-pillar-c', x: -4.2, y: 1.15, z: 10.2, w: 2.4, h: 2.3, d: 2.0, kind: 'crate', collides: true, blocksBullets: true },
  { id: 'mid-wall-w', x: -8.6, y: 2.9, z: -2.4, w: 7.2, h: 5.8, d: 1.4, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'mid-wall-e', x: 3.4, y: 2.9, z: -2.4, w: 5.2, h: 5.8, d: 1.4, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'mid-rail', x: CRANE_CONFIG.baseX, y: 0.06, z: CRANE_CONFIG.z, w: 8.8, h: 0.12, d: 0.9, kind: 'rail', collides: false, blocksBullets: false },
  // Parede oeste do Mercado / Praça com vão p/ Ponto B
  { id: 'mkt-crate', x: -9.2, y: 0.88, z: -11.6, w: 2.4, h: 1.76, d: 2.0, kind: 'crate', collides: true, blocksBullets: true },
  { id: 'mkt-div-e', x: -5.8, y: 2.9, z: -13.5, w: 1.3, h: 5.8, d: 5.6, kind: 'wall', collides: true, blocksBullets: true },
  // Parede entre Praça Central e Spawn Defensores (em formato L para bloquear tiro direto)
  { id: 'def-mid-screen', x: -1.5, y: 2.9, z: -19.2, w: 6.8, h: 5.8, d: 1.4, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'def-mid-crate', x: 4.5, y: 0.95, z: -21.8, w: 3.2, h: 1.9, d: 1.6, kind: 'crate', collides: true, blocksBullets: true },
  { id: 'def-back-div-w', x: -13.5, y: 2.9, z: -26.5, w: 1.4, h: 5.8, d: 7.5, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'def-back-div-e', x: 13.5, y: 2.9, z: -26.5, w: 1.4, h: 5.8, d: 7.5, kind: 'wall', collides: true, blocksBullets: true },

  // === PASSARELA MEIO / NICHO / BOSQUE A / JARDIM A ===
  { id: 'catwalk-div', x: 7.8, y: 2.9, z: 7.8, w: 1.4, h: 5.8, d: 11.4, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'catwalk-cover', x: 2.6, y: 0.95, z: 6.2, w: 2.2, h: 1.9, d: 1.8, kind: 'cover', collides: true, blocksBullets: true },
  { id: 'bosque-w-wall', x: 6.2, y: 2.9, z: -9.8, w: 1.4, h: 5.8, d: 14.5, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'bosque-e-wall-n', x: 14.8, y: 2.9, z: -13.4, w: 1.4, h: 5.8, d: 7.4, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'bosque-e-wall-s', x: 14.8, y: 2.9, z: -1.6, w: 1.4, h: 5.8, d: 5.2, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'bosque-crate', x: 10.6, y: 0.88, z: -6.8, w: 2.4, h: 1.76, d: 2.2, kind: 'crate', collides: true, blocksBullets: true },

  // === ALA LESTE: SAGUÃO A / CORREDOR A / ADEGA A / PONTO A / VIGA A ===
  { id: 'a-outer-se', x: 26.8, y: 2.9, z: 18.0, w: 1.4, h: 5.8, d: 14.5, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'a-lobby-south', x: 21.8, y: 2.9, z: 24.5, w: 10.5, h: 5.8, d: 1.4, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'a-lane-w', x: 12.6, y: 2.9, z: 6.0, w: 1.4, h: 5.8, d: 11.4, kind: 'wall', collides: true, blocksBullets: true },
  // Adega A (alcove leste antes do Ponto A)
  { id: 'a-wine-n', x: 29.8, y: 2.9, z: 1.2, w: 7.8, h: 5.8, d: 1.5, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'a-wine-s', x: 29.8, y: 2.9, z: 9.8, w: 7.8, h: 5.8, d: 1.5, kind: 'wall', collides: true, blocksBullets: true },
  // Gargalo / arco entrada do Ponto A (vão x: 18.6..25.0)
  { id: 'a-entry-w', x: 16.5, y: 2.9, z: 1.2, w: 4.2, h: 5.8, d: 1.5, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'a-entry-arch', x: 21.8, y: 4.9, z: 1.2, w: 6.6, h: 1.8, d: 1.6, kind: 'arch', collides: false, blocksBullets: true },
  // Coberturas do Ponto A
  { id: 'a-plant-box-1', x: 23.2, y: 1.15, z: -8.2, w: 2.8, h: 2.3, d: 2.8, kind: 'crate', collides: true, blocksBullets: true },
  { id: 'a-plant-box-2', x: 19.6, y: 0.72, z: -6.8, w: 2.2, h: 1.44, d: 2.0, kind: 'crate', collides: true, blocksBullets: true },
  { id: 'a-back-cover', x: 28.4, y: 0.98, z: -13.5, w: 3.6, h: 1.96, d: 1.8, kind: 'cover', collides: true, blocksBullets: true },
  // Viga A (parede norte do Ponto A com passagem p/ Spawn Defensores)
  { id: 'a-north-e', x: 29.8, y: 2.9, z: -16.8, w: 7.8, h: 5.8, d: 1.5, kind: 'wall', collides: true, blocksBullets: true },
  { id: 'a-north-w', x: 18.2, y: 2.9, z: -16.8, w: 5.4, h: 5.8, d: 1.5, kind: 'wall', collides: true, blocksBullets: true },
];

export const TARGET_SPAWNS: TargetSpawn[] = [
  { id: 'bot-a-1', name: 'Alvo Ponto A', x: 23.0, z: -11.5, region: 'Ponto A', patrolAxis: 'x', patrolRange: 3.0, patrolSpeed: 1.3, initialArmor: 50 },
  { id: 'bot-b-1', name: 'Alvo Ponto B', x: -21.0, z: -12.5, region: 'Ponto B', patrolAxis: 'x', patrolRange: 3.0, patrolSpeed: 1.3, initialArmor: 50 },
  { id: 'bot-mid', name: 'Alvo Praça', x: -2.0, z: -8.5, region: 'Praça Central', patrolAxis: 'x', patrolRange: 2.4, patrolSpeed: 1.4, initialArmor: 25 },
  { id: 'bot-mkt', name: 'Alvo Mercado', x: -9.5, z: -7.5, region: 'Mercado', patrolAxis: 'z', patrolRange: 2.2, patrolSpeed: 1.25, initialArmor: 25 },
  { id: 'bot-bosque', name: 'Alvo Bosque A', x: 11.0, z: -5.5, region: 'Bosque A', patrolAxis: 'z', patrolRange: 2.0, patrolSpeed: 1.2, initialArmor: 50 },
];

export function getCraneBlock(timeSec: number): AabbBlock {
  const offset = Math.sin(timeSec * CRANE_CONFIG.speed) * CRANE_CONFIG.rangeX;
  return {
    id: CRANE_CONFIG.id,
    x: CRANE_CONFIG.baseX + offset,
    y: CRANE_CONFIG.h / 2,
    z: CRANE_CONFIG.z,
    w: CRANE_CONFIG.w,
    h: CRANE_CONFIG.h,
    d: CRANE_CONFIG.d,
    kind: 'crane',
    collides: true,
    blocksBullets: true,
  };
}
