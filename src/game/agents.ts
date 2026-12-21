export type AgentId = 'brasa' | 'vulto' | 'mare' | 'eixo' | 'faro' | 'trava';

export type AgentRole = 'Duelista' | 'Controlador' | 'Controladora' | 'Iniciadora' | 'Sentinela';

export type AbilitySlotKey = 'C' | 'Q' | 'E' | 'X';

export interface AbilityDef {
  slot: AbilitySlotKey;
  id: string;
  name: string;
  description: string;
  kind: 'purchasable' | 'signature' | 'ultimate';
  cost: number;
  maxCharges: number;
  cooldownSec?: number;
  ultPoints?: number;
  icon:
    | 'spark'
    | 'heatwall'
    | 'dash'
    | 'armor_ult'
    | 'decoy'
    | 'doublejump'
    | 'hook'
    | 'ghost'
    | 'slowpool'
    | 'wave'
    | 'mist'
    | 'flood'
    | 'magnet'
    | 'slowpulse'
    | 'veil'
    | 'emp'
    | 'flare'
    | 'dart'
    | 'dog'
    | 'reveal'
    | 'tripwire'
    | 'sensor'
    | 'barrier'
    | 'lockdown';
}

export interface AgentDef {
  id: AgentId;
  name: string;
  role: AgentRole;
  origin: string;
  bio: string;
  voiceline: string;
  primaryColor: string;
  secondaryColor: string;
  primaryInt: number;
  secondaryInt: number;
  skinInt: number;
  hairInt: number;
  hairStyle: 'bun' | 'ponytail' | 'short' | 'visor' | 'braids' | 'cap';
  abilities: Record<AbilitySlotKey, AbilityDef>;
}

