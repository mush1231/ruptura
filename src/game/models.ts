import * as THREE from 'three';
import { AGENTS, type AgentId } from './agents';
import { CRANE_CONFIG } from './mapPortoVelho';
import type { WeaponId } from './types';

/**
 * Monta um modelo 3D composto (6–12 peças) para a arma em primeira pessoa.
 */
export function buildWeaponViewmodel(weaponId: WeaponId, accentColorInt: number): {
  group: THREE.Group;
  muzzlePoint: THREE.Vector3;
} {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x262f38,
    roughness: 0.45,
    metalness: 0.48,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x768694,
    roughness: 0.22,
    metalness: 0.88,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColorInt,
    roughness: 0.35,
    metalness: 0.25,
    emissive: accentColorInt,
    emissiveIntensity: 0.2,
  });
  const gripMat = new THREE.MeshStandardMaterial({
    color: 0x161b20,
    roughness: 0.86,
    metalness: 0.08,
  });
  const sleeveMat = new THREE.MeshStandardMaterial({
    color: 0x1d2933,
    roughness: 0.78,
    metalness: 0.1,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xc99678,
    roughness: 0.65,
    metalness: 0.0,
  });

  const addRightHand = (x: number, y: number, z: number) => {
    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.095, 0.42), sleeveMat);
    forearm.position.set(x + 0.04, y - 0.07, z + 0.26);
    forearm.rotation.set(0.16, -0.14, 0);
    group.add(forearm);

    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.112, 0.102, 0.05), accentMat);
    cuff.position.set(x + 0.015, y - 0.045, z + 0.1);
    cuff.rotation.set(0.16, -0.14, 0);
    group.add(cuff);

    const glove = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.084, 0.11), gripMat);
    glove.position.set(x, y - 0.02, z + 0.02);
    group.add(glove);

    const knuckle = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.03, 0.06), skinMat);
    knuckle.position.set(x, y + 0.018, z - 0.01);
    group.add(knuckle);
  };

  let muzzleZ = -0.6;
  let muzzleY = 0.04;

  if (weaponId === 'faca') {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.046, 0.17), gripMat);
    handle.position.set(0, -0.02, -0.05);
    group.add(handle);

    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.082, 0.022), accentMat);
    guard.position.set(0, -0.01, -0.14);
    group.add(guard);

    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.052, 0.28), metalMat);
    blade.position.set(0, 0.005, -0.28);
    group.add(blade);

    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.014, 0.25),
      new THREE.MeshStandardMaterial({ color: 0xe6eff5, roughness: 0.14, metalness: 0.94 }),
    );
    edge.position.set(0, -0.022, -0.265);
    group.add(edge);

    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.09, 4), metalMat);
    tip.rotation.x = -Math.PI / 2;
    tip.rotation.z = Math.PI / 4;
    tip.position.set(0, 0.005, -0.46);
    group.add(tip);

    group.rotation.set(0.18, -0.32, 0.22);
    addRightHand(0.0, -0.05, 0.05);
    muzzleZ = -0.42;
    muzzleY = 0;
  } else if (weaponId === 'pardal' || weaponId === 'ferrao' || weaponId === 'marreta') {
    const isRevolver = weaponId === 'marreta';
    const isSilenced = weaponId === 'ferrao';

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.066, isRevolver ? 0.34 : 0.29), bodyMat);
    frame.position.set(0, 0.01, -0.18);
    group.add(frame);

    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.044, isRevolver ? 0.22 : 0.3), metalMat);
    slide.position.set(0, 0.046, -0.19);
    group.add(slide);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.013, 0.17), accentMat);
    stripe.position.set(0, 0.046, -0.19);
    group.add(stripe);

    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.145, 0.062), gripMat);
    grip.position.set(0, -0.08, -0.08);
    grip.rotation.x = 0.22;
    group.add(grip);

    if (isRevolver) {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.075, 12), metalMat);
      drum.rotation.x = Math.PI / 2;
      drum.position.set(0, 0.032, -0.15);
      group.add(drum);
      const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.052, 0.24), bodyMat);
      barrel.position.set(0, 0.046, -0.37);
      group.add(barrel);
      muzzleZ = -0.49;
    } else if (isSilenced) {
      const suppressor = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 14), gripMat);
      suppressor.rotation.x = Math.PI / 2;
      suppressor.position.set(0, 0.044, -0.44);
      group.add(suppressor);
      muzzleZ = -0.55;
    } else {
      muzzleZ = -0.34;
    }

    const rearSight = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.02, 0.02), accentMat);
    rearSight.position.set(0, 0.075, -0.07);
    group.add(rearSight);

    addRightHand(0.0, -0.08, -0.01);
    muzzleY = 0.046;
  } else {
    const isSmg = weaponId === 'zunido' || weaponId === 'enxame';
    const isShotgun = weaponId === 'coice' || weaponId === 'trovao';
    const isSniper = weaponId === 'agulha' || weaponId === 'horizonte';
    const isHeavy = weaponId === 'moenda';
    const hasScope = isSniper || weaponId === 'sentenca';

    const bodyLen = isSniper ? 0.62 : isHeavy ? 0.66 : isSmg ? 0.36 : 0.48;
    const bodyH = isHeavy ? 0.11 : isShotgun ? 0.095 : 0.082;
    const barrelLen = weaponId === 'horizonte' ? 0.56 : isSniper ? 0.42 : isSmg ? 0.16 : isHeavy ? 0.38 : 0.28;

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.068, bodyH, bodyLen), bodyMat);
    receiver.position.set(0, 0.01, -0.2);
    group.add(receiver);

    const upperRail = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.024, bodyLen * 0.92), metalMat);
    upperRail.position.set(0, bodyH * 0.5 + 0.02, -0.2);
    group.add(upperRail);

    const handguard = new THREE.Mesh(
      new THREE.BoxGeometry(0.062, bodyH * 0.78, barrelLen * 0.68),
      isShotgun ? metalMat : gripMat,
    );
    handguard.position.set(0, 0.005, -0.2 - bodyLen * 0.5 - barrelLen * 0.25);
    group.add(handguard);

    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(isShotgun ? 0.02 : 0.014, isShotgun ? 0.02 : 0.014, barrelLen, 12),
      metalMat,
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.026, -0.2 - bodyLen * 0.5 - barrelLen * 0.5);
    group.add(barrel);

    const accentStrip = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.016, bodyLen * 0.55), accentMat);
    accentStrip.position.set(0, 0.018, -0.22);
    group.add(accentStrip);

    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.085, 0.22), gripMat);
    stock.position.set(0, -0.01, 0.1);
    group.add(stock);

    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.125, 0.055), gripMat);
    grip.position.set(0, -0.08, -0.02);
    grip.rotation.x = 0.25;
    group.add(grip);

    if (isHeavy) {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.09, 14), bodyMat);
      drum.rotation.z = Math.PI / 2;
      drum.position.set(0, -0.085, -0.26);
      group.add(drum);
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.04, 0.07), accentMat);
      belt.position.set(-0.045, -0.02, -0.26);
      group.add(belt);
    } else if (!isShotgun) {
      const magH = isSmg ? 0.19 : 0.17;
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.036, magH, 0.064), metalMat);
      mag.position.set(0, -0.095, -0.24);
      mag.rotation.x = isSniper ? 0 : -0.14;
      group.add(mag);
    }

    if (hasScope) {
      const scopeLen = weaponId === 'horizonte' ? 0.34 : isSniper ? 0.26 : 0.15;
      const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, scopeLen, 14), gripMat);
      scopeTube.rotation.x = Math.PI / 2;
      scopeTube.position.set(0, bodyH * 0.5 + 0.062, -0.18);
      group.add(scopeTube);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.024, 14), accentMat);
      lens.position.set(0, bodyH * 0.5 + 0.062, -0.18 + scopeLen * 0.5 + 0.002);
      group.add(lens);

      const mount = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.042, 0.12), metalMat);
      mount.position.set(0, bodyH * 0.5 + 0.035, -0.18);
      group.add(mount);
    } else {
      const ironFront = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.036, 0.018), accentMat);
      ironFront.position.set(0, bodyH * 0.5 + 0.04, -0.2 - bodyLen * 0.45);
      group.add(ironFront);
    }

    // Braço esquerdo apoiado diretamente sob o guarda-mão
    const leftForearm = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.078, 0.36), sleeveMat);
    leftForearm.position.set(-0.07, -0.09, -0.18);
    leftForearm.rotation.set(0.28, -0.34, 0.1);
    group.add(leftForearm);

    const leftGlove = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.068, 0.105), gripMat);
    leftGlove.position.set(-0.012, -0.032, -0.33);
    group.add(leftGlove);

    addRightHand(0.0, -0.075, 0.04);
    muzzleZ = -0.2 - bodyLen * 0.5 - barrelLen;
    muzzleY = 0.026;
  }

  return {
    group,
    muzzlePoint: new THREE.Vector3(0, muzzleY, muzzleZ),
  };
}

