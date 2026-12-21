import test from 'node:test';
import assert from 'node:assert/strict';
import { WEAPON_LIST, WEAPONS } from './weapons';
import { MAP_BLOCKS, PLAYER_SPAWN, getCraneBlock } from './mapPortoVelho';
import {
  applyDamageWithArmor,
  calculateSpreadDeg,
  calculateWeaponDamage,
  getRecoilAtShot,
  getRegionName,
  rayIntersectAabb,
  resolvePlayerCollisions,
  worldToMinimap,
} from './rules';
import { COLORBLIND_PALETTES } from './palette';

test('todas as 12 armas e faca estão definidas com valores válidos', () => {
  assert.equal(WEAPON_LIST.length, 13);
  const expectedIds = [
    'pardal',
    'ferrao',
    'marreta',
    'zunido',
    'enxame',
    'coice',
    'trovao',
    'corisco',
    'sentenca',
    'agulha',
    'horizonte',
    'moenda',
    'faca',
  ];
  for (const id of expectedIds) {
    const w = WEAPONS[id as keyof typeof WEAPONS];
    assert.ok(w, `Arma ausente: ${id}`);
    assert.ok(w.fireRate > 0);
    assert.ok(w.damageRanges.length >= 1);
    assert.ok(w.recoilPattern.length >= 1);
  }
  assert.equal(WEAPONS.pardal.price, 0);
  assert.equal(WEAPONS.faca.price, 0);
});

test('dano por distância e zona de impacto respeitam queda de dano', () => {
  const coice = WEAPONS.coice;
  const closeBody = calculateWeaponDamage(coice, 5, 'body');
  const farBody = calculateWeaponDamage(coice, 25, 'body');
  assert.ok(closeBody > farBody, 'Escopeta deve causar mais dano de perto');

  const coriscoHead = calculateWeaponDamage(WEAPONS.corisco, 20, 'head');
  const coriscoBody = calculateWeaponDamage(WEAPONS.corisco, 20, 'body');
  const coriscoLegs = calculateWeaponDamage(WEAPONS.corisco, 20, 'legs');
  assert.ok(coriscoHead >= 150, 'Corisco deve abater em 1 tiro na cabeça mesmo com colete 50');
  assert.ok(coriscoBody > coriscoLegs);
});

test('absorção de dano pelo colete preserva limites de vida 100 e colete 50', () => {
  const res = applyDamageWithArmor(100, 50, 40);
  assert.equal(res.hp < 100, true);
  assert.equal(res.armor < 50, true);
  assert.equal(100 - res.hp + (50 - res.armor), 40);

  const lethal = applyDamageWithArmor(100, 50, 160);
  assert.equal(lethal.hp, 0);
  assert.equal(lethal.armor, 0);
});

test('precisão tática: parado preciso, correndo impreciso, no ar ainda mais impreciso', () => {
  const corisco = WEAPONS.corisco;
  const crouch = calculateSpreadDeg(corisco, { speed: 0, crouching: true, walking: false, airborne: false, scoped: false });
  const stand = calculateSpreadDeg(corisco, { speed: 0, crouching: false, walking: false, airborne: false, scoped: false });
  const walk = calculateSpreadDeg(corisco, { speed: 3.0, crouching: false, walking: true, airborne: false, scoped: false });
  const run = calculateSpreadDeg(corisco, { speed: 5.5, crouching: false, walking: false, airborne: false, scoped: false });
  const air = calculateSpreadDeg(corisco, { speed: 4.0, crouching: false, walking: false, airborne: true, scoped: false });

  assert.ok(crouch <= stand);
  assert.ok(stand < walk);
  assert.ok(walk < run);
  assert.ok(run < air);
});

test('padrão de recuo é determinístico e aprendível', () => {
  const corisco = WEAPONS.corisco;
  const step0 = getRecoilAtShot(corisco, 0);
  const step5 = getRecoilAtShot(corisco, 5);
  assert.equal(step0.pitch, 0);
  assert.ok(step5.pitch > 0);
  assert.deepEqual(getRecoilAtShot(corisco, 5), step5);
});

test('spawn dos atacantes e defensores estão livres de colisão no mapa fechado', async () => {
  const { ATTACK_SPAWNS, DEFEND_SPAWNS } = await import('./mapPortoVelho');
  for (const sp of [...ATTACK_SPAWNS, ...DEFEND_SPAWNS]) {
    const resolved = resolvePlayerCollisions(sp.x, sp.z, 0.45, 1.75, MAP_BLOCKS);
    assert.equal(resolved.x, sp.x);
    assert.equal(resolved.z, sp.z);
  }
  assert.equal(getRegionName(PLAYER_SPAWN.x, PLAYER_SPAWN.z), 'Spawn Atacantes');
});