export const AGENTS: Record<AgentId, AgentDef> = {
  brasa: {
    id: 'brasa',
    name: 'BRASA',
    role: 'Duelista',
    origin: 'Recife',
    bio: 'Ex-bombeira de combate urbano que converteu equipamentos térmicos de resgate em pressão de linha de frente.',
    voiceline: 'Abre espaço que eu apago o resto.',
    primaryColor: '#f97316',
    secondaryColor: '#1e293b',
    primaryInt: 0xf97316,
    secondaryInt: 0x29323d,
    skinInt: 0x8d5a3b,
    hairInt: 0x1a1514,
    hairStyle: 'bun',
    abilities: {
      C: {
        slot: 'C',
        id: 'parede_calor',
        name: 'Parede de Calor',
        description: 'Ergue uma cortina térmica que bloqueia visão e queima quem atravessa.',
        kind: 'purchasable',
        cost: 250,
        maxCharges: 1,
        icon: 'heatwall',
      },
      Q: {
        slot: 'Q',
        id: 'granada_faiscas',
        name: 'Granada de Faíscas',
        description: 'Explosão incendiária que causa dano contínuo na área.',
        kind: 'purchasable',
        cost: 200,
        maxCharges: 2,
        icon: 'spark',
      },
      E: {
        slot: 'E',
        id: 'avanco_chamas',
        name: 'Avanço em Chamas',
        description: 'Impulso rápido à frente deixando trilha luminosa.',
        kind: 'signature',
        cost: 0,
        maxCharges: 1,
        cooldownSec: 18,
        icon: 'dash',
      },
      X: {
        slot: 'X',
        id: 'armadura_solar',
        name: 'Armadura Solar',
        description: 'Recupera vida e colete ao abater inimigos por 12 segundos.',
        kind: 'ultimate',
        cost: 0,
        maxCharges: 1,
        ultPoints: 6,
        icon: 'armor_ult',
      },
    },
  },
  vulto: {
    id: 'vulto',
    name: 'VULTO',
    role: 'Duelista',
    origin: 'Salvador',
    bio: 'Acrobata de estruturas verticais especialista em flancos rápidos, fintas sonoras e ângulos altos.',
    voiceline: 'Você ouviu errado. Eu já estou atrás.',
    primaryColor: '#38bdf8',
    secondaryColor: '#0f172a',
    primaryInt: 0x38bdf8,
    secondaryInt: 0x1e293b,
    skinInt: 0xb98260,
    hairInt: 0x141820,
    hairStyle: 'ponytail',
    abilities: {
      C: {
        slot: 'C',
        id: 'salto_duplo',
        name: 'Salto Duplo',
        description: 'Propulsão vertical imediata para surpreender em ângulos elevados.',
        kind: 'purchasable',
        cost: 150,
        maxCharges: 2,
        icon: 'doublejump',
      },
      Q: {
        slot: 'Q',
        id: 'isca_sonora',
        name: 'Isca Sonora',
        description: 'Lança um marcador que atrai e revela inimigos próximos.',
        kind: 'purchasable',
        cost: 200,
        maxCharges: 1,
        icon: 'decoy',
      },
      E: {
        slot: 'E',
        id: 'gancho',
        name: 'Gancho',
        description: 'Dispara impulso horizontal rápido na direção da mira.',
        kind: 'signature',
        cost: 0,
        maxCharges: 1,
        cooldownSec: 16,
        icon: 'hook',
      },
      X: {
        slot: 'X',
        id: 'passo_fantasma',
        name: 'Passo Fantasma',
        description: 'Velocidade ampliada e passos silenciosos por 10 segundos.',
        kind: 'ultimate',
        cost: 0,
        maxCharges: 1,
        ultPoints: 6,
        icon: 'ghost',
      },
    },
  },
  mare: {
    id: 'mare',
    name: 'MARÉ',
    role: 'Controlador',
    origin: 'Santos',
    bio: 'Oceanógrafo de resgate que domina névoa densa e pressão hídrica para ditar o ritmo das entradas.',
    voiceline: 'A correnteza virou pro nosso lado.',
    primaryColor: '#14b8a6',
    secondaryColor: '#134e4a',
    primaryInt: 0x14b8a6,
    secondaryInt: 0x1e3a42,
    skinInt: 0xc89572,
    hairInt: 0x2a2623,
    hairStyle: 'short',
    abilities: {
      C: {
        slot: 'C',
        id: 'onda_empurrao',
        name: 'Onda de Empurrão',
        description: 'Projeta uma frente de água que afasta e desestabiliza inimigos.',
        kind: 'purchasable',
        cost: 200,
        maxCharges: 1,
        icon: 'wave',
      },
      Q: {
        slot: 'Q',
        id: 'poca_mare',
        name: 'Poça de Maré',
        description: 'Cria uma zona escorregadia que reduz a velocidade dos oponentes.',
        kind: 'purchasable',
        cost: 200,
        maxCharges: 2,
        icon: 'slowpool',
      },
      E: {
        slot: 'E',
        id: 'esfera_nevoa',
        name: 'Esfera de Névoa',
        description: 'Fumaça esférica duradoura que bloqueia linhas de tiro.',
        kind: 'signature',
        cost: 0,
        maxCharges: 2,
        cooldownSec: 22,
        icon: 'mist',
      },
      X: {
        slot: 'X',
        id: 'diluvio',
        name: 'Dilúvio',
        description: 'Inunda uma ampla área, desacelerando e abafando o som inimigo.',
        kind: 'ultimate',
        cost: 0,
        maxCharges: 1,
        ultPoints: 7,
        icon: 'flood',
      },
    },
  },
  eixo: {
    id: 'eixo',
    name: 'EIXO',
    role: 'Controladora',
    origin: 'Curitiba',
    bio: 'Engenheira de eletromagnetismo urbano que anula utilitários e divide o mapa com campos precisos.',
    voiceline: 'Campo calibrado. Eles vão jogar no meu ritmo.',
    primaryColor: '#a78bfa',
    secondaryColor: '#1e1b4b',
    primaryInt: 0xa78bfa,
    secondaryInt: 0x2a2740,
    skinInt: 0xd9b398,
    hairInt: 0x211b2b,
    hairStyle: 'visor',
    abilities: {
      C: {
        slot: 'C',
        id: 'pulso_lentidao',
        name: 'Pulso de Lentidão',
        description: 'Onda gravitacional que atrasa inimigos à frente.',
        kind: 'purchasable',
        cost: 200,
        maxCharges: 1,
        icon: 'slowpulse',
      },
      Q: {
        slot: 'Q',
        id: 'ima_granadas',
        name: 'Ímã de Granadas',
        description: 'Atrai e neutraliza utilitários além de causar leve dano.',
        kind: 'purchasable',
        cost: 200,
        maxCharges: 1,
        icon: 'magnet',
      },
      E: {
        slot: 'E',
        id: 'campo_visao',
        name: 'Campo de Visão',
        description: 'Ergue uma cortina eletromagnética opaca para travar corredores.',
        kind: 'signature',
        cost: 0,
        maxCharges: 2,
        cooldownSec: 20,
        icon: 'veil',
      },
      X: {
        slot: 'X',
        id: 'zona_neutra',
        name: 'Zona Neutra',
        description: 'Pulso de supressão que desativa habilidades inimigas por 8s.',
        kind: 'ultimate',
        cost: 0,
        maxCharges: 1,
        ultPoints: 7,
        icon: 'emp',
      },
    },
  },
  faro: {
    id: 'faro',
    name: 'FARO',
    role: 'Iniciadora',
    origin: 'Manaus',
    bio: 'Rastreadora de áreas alagadas acompanhada de drone batedor para expor emboscadas antes da entrada.',
    voiceline: 'Ninguém se esconde por muito tempo aqui.',
    primaryColor: '#22c55e',
    secondaryColor: '#14261c',
    primaryInt: 0x22c55e,
    secondaryInt: 0x233329,
    skinInt: 0xa66e4e,
    hairInt: 0x1b1612,
    hairStyle: 'braids',
    abilities: {
      C: {
        slot: 'C',
        id: 'dardo_rastreador',
        name: 'Dardo Rastreador',
        description: 'Marca inimigos no cone frontal por 4 segundos.',
        kind: 'purchasable',
        cost: 250,
        maxCharges: 1,
        icon: 'dart',
      },
      Q: {
        slot: 'Q',
        id: 'sinalizador',
        name: 'Sinalizador',
        description: 'Clarão rápido que revela o setor adiante no minimapa.',
        kind: 'purchasable',
        cost: 200,
        maxCharges: 2,
        icon: 'flare',
      },
      E: {
        slot: 'E',
        id: 'cao_batedor',
        name: 'Cão Batedor',
        description: 'Unidade robótica que avança e revela alvos próximos.',
        kind: 'signature',
        cost: 0,
        maxCharges: 1,
        cooldownSec: 20,
        icon: 'dog',
      },
      X: {
        slot: 'X',
        id: 'instinto_alfa',
        name: 'Instinto Alfa',
        description: 'Pulso de varredura que revela todos os inimigos próximos por 6s.',
        kind: 'ultimate',
        cost: 0,
        maxCharges: 1,
        ultPoints: 6,
        icon: 'reveal',
      },
    },
  },
  trava: {
    id: 'trava',
    name: 'TRAVA',
    role: 'Sentinela',
    origin: 'Belo Horizonte',
    bio: 'Mestre chaveiro e especialista em perímetros que transforma qualquer corredor em fortaleza.',
    voiceline: 'Trancado. Só entra se eu deixar.',
    primaryColor: '#eab308',
    secondaryColor: '#27272a',
    primaryInt: 0xeab308,
    secondaryInt: 0x2f3136,
    skinInt: 0xc99c7c,
    hairInt: 0x3b2c22,
    hairStyle: 'cap',
    abilities: {
      C: {
        slot: 'C',
        id: 'sensor_porta',
        name: 'Sensor de Porta',
        description: 'Monitora flancos e aponta inimigos que cruzam o setor.',
        kind: 'purchasable',
        cost: 200,
        maxCharges: 1,
        icon: 'sensor',
      },
      Q: {
        slot: 'Q',
        id: 'armadilha_cabo',
        name: 'Armadilha de Cabo',
        description: 'Prende e causa lentidão ao inimigo que passar pela faixa.',
        kind: 'purchasable',
        cost: 200,
        maxCharges: 2,
        icon: 'tripwire',
      },
      E: {
        slot: 'E',
        id: 'barreira',
        name: 'Barreira Reforçada',
        description: 'Bloqueio físico destrutível para segurar o avanço.',
        kind: 'signature',
        cost: 0,
        maxCharges: 1,
        cooldownSec: 25,
        icon: 'barrier',
      },
      X: {
        slot: 'X',
        id: 'confinamento',
        name: 'Confinamento',
        description: 'Tranca uma grande área por 8s, reduzindo ação inimiga.',
        kind: 'ultimate',
        cost: 0,
        maxCharges: 1,
        ultPoints: 7,
        icon: 'lockdown',
      },
    },
  },
};

export const AGENT_LIST: AgentDef[] = Object.values(AGENTS);