export interface CharacterRig {
  group: THREE.Group;
  bodyMeshes: THREE.Mesh[];
  teamMeshes: THREE.Mesh[];
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  weaponPivot: THREE.Group;
  hpBarFill: THREE.Mesh;
  armorBarFill: THREE.Mesh;
  shadowDisc: THREE.Mesh;
  headGroup: THREE.Group;
}

/**
 * Personagem 3D humanoide articulado e mais realista para cada um dos 6 agentes.
 * Possui proporções anatômicas, cabeça com rosto/cabelo/viseira única, jaqueta tática,
 * colete, ombreiras, joelheiras, pernas articuladas, mochila e arma 3D nas mãos.
 */
export function buildAgentCharacter(
  agentId: AgentId,
  team: 'ally' | 'enemy',
  teamColorInt: number,
  showOverheadBar = true,
): CharacterRig {
  const agent = AGENTS[agentId];
  const group = new THREE.Group();
  const bodyMeshes: THREE.Mesh[] = [];
  const teamMeshes: THREE.Mesh[] = [];

  const jacketMat = new THREE.MeshStandardMaterial({
    color: agent.secondaryInt,
    roughness: 0.72,
    metalness: 0.12,
  });
  const agentAccentMat = new THREE.MeshStandardMaterial({
    color: agent.primaryInt,
    roughness: 0.42,
    metalness: 0.25,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x222a32,
    roughness: 0.85,
    metalness: 0.08,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x15191d,
    roughness: 0.6,
    metalness: 0.2,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: agent.skinInt,
    roughness: 0.58,
    metalness: 0.02,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: agent.hairInt,
    roughness: 0.78,
    metalness: 0.05,
  });
  const vestMat = new THREE.MeshStandardMaterial({
    color: 0x2e3740,
    roughness: 0.55,
    metalness: 0.32,
  });
  const teamRimMat = new THREE.MeshStandardMaterial({
    color: teamColorInt,
    roughness: 0.35,
    metalness: 0.2,
    emissive: teamColorInt,
    emissiveIntensity: team === 'enemy' ? 0.38 : 0.22,
  });
  const gunMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1c2228,
    roughness: 0.32,
    metalness: 0.8,
  });

  // === PERNAS ARTICULADAS (quadril em y = 0.88m) ===
  const buildLeg = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.13, 0.88, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.078, 0.42, 10), pantsMat);
    thigh.position.set(0, -0.21, 0);
    thigh.castShadow = true;

    const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.06), vestMat);
    kneePad.position.set(0, -0.43, 0.065);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.062, 0.38, 10), pantsMat);
    shin.position.set(0, -0.61, 0);
    shin.castShadow = true;

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.11, 0.24), bootMat);
    boot.position.set(0, -0.825, 0.045);
    boot.castShadow = true;

    const ankleBand = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.04, 10), agentAccentMat);
    ankleBand.position.set(0, -0.74, 0);

    pivot.add(thigh, kneePad, shin, boot, ankleBand);
    bodyMeshes.push(thigh, shin, boot);
    return pivot;
  };

  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);
  group.add(leftLegPivot, rightLegPivot);

  // === QUADRIL / CINTO TÁTICO ===
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.175, 0.16, 12), pantsMat);
  pelvis.position.set(0, 0.89, 0);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.075, 0.24), bootMat);
  belt.position.set(0, 0.94, 0);
  const holster = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.12), vestMat);
  holster.position.set(0.22, 0.82, 0);
  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.11, 0.07), agentAccentMat);
  pouch.position.set(-0.14, 0.94, 0.13);
  group.add(pelvis, belt, holster, pouch);

  // === TRONCO / JAQUETA / COLETE ===
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.48, 0.23), jacketMat);
  torso.position.set(0, 1.2, 0);
  torso.castShadow = true;

  const chestRig = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.34, 0.265), vestMat);
  chestRig.position.set(0, 1.22, 0);

  const chestTrim = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.275), teamRimMat);
  chestTrim.position.set(0, 1.32, 0);

  const backPack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.12), vestMat);
  backPack.position.set(0, 1.24, -0.17);
  const backStripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.025), teamRimMat);
  backStripe.position.set(0, 1.31, -0.235);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.135, 0.09, 12), agentAccentMat);
  collar.position.set(0, 1.445, 0);

  const shoulderL = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), agentAccentMat);
  shoulderL.position.set(-0.245, 1.37, 0);
  const shoulderR = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), agentAccentMat);
  shoulderR.position.set(0.245, 1.37, 0);

  // Emblema de equipe brilhante nas ombreiras para leitura imediata de inimigo vs aliado
  const shoulderBandL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.08, 0.16), teamRimMat);
  shoulderBandL.position.set(-0.315, 1.37, 0);
  const shoulderBandR = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.08, 0.16), teamRimMat);
  shoulderBandR.position.set(0.315, 1.37, 0);

  group.add(torso, chestRig, chestTrim, backPack, backStripe, collar, shoulderL, shoulderR, shoulderBandL, shoulderBandR);
  bodyMeshes.push(torso, chestRig, backPack);
  teamMeshes.push(chestTrim, backStripe, shoulderBandL, shoulderBandR);

  // === CABEÇA ANATÔMICA E SILHUETA ÚNICA POR AGENTE ===
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.56, 0);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.12, 10), skinMat);
  neck.position.set(0, -0.07, 0);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.132, 14, 12), skinMat);
  cranium.scale.set(0.92, 1.05, 0.98);
  cranium.position.set(0, 0.05, 0);
  cranium.castShadow = true;

  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.14), skinMat);
  jaw.position.set(0, -0.015, 0.035);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x161c22 });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.018, 0.015), eyeMat);
  eyeL.position.set(-0.042, 0.062, 0.12);
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.018, 0.015), eyeMat);
  eyeR.position.set(0.042, 0.062, 0.12);

  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.014, 0.02), hairMat);
  browL.position.set(-0.042, 0.088, 0.12);
  const browR = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.014, 0.02), hairMat);
  browR.position.set(0.042, 0.088, 0.12);

  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.142, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat);
  hairCap.position.set(0, 0.065, -0.01);

  headGroup.add(neck, cranium, jaw, eyeL, eyeR, browL, browR, hairCap);
  bodyMeshes.push(cranium, jaw);

  if (agent.hairStyle === 'bun') {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), hairMat);
    bun.position.set(0, 0.15, -0.11);
    const headband = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.018, 6, 16), agentAccentMat);
    headband.rotation.x = Math.PI / 2 - 0.12;
    headband.position.set(0, 0.11, 0);
    headGroup.add(bun, headband);
  } else if (agent.hairStyle === 'ponytail') {
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 8), hairMat);
    tail.rotation.x = -2.2;
    tail.position.set(0, 0.04, -0.18);
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.075, 0.06), vestMat);
    mask.position.set(0, -0.015, 0.115);
    headGroup.add(tail, mask);
  } else if (agent.hairStyle === 'visor') {
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.06, 0.06),
      new THREE.MeshStandardMaterial({
        color: agent.primaryInt,
        emissive: agent.primaryInt,
        emissiveIntensity: 0.65,
        roughness: 0.15,
      }),
    );
    visor.position.set(0, 0.068, 0.118);
    headGroup.add(visor);
  } else if (agent.hairStyle === 'braids') {
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.24, 8), hairMat);
    b1.position.set(-0.11, 0.0, -0.06);
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.24, 8), hairMat);
    b2.position.set(0.11, 0.0, -0.06);
    const headset = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.018, 6, 14, Math.PI), agentAccentMat);
    headset.position.set(0, 0.08, 0);
    headGroup.add(b1, b2, headset);
  } else if (agent.hairStyle === 'cap') {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.15, 0.09, 12), agentAccentMat);
    cap.position.set(0, 0.125, -0.005);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.16), bootMat);
    brim.position.set(0, 0.092, 0.11);
    headGroup.add(cap, brim);
  }

  // Halo fino de cor de equipe no colarinho/capacete para visibilidade instantânea
  const rimDot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.024, 0.04), teamRimMat);
  rimDot.position.set(0, 0.19, 0.0);
  headGroup.add(rimDot);
  teamMeshes.push(rimDot);

  group.add(headGroup);

  // === BRAÇOS CONECTADOS AOS OMBROS E ARMA 3D TÁTICA ===
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, 1.33, 0.02);

  // Braço direito (ombro -> antebraço -> mão no cabo)
  const upperArmR = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.28, 10), jacketMat);
  upperArmR.rotation.set(0.95, 0, -0.18);
  upperArmR.position.set(0.24, -0.05, 0.11);
  const forearmR = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.25, 10), jacketMat);
  forearmR.rotation.set(Math.PI / 2 - 0.12, 0, 0.28);
  forearmR.position.set(0.18, -0.09, 0.27);
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 8), bootMat);
  handR.position.set(0.14, -0.09, 0.36);

  // Braço esquerdo (ombro -> antebraço -> mão no guarda-mão)
  const upperArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.3, 10), jacketMat);
  upperArmL.rotation.set(1.05, 0, 0.42);
  upperArmL.position.set(-0.22, -0.05, 0.12);
  const forearmL = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.3, 10), jacketMat);
  forearmL.rotation.set(Math.PI / 2 - 0.06, 0, -0.82);
  forearmL.position.set(-0.04, -0.09, 0.34);
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 8), bootMat);
  handL.position.set(0.12, -0.08, 0.49);

  // Rifle tático composto (coronha, corpo, carregador, cano e faixa do agente)
  const gunStock = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.078, 0.18), bootMat);
  gunStock.position.set(0.14, -0.05, 0.19);
  const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.086, 0.38), gunMetalMat);
  gunBody.position.set(0.14, -0.045, 0.44);
  const gunMag = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.12, 0.055), bootMat);
  gunMag.rotation.x = 0.2;
  gunMag.position.set(0.14, -0.125, 0.48);
  const gunBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 10), gunMetalMat);
  gunBarrel.rotation.x = Math.PI / 2;
  gunBarrel.position.set(0.14, -0.025, 0.72);
  const gunAccent = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.02, 0.22), agentAccentMat);
  gunAccent.position.set(0.14, -0.038, 0.45);

  weaponPivot.add(
    upperArmR, forearmR, handR,
    upperArmL, forearmL, handL,
    gunStock, gunBody, gunMag, gunBarrel, gunAccent,
  );
  group.add(weaponPivot);

  // Sombra de contato radial no chão
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.46, 18),
    new THREE.MeshBasicMaterial({
      color: 0x091015,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    }),
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.02;
  group.add(shadowDisc);

  // Barra discreta acima da cabeça
  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.085),
    new THREE.MeshBasicMaterial({ color: 0x0e1419, transparent: true, opacity: 0.78, side: THREE.DoubleSide }),
  );
  bg.position.set(0, 2.02, 0);
  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.045),
    new THREE.MeshBasicMaterial({ color: teamColorInt, side: THREE.DoubleSide }),
  );
  hpBarFill.position.set(0, 2.01, 0.005);
  const armorBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.022),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide }),
  );
  armorBarFill.position.set(0, 2.048, 0.005);
  bg.visible = showOverheadBar;
  hpBarFill.visible = showOverheadBar;
  armorBarFill.visible = showOverheadBar;
  group.add(bg, hpBarFill, armorBarFill);
  teamMeshes.push(hpBarFill);

  return {
    group,
    bodyMeshes,
    teamMeshes,
    leftLegPivot,
    rightLegPivot,
    weaponPivot,
    hpBarFill,
    armorBarFill,
    shadowDisc,
    headGroup,
  };
}