test('mapa fechado impede linha de visão direta entre spawn atacante e defensor', async () => {
  const { DEFEND_SPAWNS } = await import('./mapPortoVelho');
  const def = DEFEND_SPAWNS[2];
  const dx = def.x - PLAYER_SPAWN.x;
  const dz = def.z - PLAYER_SPAWN.z;
  const dist = Math.hypot(dx, dz);
  const origin = { x: PLAYER_SPAWN.x, y: 1.5, z: PLAYER_SPAWN.z };
  const dir = { x: dx / dist, y: 0, z: dz / dist };
  let blocked = false;
  for (const b of MAP_BLOCKS) {
    if (!b.blocksBullets) continue;
    const hit = rayIntersectAabb(
      origin,
      dir,
      { x: b.x - b.w * 0.5, y: b.y - b.h * 0.5, z: b.z - b.d * 0.5 },
      { x: b.x + b.w * 0.5, y: b.y + b.h * 0.5, z: b.z + b.d * 0.5 },
    );
    if (hit !== null && hit < dist - 0.5) {
      blocked = true;
      break;
    }
  }
  assert.equal(blocked, true, 'Paredes do mapa fechado devem bloquear tiro direto entre spawns');
});

test('colisão impede atravessar parede e guindaste móvel se desloca no eixo X', () => {
  const pushed = resolvePlayerCollisions(34.5, 0, 0.5, 1.75, MAP_BLOCKS);
  assert.ok(pushed.x < 33.5);

  const c0 = getCraneBlock(0);
  const c1 = getCraneBlock(Math.PI / 0.84);
  assert.notEqual(c0.x, c1.x);
});

test('raycast acerta caixa à frente e ignora atrás', () => {
  const hit = rayIntersectAabb(
    { x: 0, y: 1.5, z: 5 },
    { x: 0, y: 0, z: -1 },
    { x: -1, y: 0, z: -1 },
    { x: 1, y: 2, z: 1 },
  );
  assert.equal(hit, 4);

  const miss = rayIntersectAabb(
    { x: 0, y: 1.5, z: 5 },
    { x: 0, y: 0, z: 1 },
    { x: -1, y: 0, z: -1 },
    { x: 1, y: 2, z: 1 },
  );
  assert.equal(miss, null);
});

test('minimapa normaliza posições de Porto Velho dentro de [0, 1]', () => {
  const center = worldToMinimap(0, 0);
  assert.equal(center.u, 0.5);
  assert.equal(center.v, 0.5);
  const spawn = worldToMinimap(PLAYER_SPAWN.x, PLAYER_SPAWN.z);
  assert.ok(spawn.u >= 0 && spawn.u <= 1);
  assert.ok(spawn.v >= 0 && spawn.v <= 1);
});

test('paletas de daltonismo garantem cores distintas para aliados e inimigos', () => {
  for (const [mode, p] of Object.entries(COLORBLIND_PALETTES)) {
    assert.notEqual(p.allyHex, p.enemyHex, `Paleta ${mode} precisa diferenciar aliados e inimigos`);
  }
});

test('economia e regras de rodada: início 800, vitória 3000, derrota 1900-2900, troca no 12 e prorrogação 12x12', async () => {
  const { ECONOMY_RULES, getLossBonus, evaluateMatchWinner, shouldSwapSides, clampCredits } = await import('./economy');
  assert.equal(ECONOMY_RULES.startingCredits, 800);
  assert.equal(ECONOMY_RULES.winBonus, 3000);
  assert.equal(getLossBonus(1), 1900);
  assert.equal(getLossBonus(2), 2400);
  assert.equal(getLossBonus(3), 2900);
  assert.equal(getLossBonus(9), 2900);
  assert.equal(clampCredits(12000), ECONOMY_RULES.maxCredits);
  assert.equal(shouldSwapSides(12), true);
  assert.equal(shouldSwapSides(11), false);
  assert.equal(evaluateMatchWinner(13, 8), 'ally');
  assert.equal(evaluateMatchWinner(12, 12), null);
  assert.equal(evaluateMatchWinner(13, 12), null);
  assert.equal(evaluateMatchWinner(14, 12), 'ally');
  assert.equal(evaluateMatchWinner(12, 14), 'enemy');
});

test('todos os 6 agentes originais possuem bio, fala em português e 4 habilidades (C, Q, E, X)', async () => {
  const { AGENT_LIST } = await import('./agents');
  assert.equal(AGENT_LIST.length, 6);
  for (const agent of AGENT_LIST) {
    assert.ok(agent.bio.length > 10);
    assert.ok(agent.voiceline.length > 5);
    assert.ok(agent.abilities.C && agent.abilities.C.kind === 'purchasable');
    assert.ok(agent.abilities.Q && agent.abilities.Q.kind === 'purchasable');
    assert.ok(agent.abilities.E && agent.abilities.E.kind === 'signature');
    assert.ok(agent.abilities.X && agent.abilities.X.kind === 'ultimate' && (agent.abilities.X.ultPoints ?? 0) >= 5);
  }
});

