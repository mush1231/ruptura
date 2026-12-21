import type { ColorblindMode, PaletteColors } from './types';

export const COLORBLIND_PALETTES: Record<ColorblindMode, PaletteColors> = {
  padrao: {
    label: 'Padrão',
    description: 'Aliados em azul-turquesa e inimigos em âmbar.',
    allyHex: '#14b8a6',
    enemyHex: '#f59e0b',
    allyInt: 0x14b8a6,
    enemyInt: 0xf59e0b,
    headshotHex: '#fbbf24',
    siteAHex: '#2dd4bf',
    siteBHex: '#38bdf8',
    pingHex: '#2dd4bf',
  },
  deuteranopia: {
    label: 'Deuteranopia',
    description: 'Alto contraste azul-cobalto e laranja-vivo.',
    allyHex: '#3b82f6',
    enemyHex: '#fb923c',
    allyInt: 0x3b82f6,
    enemyInt: 0xfb923c,
    headshotHex: '#fde047',
    siteAHex: '#60a5fa',
    siteBHex: '#818cf8',
    pingHex: '#60a5fa',
  },
  protanopia: {
    label: 'Protanopia',
    description: 'Turquesa claro contra amarelo-ouro de alta leitura.',
    allyHex: '#06b6d4',
    enemyHex: '#eab308',
    allyInt: 0x06b6d4,
    enemyInt: 0xeab308,
    headshotHex: '#fef08a',
    siteAHex: '#22d3ee',
    siteBHex: '#38bdf8',
    pingHex: '#22d3ee',
  },
  tritanopia: {
    label: 'Tritanopia',
    description: 'Ciano-esmeralda contra coral-avermelhado.',
    allyHex: '#10b981',
    enemyHex: '#f43f5e',
    allyInt: 0x10b981,
    enemyInt: 0xf43f5e,
    headshotHex: '#fda4af',
    siteAHex: '#34d399',
    siteBHex: '#2dd4bf',
    pingHex: '#34d399',
  },
};

export function getPalette(mode: ColorblindMode): PaletteColors {
  return COLORBLIND_PALETTES[mode] ?? COLORBLIND_PALETTES.padrao;
}