/**
 * Núcleo plantado pelos Atacantes no Ponto A ou B.
 */
export function buildNucleusProp(): { group: THREE.Group; core: THREE.Mesh; ring: THREE.Mesh } {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.35,
    metalness: 0.75,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.1,
    roughness: 0.15,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.55,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.22, 6), baseMat);
  base.position.y = 0.11;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.16, 6), baseMat);
  cap.position.y = 0.72;
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.52, 8), coreMat);
  core.position.y = 0.44;
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.25, 32), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;

  group.add(base, cap, core, ring);
  return { group, core, ring };
}

/**
 * Guindaste móvel do Meio Aberto de PORTO VELHO.
 */
export function buildMovingCrane(hazardTexture: THREE.Texture, allyColorInt: number): THREE.Group {
  const group = new THREE.Group();

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x374754,
    roughness: 0.42,
    metalness: 0.65,
  });
  const containerMat = new THREE.MeshStandardMaterial({
    color: 0x2a5a68,
    roughness: 0.68,
    metalness: 0.22,
  });
  const hazardMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: hazardTexture,
    roughness: 0.55,
    metalness: 0.15,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: allyColorInt,
    emissive: allyColorInt,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });

  const container = new THREE.Mesh(
    new THREE.BoxGeometry(CRANE_CONFIG.w, CRANE_CONFIG.h, CRANE_CONFIG.d),
    containerMat,
  );
  container.position.set(0, CRANE_CONFIG.h / 2, 0);
  container.castShadow = true;
  container.receiveShadow = true;
  group.add(container);

  const bumper = new THREE.Mesh(
    new THREE.BoxGeometry(CRANE_CONFIG.w + 0.14, 0.34, CRANE_CONFIG.d + 0.12),
    hazardMat,
  );
  bumper.position.set(0, 0.24, 0);
  group.add(bumper);

  const legGeo = new THREE.BoxGeometry(0.45, 7.6, 0.45);
  const posts = [
    [-2.7, -1.35],
    [2.7, -1.35],
    [-2.7, 1.35],
    [2.7, 1.35],
  ];
  for (const [px, pz] of posts) {
    const leg = new THREE.Mesh(legGeo, steelMat);
    leg.position.set(px, 3.9, pz);
    leg.castShadow = true;
    group.add(leg);
  }

  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(CRANE_CONFIG.w + 1.8, 0.9, 3.4), steelMat);
  topBeam.position.set(0, 7.9, 0);
  topBeam.castShadow = true;
  group.add(topBeam);

  const boom = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.85, 11.5), hazardMat);
  boom.position.set(0, 8.7, 0.4);
  group.add(boom);

  const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), beaconMat);
  beacon.position.set(0, 9.35, 0.4);
  group.add(beacon);

  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 5.2, 6), steelMat);
  cable.position.set(0, 5.1, 0);
  group.add(cable);

  return group;
}
