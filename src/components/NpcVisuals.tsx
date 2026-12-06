import { useEffect, useRef, useState } from 'react';
import {
  Download,
  CircleDot,
  UserSquare2,
  UserCircle2,
  Check,
  Upload,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import type { NpcCharacter, TribeId } from '../types/vistani';
import {
  isSafePortraitSrc,
  PORTRAIT_GEN_STYLES,
  type CustomNpcVisual,
  type PortraitGenStyle,
  type TokenRingStyle,
} from '../utils/portraitStorage';

export type { TokenRingStyle, PortraitGenStyle, CustomNpcVisual };

export const TOKEN_RING_STYLES: Record<
  TokenRingStyle,
  {
    label: string;
    outer: string;
    mid: string;
    inner: string;
    tick: string;
    bannerBg: string;
    bannerText: string;
  }
> = {
  garnet: {
    label: 'Garnet',
    outer: '#6E2B3A',
    mid: '#9B4C5D',
    inner: '#E8D5B7',
    tick: '#F2E5CF',
    bannerBg: '#5C2230',
    bannerText: '#FAF8F5',
  },
  brass: {
    label: 'Brass',
    outer: '#7C5A2B',
    mid: '#B58C4E',
    inner: '#EFE2C6',
    tick: '#FBF5E6',
    bannerBg: '#5E421D',
    bannerText: '#FAF8F5',
  },
  silver: {
    label: 'Silver',
    outer: '#565B68',
    mid: '#9399A8',
    inner: '#ECEAE3',
    tick: '#FAF8F5',
    bannerBg: '#414652',
    bannerText: '#FAF8F5',
  },
  slate: {
    label: 'Slate Mist',
    outer: '#28425C',
    mid: '#5B7A99',
    inner: '#DCE6F0',
    tick: '#F2F6FA',
    bannerBg: '#23384E',
    bannerText: '#FAF8F5',
  },
  bronze: {
    label: 'Bronze',
    outer: '#6D4A35',
    mid: '#A37456',
    inner: '#EAD9C9',
    tick: '#F7EDE2',
    bannerBg: '#533726',
    bannerText: '#FAF8F5',
  },
  plum: {
    label: 'Dusk Plum',
    outer: '#543A59',
    mid: '#84628A',
    inner: '#E4D8E8',
    tick: '#F5EEF7',
    bannerBg: '#422D46',
    bannerText: '#FAF8F5',
  },
};

export function getDefaultRingForTribe(tribeId: TribeId): TokenRingStyle {
  switch (tribeId) {
    case 'kamii':
    case 'naiat':
      return 'garnet';
    case 'equaar':
      return 'bronze';
    case 'vatraska':
      return 'brass';
    case 'canjar':
      return 'slate';
    case 'zarovan':
      return 'plum';
    case 'corvara':
    case 'mortu':
    default:
      return 'silver';
  }
}

interface PortraitSpec {
  bgTop: string;
  bgBottom: string;
  halo: string;
  cloak: string;
  cloakTrim: string;
  shirt: string;
  skin: string;
  skinShadow: string;
  hair: string;
  hairStyle: 'braids' | 'shortWave' | 'ringlets' | 'scarf' | 'hat' | 'hood' | 'longLoose' | 'tiedBack';
  facialHair?: 'moustache' | 'goateeMoustache' | 'stubble';
  eyesGlow?: boolean;
  timeGlitch?: boolean;
  scarfColor?: string;
  prop: 'hammer' | 'knives' | 'ravenFigurine' | 'horseWhip' | 'mareCrest' | 'mortar' | 'blowgun' | 'petals' | 'violin' | 'scarves' | 'keys' | 'lockpicks' | 'lens' | 'milestone' | 'sabre' | 'compass';
}

const SVG_PORTRAIT_SPECS: Record<string, PortraitSpec> = {
  'kamii-draga': {
    bgTop: '#4A5161',
    bgBottom: '#785046',
    halo: '#DFB695',
    cloak: '#6E2B3A',
    cloakTrim: '#C5B8A5',
    shirt: '#4A433F',
    skin: '#D2A88C',
    skinShadow: '#AD7F63',
    hair: '#696C75',
    hairStyle: 'scarf',
    scarfColor: '#7D2F3E',
    prop: 'hammer',
  },
  'kamii-radu': {
    bgTop: '#454A57',
    bgBottom: '#7D4E3B',
    halo: '#E3B486',
    cloak: '#5A3C2E',
    cloakTrim: '#9E795B',
    shirt: '#DCD5C9',
    skin: '#CE9F80',
    skinShadow: '#A6785B',
    hair: '#3A3D47',
    hairStyle: 'shortWave',
    facialHair: 'moustache',
    prop: 'hammer',
  },
  'kamii-mirela': {
    bgTop: '#566170',
    bgBottom: '#78736B',
    halo: '#D8CFC2',
    cloak: '#4E515E',
    cloakTrim: '#8E434E',
    shirt: '#CFC9BE',
    skin: '#D6AF96',
    skinShadow: '#B38970',
    hair: '#3D3B44',
    hairStyle: 'tiedBack',
    prop: 'knives',
  },
  'equaar-sorenza': {
    bgTop: '#5B6A6E',
    bgBottom: '#8C8879',
    halo: '#E6DEC8',
    cloak: '#6A5B4B',
    cloakTrim: '#944C44',
    shirt: '#E8E3D8',
    skin: '#C9A186',
    skinShadow: '#9E765D',
    hair: '#787C85',
    hairStyle: 'scarf',
    scarfColor: '#566A5E',
    prop: 'ravenFigurine',
  },
  'equaar-branko': {
    bgTop: '#526269',
    bgBottom: '#7D7B6C',
    halo: '#DCD7C4',
    cloak: '#6B4E39',
    cloakTrim: '#A48866',
    shirt: '#E3DED3',
    skin: '#C49476',
    skinShadow: '#996D52',
    hair: '#423E42',
    hairStyle: 'hat',
    facialHair: 'stubble',
    prop: 'horseWhip',
  },
  'equaar-zorka': {
    bgTop: '#5E6E74',
    bgBottom: '#878E82',
    halo: '#E4E2D5',
    cloak: '#546458',
    cloakTrim: '#B59D7E',
    shirt: '#ECE7DC',
    skin: '#D5AD92',
    skinShadow: '#B0856A',
    hair: '#453F44',
    hairStyle: 'longLoose',
    prop: 'mareCrest',
  },
  'vatraska-ksenia': {
    bgTop: '#4A5B57',
    bgBottom: '#6D7260',
    halo: '#D6DBC8',
    cloak: '#4A5B47',
    cloakTrim: '#9A8C68',
    shirt: '#D8D3C6',
    skin: '#C8A58E',
    skinShadow: '#9F7D67',
    hair: '#575A61',
    hairStyle: 'scarf',
    scarfColor: '#3E5242',
    prop: 'mortar',
  },
  'vatraska-toma': {
    bgTop: '#475754',
    bgBottom: '#65695B',
    halo: '#CBD3C2',
    cloak: '#4E5847',
    cloakTrim: '#8C7A5B',
    shirt: '#C9C4B6',
    skin: '#C29A80',
    skinShadow: '#96725B',
    hair: '#3E414A',
    hairStyle: 'shortWave',
    facialHair: 'stubble',
    prop: 'blowgun',
  },
  'vatraska-ljubica': {
    bgTop: '#516362',
    bgBottom: '#748272',
    halo: '#DCE6D8',
    cloak: '#596E5B',
    cloakTrim: '#B8C4A9',
    shirt: '#E5E0D5',
    skin: '#D9B69E',
    skinShadow: '#B59079',
    hair: '#4A4346',
    hairStyle: 'braids',
    prop: 'petals',
  },
  'naiat-vespera': {
    bgTop: '#4C5A6B',
    bgBottom: '#8C6245',
    halo: '#EBD09B',
    cloak: '#7D2C3D',
    cloakTrim: '#D1A04B',
    shirt: '#E3B962',
    skin: '#D6AA8E',
    skinShadow: '#AE8065',
    hair: '#3E3E47',
    hairStyle: 'tiedBack',
    prop: 'scarves',
  },
  'naiat-dorian': {
    bgTop: '#495366',
    bgBottom: '#7D4A4B',
    halo: '#E3C396',
    cloak: '#822D3C',
    cloakTrim: '#CCA358',
    shirt: '#EFE9DD',
    skin: '#D2A68C',
    skinShadow: '#A97D63',
    hair: '#363842',
    hairStyle: 'ringlets',
    facialHair: 'goateeMoustache',
    prop: 'violin',
  },
  'naiat-ilona': {
    bgTop: '#4A6373',
    bgBottom: '#875159',
    halo: '#E6CFAF',
    cloak: '#2E6E78',
    cloakTrim: '#D4A857',
    shirt: '#9E3746',
    skin: '#D8B097',
    skinShadow: '#B4886E',
    hair: '#3C3945',
    hairStyle: 'longLoose',
    prop: 'scarves',
  },
  'corvara-magda': {
    bgTop: '#4B5263',
    bgBottom: '#695264',
    halo: '#D6CCD9',
    cloak: '#573952',
    cloakTrim: '#AEB3BF',
    shirt: '#CFCAD4',
    skin: '#D6B4A2',
    skinShadow: '#B08C7B',
    hair: '#4B4E59',
    hairStyle: 'tiedBack',
    prop: 'keys',
  },
  'corvara-petre': {
    bgTop: '#464C5C',
    bgBottom: '#615466',
    halo: '#CFD2DB',
    cloak: '#454857',
    cloakTrim: '#8E6D7D',
    shirt: '#C8C5CE',
    skin: '#CCA28B',
    skinShadow: '#A37A64',
    hair: '#383B45',
    hairStyle: 'shortWave',
    facialHair: 'goateeMoustache',
    prop: 'keys',
  },
  'corvara-nicu': {
    bgTop: '#525C6E',
    bgBottom: '#746B75',
    halo: '#DBD8DE',
    cloak: '#524957',
    cloakTrim: '#9E8589',
    shirt: '#D8D4CC',
    skin: '#D7B29B',
    skinShadow: '#B38C74',
    hair: '#3F3D47',
    hairStyle: 'ringlets',
    prop: 'lockpicks',
  },
  'canjar-olena': {
    bgTop: '#3E4C63',
    bgBottom: '#5B5170',
    halo: '#CFE0F0',
    cloak: '#433F69',
    cloakTrim: '#B5C4D6',
    shirt: '#694058',
    skin: '#CBA692',
    skinShadow: '#A17C6A',
    hair: '#333642',
    hairStyle: 'scarf',
    scarfColor: '#3E4973',
    eyesGlow: true,
    prop: 'lens',
  },
  'canjar-tibor': {
    bgTop: '#3C4D63',
    bgBottom: '#5A677D',
    halo: '#D3E3F2',
    cloak: '#3F4C63',
    cloakTrim: '#9CB3CC',
    shirt: '#CFD8E3',
    skin: '#CFAF9B',
    skinShadow: '#A68674',
    hair: '#333742',
    hairStyle: 'shortWave',
    eyesGlow: true,
    prop: 'lens',
  },
  'zarovan-eva': {
    bgTop: '#45435E',
    bgBottom: '#73536B',
    halo: '#E8D5B7',
    cloak: '#5C3156',
    cloakTrim: '#C9A769',
    shirt: '#48395C',
    skin: '#CEA48B',
    skinShadow: '#A47A62',
    hair: '#383845',
    hairStyle: 'scarf',
    scarfColor: '#6E2B3A',
    eyesGlow: true,
    prop: 'milestone',
  },
  'zarovan-vasile': {
    bgTop: '#4B5769',
    bgBottom: '#727585',
    halo: '#DCE4EE',
    cloak: '#63656E',
    cloakTrim: '#9EA2AD',
    shirt: '#8E8A84',
    skin: '#D8B9A6',
    skinShadow: '#B49380',
    hair: '#3A3D47',
    hairStyle: 'hood',
    eyesGlow: true,
    prop: 'milestone',
  },
  'zarovan-sava': {
    bgTop: '#3D4659',
    bgBottom: '#5D5670',
    halo: '#D4DBE8',
    cloak: '#45415C',
    cloakTrim: '#B8C0CF',
    shirt: '#C8CDD9',
    skin: '#CCA996',
    skinShadow: '#A27F6E',
    hair: '#353844',
    hairStyle: 'tiedBack',
    eyesGlow: true,
    prop: 'sabre',
  },
  'mortu-anica': {
    bgTop: '#6B737D',
    bgBottom: '#93969A',
    halo: '#E4E5E6',
    cloak: '#6D717A',
    cloakTrim: '#A49F98',
    shirt: '#BDBAB4',
    skin: '#D4B7A8',
    skinShadow: '#AD8E7F',
    hair: '#4D4749',
    hairStyle: 'hood',
    prop: 'compass',
  },
  'mortu-gavril': {
    bgTop: '#5A6373',
    bgBottom: '#7E828E',
    halo: '#DCE1EB',
    cloak: '#555A69',
    cloakTrim: '#8A8396',
    shirt: '#C6C7CC',
    skin: '#D0B4A6',
    skinShadow: '#A78A7C',
    hair: '#434550',
    hairStyle: 'shortWave',
    facialHair: 'stubble',
    timeGlitch: true,
    prop: 'compass',
  },
};

function renderPropSvg(prop: PortraitSpec['prop'], accent: string) {
  switch (prop) {
    case 'hammer':
      return (
        <g transform="translate(216 218) rotate(-18)" opacity="0.9">
          <rect x="-4" y="0" width="8" height="46" rx="2" fill="#7D5E47" />
          <rect x="-18" y="-12" width="36" height="16" rx="3" fill="#525763" stroke={accent} strokeWidth="1.5" />
        </g>
      );
    case 'knives':
      return (
        <g transform="translate(215 218)" opacity="0.92">
          <path d="M-8 38 L2 -12 L10 38 Z" fill="#B5BCC9" stroke="#454A57" strokeWidth="1.5" />
          <path d="M8 42 L20 2 L24 42 Z" fill="#9AA2B0" stroke="#454A57" strokeWidth="1.5" />
        </g>
      );
    case 'ravenFigurine':
      return (
        <g transform="translate(212 222)" opacity="0.9">
          <path d="M-16 14 C-12 -6, 6 -14, 18 -6 C10 2, 14 14, 6 24 L-12 24 Z" fill="#E4D9C4" stroke="#5A4B3C" strokeWidth="1.5" />
          <circle cx="4" cy="-2" r="2" fill="#6E2B3A" />
          <circle cx="9" cy="-4" r="1.5" fill="#6E2B3A" />
          <circle cx="1" cy="-6" r="1.5" fill="#6E2B3A" />
        </g>
      );
    case 'horseWhip':
      return (
        <g transform="translate(212 214)" opacity="0.9">
          <path d="M-10 36 C-16 6, 12 -14, 18 8 C22 22, 4 28, -2 18" fill="none" stroke="#B58C5A" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="-14" y="28" width="7" height="22" rx="2" fill="#5B422E" />
        </g>
      );
    case 'mareCrest':
      return (
        <g transform="translate(214 218)" opacity="0.9">
          <path d="M-10 26 C-12 4, -2 -12, 12 -10 C8 0, 14 8, 8 18 L-2 26 Z" fill="#EDE9DF" stroke="#566458" strokeWidth="1.5" />
          <path d="M-8 0 C-14 4, -14 12, -8 18" fill="none" stroke="#6E856B" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'mortar':
      return (
        <g transform="translate(214 226)" opacity="0.92">
          <path d="M-16 0 L16 0 C14 18, 8 24, 0 24 C-8 24, -14 18, -16 0 Z" fill="#DCD6C6" stroke="#4A5B47" strokeWidth="1.5" />
          <line x1="-2" y1="2" x2="14" y2="-16" stroke="#8C7A5B" strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case 'blowgun':
      return (
        <g transform="translate(214 218) rotate(-28)" opacity="0.9">
          <rect x="-3" y="-22" width="6" height="68" rx="2" fill="#8E7958" stroke="#475447" strokeWidth="1.2" />
          <path d="M8 -10 L22 -4 L8 2 Z" fill="#6E2B3A" />
        </g>
      );
    case 'petals':
      return (
        <g transform="translate(214 222)" opacity="0.92">
          <ellipse cx="0" cy="-8" rx="6" ry="12" fill="#DCE6D8" stroke="#4E6650" strokeWidth="1.2" />
          <ellipse cx="-10" cy="4" rx="10" ry="6" fill="#C7D9C1" stroke="#4E6650" strokeWidth="1.2" />
          <ellipse cx="10" cy="4" rx="10" ry="6" fill="#C7D9C1" stroke="#4E6650" strokeWidth="1.2" />
          <circle cx="0" cy="2" r="4" fill="#6E2B3A" />
        </g>
      );
    case 'violin':
      return (
        <g transform="translate(214 222) rotate(14)" opacity="0.94">
          <path d="M-12 -10 C-16 -2, -8 4, -14 14 C-18 24, 18 24, 14 14 C8 4, 16 -2, 12 -10 C8 -18, -8 -18, -12 -10 Z" fill="#7D3A2A" stroke="#D1A65E" strokeWidth="1.5" />
          <line x1="0" y1="-28" x2="0" y2="20" stroke="#3D3840" strokeWidth="2.5" />
          <line x1="-20" y1="8" x2="22" y2="-10" stroke="#E8D5B7" strokeWidth="1.8" />
        </g>
      );
    case 'scarves':
      return (
        <g transform="translate(212 222)" opacity="0.9">
          <path d="M-18 -6 C-6 -18, 12 -6, 20 -16 C18 4, 6 12, -16 20 Z" fill="#D4A857" opacity="0.88" />
          <path d="M-14 6 C0 -4, 14 8, 22 -2 C18 16, 4 24, -14 28 Z" fill="#9E3746" opacity="0.88" />
        </g>
      );
    case 'keys':
      return (
        <g transform="translate(215 220) rotate(-12)" opacity="0.92">
          <circle cx="0" cy="-12" r="9" fill="none" stroke="#D1B272" strokeWidth="3" />
          <line x1="0" y1="-3" x2="0" y2="28" stroke="#D1B272" strokeWidth="3" />
          <line x1="0" y1="16" x2="9" y2="16" stroke="#D1B272" strokeWidth="2.5" />
          <line x1="0" y1="24" x2="7" y2="24" stroke="#D1B272" strokeWidth="2.5" />
        </g>
      );
    case 'lockpicks':
      return (
        <g transform="translate(214 222)" opacity="0.92">
          <path d="M-10 24 L-10 -12 L-2 -18" fill="none" stroke="#C5CBD6" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M4 26 L4 -10 L12 -6" fill="none" stroke="#9EA6B5" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'lens':
      return (
        <g transform="translate(214 222)" opacity="0.92">
          <circle cx="0" cy="0" r="14" fill="#9BB5CE" fillOpacity="0.35" stroke="#DCE8F5" strokeWidth="2" />
          <circle cx="-4" cy="-4" r="4" fill="#FAF8F5" opacity="0.65" />
          <line x1="10" y1="10" x2="20" y2="22" stroke="#565F73" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'milestone':
      return (
        <g transform="translate(214 224)" opacity="0.9">
          <path d="M-14 24 L-12 -8 C-10 -18, 10 -18, 12 -8 L14 24 Z" fill="#A8ADB8" stroke="#4D5363" strokeWidth="1.5" />
          <path d="M-5 -2 L5 -2 M0 -7 L0 9" stroke="#5C6273" strokeWidth="1.8" />
        </g>
      );
    case 'sabre':
      return (
        <g transform="translate(214 220) rotate(16)" opacity="0.94">
          <path d="M-4 28 C-2 8, 4 -10, 14 -26 C8 -6, 6 10, 4 28 Z" fill="#DCE2EC" stroke="#485063" strokeWidth="1.4" />
          <line x1="-10" y1="26" x2="10" y2="26" stroke="#C9A769" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'compass':
    default:
      return (
        <g transform="translate(214 222)" opacity="0.92">
          <circle cx="0" cy="0" r="14" fill="#ECEAE3" stroke="#7C6342" strokeWidth="2.5" />
          <polygon points="0,-10 3,0 0,10 -3,0" fill="#6E2B3A" />
          <circle cx="0" cy="0" r="2" fill="#414552" />
        </g>
      );
  }
}

const VARIANT_BACKDROPS: Array<{ bgTop: string; bgBottom: string; halo: string }> = [
  { bgTop: '#4A5161', bgBottom: '#7A5448', halo: '#E8CFAF' },
  { bgTop: '#3E4C63', bgBottom: '#635A78', halo: '#D4E2F2' },
  { bgTop: '#4A5B57', bgBottom: '#787863', halo: '#DEE3CE' },
  { bgTop: '#564758', bgBottom: '#87575F', halo: '#EED6C4' },
  { bgTop: '#485A66', bgBottom: '#7B7E85', halo: '#E4EAEF' },
  { bgTop: '#5C4B42', bgBottom: '#8C6B50', halo: '#F0DEC0' },
];

export function buildArchivalPortraitSvgString(npc: NpcCharacter, variantSeed = 0): string {
  const base = SVG_PORTRAIT_SPECS[npc.id] ?? SVG_PORTRAIT_SPECS['kamii-draga'];
  const paletteOverride =
    variantSeed > 0 ? VARIANT_BACKDROPS[Math.abs(variantSeed) % VARIANT_BACKDROPS.length] : null;
  const s = paletteOverride ? { ...base, ...paletteOverride } : base;

  const isChild = npc.id === 'zarovan-vasile';
  const headY = isChild ? 124 : 112;
  const headRy = isChild ? 36 : 42;
  const headRx = isChild ? 30 : 34;
  const haloRadius = variantSeed > 0 ? 70 + (variantSeed % 14) : 76;
  const haloDash = variantSeed % 2 === 1 ? '6 4' : '3 5';

  const hairBack = (() => {
    switch (s.hairStyle) {
      case 'braids':
        return `<path d="M90 ${headY} C82 145, 76 178, 86 212 C94 212, 98 182, 102 152 Z M166 ${headY} C174 145, 180 178, 170 212 C162 212, 158 182, 154 152 Z" fill="${s.hair}" />`;
      case 'longLoose':
        return `<path d="M84 ${headY - 12} C74 142, 74 188, 88 220 L168 220 C182 188, 182 142, 172 ${headY - 12} C164 62, 92 62, 84 ${headY - 12} Z" fill="${s.hair}" />`;
      case 'ringlets':
        return `<path d="M86 ${headY - 10} C78 124, 82 154, 94 166 L162 166 C174 154, 178 124, 170 ${headY - 10} C162 66, 94 66, 86 ${headY - 10} Z" fill="${s.hair}" />`;
      case 'hood':
        return `<path d="M72 192 C70 112, 86 64, 128 60 C170 64, 186 112, 184 192 Z" fill="${s.cloak}" stroke="${s.cloakTrim}" stroke-width="2" />`;
      case 'scarf':
        return `<path d="M82 168 C78 106, 94 66, 128 62 C162 66, 178 106, 174 168 L164 196 L92 196 Z" fill="${s.scarfColor ?? s.cloak}" stroke="${s.cloakTrim}" stroke-width="1.5" />`;
      default:
        return `<ellipse cx="128" cy="${headY - 8}" rx="${headRx + 9}" ry="${headRy + 6}" fill="${s.hair}" />`;
    }
  })();

  const hairFront = (() => {
    switch (s.hairStyle) {
      case 'hat':
        return `
          <ellipse cx="128" cy="${headY - 26}" rx="64" ry="12" fill="#4A3B31" stroke="${s.cloakTrim}" stroke-width="1.5" />
          <path d="M90 ${headY - 26} C94 ${headY - 62}, 162 ${headY - 62}, 166 ${headY - 26} Z" fill="#594639" />
          <path d="M92 ${headY - 32} Q128 ${headY - 26} 164 ${headY - 32}" fill="none" stroke="${s.cloakTrim}" stroke-width="3" />
        `;
      case 'scarf':
        return `
          <path d="M92 ${headY - 16} C106 ${headY - 36}, 150 ${headY - 36}, 164 ${headY - 16} C152 ${headY - 40}, 104 ${headY - 40}, 92 ${headY - 16} Z" fill="${s.hair}" />
          <path d="M84 ${headY - 22} C104 ${headY - 52}, 152 ${headY - 52}, 172 ${headY - 22} C154 ${headY - 36}, 102 ${headY - 36}, 84 ${headY - 22} Z" fill="${s.scarfColor ?? s.cloak}" />
        `;
      case 'hood':
        return `<path d="M94 ${headY - 14} C106 ${headY - 38}, 150 ${headY - 38}, 162 ${headY - 14} C148 ${headY - 28}, 108 ${headY - 28}, 94 ${headY - 14} Z" fill="${s.hair}" />`;
      default:
        return `<path d="M91 ${headY - 10} C96 ${headY - 48}, 160 ${headY - 48}, 165 ${headY - 10} C150 ${headY - 30}, 106 ${headY - 30}, 91 ${headY - 10} Z" fill="${s.hair}" />`;
    }
  })();

  const facialHairMarkup =
    s.facialHair === 'moustache'
      ? `<path d="M111 ${headY + 18} Q128 ${headY + 12} 145 ${headY + 18} Q136 ${headY + 23} 128 ${headY + 20} Q120 ${headY + 23} 111 ${headY + 18} Z" fill="${s.hair}" />`
      : s.facialHair === 'goateeMoustache'
        ? `<path d="M106 ${headY + 18} Q128 ${headY + 12} 150 ${headY + 18} Q138 ${headY + 22} 128 ${headY + 19} Q118 ${headY + 22} 106 ${headY + 18} Z" fill="${s.hair}" />
           <path d="M120 ${headY + 30} Q128 ${headY + 42} 136 ${headY + 30} Z" fill="${s.hair}" />`
        : s.facialHair === 'stubble'
          ? `<path d="M100 ${headY + 16} C104 ${headY + 38}, 152 ${headY + 38}, 156 ${headY + 16} C146 ${headY + 32}, 110 ${headY + 32}, 100 ${headY + 16} Z" fill="${s.hair}" opacity="0.28" />`
          : '';

  const eyeFill = s.eyesGlow ? '#E4F0FA' : '#333642';
  const glitchOverlay = s.timeGlitch
    ? `<g opacity="0.28" transform="translate(8 -3)"><ellipse cx="128" cy="${headY}" rx="${headRx}" ry="${headRy}" fill="#9BB5CE" /><path d="M52 256 C56 196, 86 172, 128 172 C170 172, 200 196, 204 256 Z" fill="#9BB5CE" /></g>`
    : '';

  const variantArch =
    variantSeed > 0
      ? `<path d="M36 256 L36 108 C36 52, 82 22, 128 22 C174 22, 220 52, 220 108 L220 256" fill="none" stroke="${s.halo}" stroke-opacity="0.28" stroke-width="1.6" />`
      : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="512" height="512">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${s.bgTop}" />
        <stop offset="100%" stop-color="${s.bgBottom}" />
      </linearGradient>
      <radialGradient id="halo" cx="50%" cy="42%" r="48%">
        <stop offset="0%" stop-color="${s.halo}" stop-opacity="0.58" />
        <stop offset="100%" stop-color="${s.halo}" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect width="256" height="256" fill="url(#bg)" />
    <rect width="256" height="256" fill="url(#halo)" />
    <path d="M0 192 Q64 166 128 184 T256 178 L256 256 L0 256 Z" fill="#FAF8F4" opacity="0.09" />
    <path d="M0 214 Q74 194 148 208 T256 198 L256 256 L0 256 Z" fill="#FAF8F4" opacity="0.07" />
    ${variantArch}
    <circle cx="128" cy="${headY}" r="${haloRadius}" fill="none" stroke="${s.halo}" stroke-opacity="0.26" stroke-width="1.2" stroke-dasharray="${haloDash}" />
    ${glitchOverlay}
    ${hairBack}
    <path d="M44 256 C48 194, 84 168, 128 168 C172 168, 208 194, 212 256 Z" fill="${s.cloak}" />
    <path d="M98 172 L128 228 L158 172 Z" fill="${s.shirt}" />
    <path d="M84 176 L128 242 L172 176" fill="none" stroke="${s.cloakTrim}" stroke-width="4" stroke-linecap="round" />
    <rect x="115" y="${headY + headRy - 10}" width="26" height="30" rx="10" fill="${s.skinShadow}" />
    <ellipse cx="128" cy="${headY}" rx="${headRx}" ry="${headRy}" fill="${s.skin}" />
    <path d="M128 ${headY - headRy} C152 ${headY - headRy}, ${128 + headRx} ${headY - 12}, ${128 + headRx} ${headY} C${128 + headRx} ${headY + 24}, 148 ${headY + headRy}, 128 ${headY + headRy} C138 ${headY + 26}, 142 ${headY - 16}, 128 ${headY - headRy} Z" fill="${s.skinShadow}" opacity="0.32" />
    ${hairFront}
    <path d="M107 ${headY - 7} Q115 ${headY - 11} 122 ${headY - 7}" fill="none" stroke="${s.hair}" stroke-width="2.2" stroke-linecap="round" />
    <path d="M134 ${headY - 7} Q141 ${headY - 11} 149 ${headY - 7}" fill="none" stroke="${s.hair}" stroke-width="2.2" stroke-linecap="round" />
    <ellipse cx="115" cy="${headY}" rx="4.2" ry="${s.eyesGlow ? 2.4 : 3}" fill="${eyeFill}" />
    <ellipse cx="141" cy="${headY}" rx="4.2" ry="${s.eyesGlow ? 2.4 : 3}" fill="${eyeFill}" />
    <path d="M128 ${headY - 1} L125 ${headY + 11} L131 ${headY + 12}" fill="none" stroke="${s.skinShadow}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M118 ${headY + 21} Q128 ${headY + 25} 138 ${headY + 21}" fill="none" stroke="#7E4C46" stroke-width="2" stroke-linecap="round" />
    ${facialHairMarkup}
  </svg>`;
}

export function NpcPortraitArt({
  npc,
  customVisual,
  className = 'w-full h-full',
  showPropEmblem = true,
}: {
  npc: NpcCharacter;
  customVisual?: CustomNpcVisual;
  className?: string;
  showPropEmblem?: boolean;
}) {
  const safeCustomSrc =
    customVisual?.imageDataUrl && isSafePortraitSrc(customVisual.imageDataUrl)
      ? customVisual.imageDataUrl
      : undefined;
  const resolvedSrc = safeCustomSrc ?? npc.portraitImage;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedSrc]);

  const s = SVG_PORTRAIT_SPECS[npc.id] ?? SVG_PORTRAIT_SPECS['kamii-draga'];
  const isChild = npc.id === 'zarovan-vasile';
  const headY = isChild ? 124 : 112;
  const headRy = isChild ? 36 : 42;
  const headRx = isChild ? 30 : 34;

  if (resolvedSrc && !imgFailed) {
    return (
      <img
        src={resolvedSrc}
        alt={`Portrait of ${npc.name}`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        style={
          !safeCustomSrc && npc.portraitCropScale
            ? { transform: `scale(${npc.portraitCropScale})` }
            : undefined
        }
        className={`${className} object-cover object-top select-none`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 256 256"
      role="img"
      aria-label={`Archival portrait of ${npc.name}`}
      className={`${className} block select-none`}
    >
      <defs>
        <linearGradient id={`bg-${npc.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={s.bgTop} />
          <stop offset="100%" stopColor={s.bgBottom} />
        </linearGradient>
        <radialGradient id={`halo-${npc.id}`} cx="50%" cy="42%" r="48%">
          <stop offset="0%" stopColor={s.halo} stopOpacity="0.58" />
          <stop offset="100%" stopColor={s.halo} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="256" height="256" fill={`url(#bg-${npc.id})`} />
      <rect width="256" height="256" fill={`url(#halo-${npc.id})`} />

      {/* Atmospheric Barovian Mist Bands */}
      <path d="M0 192 Q64 166 128 184 T256 178 L256 256 L0 256 Z" fill="#FAF8F4" opacity="0.1" />
      <path d="M0 214 Q74 194 148 208 T256 198 L256 256 L0 256 Z" fill="#FAF8F4" opacity="0.08" />

      {/* Subtle Engraved Halo */}
      <circle
        cx="128"
        cy={headY}
        r="76"
        fill="none"
        stroke={s.halo}
        strokeOpacity="0.24"
        strokeWidth="1.2"
        strokeDasharray="3 5"
      />

      {/* Residual Zarovan Time-Glitch Ghost Silhouette */}
      {s.timeGlitch && (
        <g opacity="0.3" transform="translate(8 -3)">
          <ellipse cx="128" cy={headY} rx={headRx} ry={headRy} fill="#9BB5CE" />
          <path d="M52 256 C56 196, 86 172, 128 172 C170 172, 200 196, 204 256 Z" fill="#9BB5CE" />
        </g>
      )}

      {/* Back Hair / Hood / Headscarf */}
      {s.hairStyle === 'braids' && (
        <path
          d={`M90 ${headY} C82 145, 76 178, 86 212 C94 212, 98 182, 102 152 Z M166 ${headY} C174 145, 180 178, 170 212 C162 212, 158 182, 154 152 Z`}
          fill={s.hair}
        />
      )}
      {s.hairStyle === 'longLoose' && (
        <path
          d={`M84 ${headY - 12} C74 142, 74 188, 88 220 L168 220 C182 188, 182 142, 172 ${headY - 12} C164 62, 92 62, 84 ${headY - 12} Z`}
          fill={s.hair}
        />
      )}
      {s.hairStyle === 'ringlets' && (
        <path
          d={`M86 ${headY - 10} C78 124, 82 154, 94 166 L162 166 C174 154, 178 124, 170 ${headY - 10} C162 66, 94 66, 86 ${headY - 10} Z`}
          fill={s.hair}
        />
      )}
      {s.hairStyle === 'hood' && (
        <path
          d="M72 192 C70 112, 86 64, 128 60 C170 64, 186 112, 184 192 Z"
          fill={s.cloak}
          stroke={s.cloakTrim}
          strokeWidth="2"
        />
      )}
      {s.hairStyle === 'scarf' && (
        <path
          d="M82 168 C78 106, 94 66, 128 62 C162 66, 178 106, 174 168 L164 196 L92 196 Z"
          fill={s.scarfColor ?? s.cloak}
          stroke={s.cloakTrim}
          strokeWidth="1.5"
        />
      )}
      {(s.hairStyle === 'shortWave' || s.hairStyle === 'tiedBack' || s.hairStyle === 'hat') && (
        <ellipse cx="128" cy={headY - 8} rx={headRx + 9} ry={headRy + 6} fill={s.hair} />
      )}

      {/* Shoulders, Cloak & Shirt */}
      <path d="M44 256 C48 194, 84 168, 128 168 C172 168, 208 194, 212 256 Z" fill={s.cloak} />
      <path d="M98 172 L128 228 L158 172 Z" fill={s.shirt} />
      <path
        d="M84 176 L128 242 L172 176"
        fill="none"
        stroke={s.cloakTrim}
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Neck & Face */}
      <rect x="115" y={headY + headRy - 10} width="26" height="30" rx="10" fill={s.skinShadow} />
      <ellipse cx="128" cy={headY} rx={headRx} ry={headRy} fill={s.skin} />
      <path
        d={`M128 ${headY - headRy} C152 ${headY - headRy}, ${128 + headRx} ${headY - 12}, ${128 + headRx} ${headY} C${128 + headRx} ${headY + 24}, 148 ${headY + headRy}, 128 ${headY + headRy} C138 ${headY + 26}, 142 ${headY - 16}, 128 ${headY - headRy} Z`}
        fill={s.skinShadow}
        opacity="0.3"
      />

      {/* Front Hair / Hat / Scarf Edge */}
      {s.hairStyle === 'hat' ? (
        <>
          <ellipse
            cx="128"
            cy={headY - 26}
            rx="64"
            ry="12"
            fill="#4A3B31"
            stroke={s.cloakTrim}
            strokeWidth="1.5"
          />
          <path
            d={`M90 ${headY - 26} C94 ${headY - 62}, 162 ${headY - 62}, 166 ${headY - 26} Z`}
            fill="#594639"
          />
          <path
            d={`M92 ${headY - 32} Q128 ${headY - 26} 164 ${headY - 32}`}
            fill="none"
            stroke={s.cloakTrim}
            strokeWidth="3"
          />
        </>
      ) : s.hairStyle === 'scarf' ? (
        <>
          <path
            d={`M92 ${headY - 16} C106 ${headY - 36}, 150 ${headY - 36}, 164 ${headY - 16} C152 ${headY - 40}, 104 ${headY - 40}, 92 ${headY - 16} Z`}
            fill={s.hair}
          />
          <path
            d={`M84 ${headY - 22} C104 ${headY - 52}, 152 ${headY - 52}, 172 ${headY - 22} C154 ${headY - 36}, 102 ${headY - 36}, 84 ${headY - 22} Z`}
            fill={s.scarfColor ?? s.cloak}
          />
        </>
      ) : (
        <path
          d={`M91 ${headY - 10} C96 ${headY - 48}, 160 ${headY - 48}, 165 ${headY - 10} C150 ${headY - 30}, 106 ${headY - 30}, 91 ${headY - 10} Z`}
          fill={s.hair}
        />
      )}

      {/* Brows, Eyes, Nose, Mouth */}
      <path
        d={`M107 ${headY - 7} Q115 ${headY - 11} 122 ${headY - 7}`}
        fill="none"
        stroke={s.hair}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d={`M134 ${headY - 7} Q141 ${headY - 11} 149 ${headY - 7}`}
        fill="none"
        stroke={s.hair}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <ellipse cx="115" cy={headY} rx="4.2" ry={s.eyesGlow ? 2.4 : 3} fill={s.eyesGlow ? '#E4F0FA' : '#333642'} />
      <ellipse cx="141" cy={headY} rx="4.2" ry={s.eyesGlow ? 2.4 : 3} fill={s.eyesGlow ? '#E4F0FA' : '#333642'} />
      <path
        d={`M128 ${headY - 1} L125 ${headY + 11} L131 ${headY + 12}`}
        fill="none"
        stroke={s.skinShadow}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M118 ${headY + 21} Q128 ${headY + 25} 138 ${headY + 21}`}
        fill="none"
        stroke="#7E4C46"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Facial Hair */}
      {s.facialHair === 'moustache' && (
        <path
          d={`M111 ${headY + 18} Q128 ${headY + 12} 145 ${headY + 18} Q136 ${headY + 23} 128 ${headY + 20} Q120 ${headY + 23} 111 ${headY + 18} Z`}
          fill={s.hair}
        />
      )}
      {s.facialHair === 'goateeMoustache' && (
        <>
          <path
            d={`M106 ${headY + 18} Q128 ${headY + 12} 150 ${headY + 18} Q138 ${headY + 22} 128 ${headY + 19} Q118 ${headY + 22} 106 ${headY + 18} Z`}
            fill={s.hair}
          />
          <path d={`M120 ${headY + 30} Q128 ${headY + 42} 136 ${headY + 30} Z`} fill={s.hair} />
        </>
      )}
      {s.facialHair === 'stubble' && (
        <path
          d={`M100 ${headY + 16} C104 ${headY + 38}, 152 ${headY + 38}, 156 ${headY + 16} C146 ${headY + 32}, 110 ${headY + 32}, 100 ${headY + 16} Z`}
          fill={s.hair}
          opacity="0.28"
        />
      )}

      {/* Signature Prop Emblem */}
      {showPropEmblem && renderPropSvg(s.prop, s.cloakTrim)}
    </svg>
  );
}

/** Compact circular profile picture avatar for cards, roster rows, and headers */
export function NpcAvatar({
  npc,
  customVisual,
  size = 'md',
  hpRatio,
}: {
  npc: NpcCharacter;
  customVisual?: CustomNpcVisual;
  size?: 'sm' | 'md' | 'lg';
  hpRatio?: number;
}) {
  const sizeClass =
    size === 'sm' ? 'w-10 h-10' : size === 'lg' ? 'w-16 h-16' : 'w-12 h-12';
  const ringColor =
    hpRatio === undefined
      ? 'border-[#C9C4B8]'
      : hpRatio <= 0
        ? 'border-[#8E1F2E]'
        : hpRatio <= 0.5
          ? 'border-[#B86E1D]'
          : 'border-[#6E2B3A]/55';

  return (
    <div
      className={`${sizeClass} rounded-full overflow-hidden border-2 ${ringColor} bg-[#E5E2D9] shrink-0`}
    >
      <NpcPortraitArt npc={npc} customVisual={customVisual} showPropEmblem={false} />
    </div>
  );
}

/** Authentic VTT circular tabletop token preview with ornate engraved ring & optional live HP arc */
export function NpcTokenPreview({
  npc,
  customVisual,
  ringStyle,
  showNameBanner = true,
  hpPercent,
  size = 152,
}: {
  npc: NpcCharacter;
  customVisual?: CustomNpcVisual;
  ringStyle: TokenRingStyle;
  showNameBanner?: boolean;
  hpPercent?: number;
  size?: number;
}) {
  const ring = TOKEN_RING_STYLES[ringStyle] ?? TOKEN_RING_STYLES.garnet;
  const shortName = npc.name.split('(')[0].trim();
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const hpDash = hpPercent !== undefined ? (hpPercent / 100) * circumference : circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center select-none"
      style={{ width: size, height: size }}
    >
      {/* Clipped Circular Portrait Inside Token */}
      <div
        className="rounded-full overflow-hidden bg-[#E5E2D9]"
        style={{ width: size * 0.84, height: size * 0.84 }}
      >
        <NpcPortraitArt npc={npc} customVisual={customVisual} showPropEmblem={false} />
      </div>

      {/* Ornate VTT Engraved Metallic Ring Overlay */}
      <svg
        viewBox="0 0 200 200"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <circle cx="100" cy="100" r="95" fill="none" stroke={ring.outer} strokeWidth="10" />
        <circle cx="100" cy="100" r="89" fill="none" stroke={ring.mid} strokeWidth="3.5" />
        <circle cx="100" cy="100" r="85" fill="none" stroke={ring.inner} strokeWidth="1.5" />

        {/* Cardinal compass ticks */}
        <line x1="100" y1="3" x2="100" y2="12" stroke={ring.tick} strokeWidth="2.5" strokeLinecap="round" />
        <line x1="100" y1="188" x2="100" y2="197" stroke={ring.tick} strokeWidth="2.5" strokeLinecap="round" />
        <line x1="3" y1="100" x2="12" y2="100" stroke={ring.tick} strokeWidth="2.5" strokeLinecap="round" />
        <line x1="188" y1="100" x2="197" y2="100" stroke={ring.tick} strokeWidth="2.5" strokeLinecap="round" />

        {/* Live HP Arc (optional) */}
        {hpPercent !== undefined && (
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke={hpPercent <= 25 ? '#8E1F2E' : hpPercent <= 55 ? '#C47E27' : '#2C7A4B'}
            strokeWidth="3.5"
            strokeDasharray={`${hpDash} ${circumference}`}
            strokeLinecap="round"
            transform="rotate(-90 100 100)"
          />
        )}

        {/* Curved bottom nameplate banner */}
        {showNameBanner && (
          <g>
            <rect
              x="34"
              y="164"
              width="132"
              height="22"
              rx="11"
              fill={ring.bannerBg}
              stroke={ring.inner}
              strokeWidth="1.5"
            />
            <text
              x="100"
              y="179"
              textAnchor="middle"
              fill={ring.bannerText}
              fontSize="10.5"
              fontWeight="600"
              fontFamily="DM Sans, sans-serif"
            >
              {shortName.length > 18 ? `${shortName.slice(0, 17)}…` : shortName}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

/** Export a crisp 512x512 PNG for any NPC (VTT Token, Portrait, or Profile Picture) */
export async function downloadNpcAssetPng(
  npc: NpcCharacter,
  variant: 'token' | 'portrait' | 'avatar',
  ringStyle: TokenRingStyle,
  showNameBanner: boolean,
  customVisual?: CustomNpcVisual,
): Promise<void> {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const safeCustomSrc =
    customVisual?.imageDataUrl && isSafePortraitSrc(customVisual.imageDataUrl)
      ? customVisual.imageDataUrl
      : undefined;

  const loadSourceImage = async (): Promise<HTMLImageElement> => {
    const loadUrl = (url: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = url;
      });

    const preferredSrc = safeCustomSrc ?? npc.portraitImage;
    if (preferredSrc) {
      try {
        return await loadUrl(preferredSrc);
      } catch {
        // Fall through to SVG portrait
      }
    }
    const svgString = buildArchivalPortraitSvgString(npc);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      return await loadUrl(url);
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const img = await loadSourceImage();
  const scale = !safeCustomSrc && npc.portraitCropScale ? npc.portraitCropScale : 1;
  const drawScaledImage = (drawSize: number, offset: number) => {
    const scaled = drawSize * scale;
    const shift = (scaled - drawSize) / 2;
    ctx.drawImage(img, offset - shift, offset - shift, scaled, scaled);
  };

  if (variant === 'portrait') {
    drawScaledImage(size, 0);
    // Subtle archival border
    ctx.strokeStyle = '#6E2B3A';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, size - 10, size - 10);
  } else if (variant === 'avatar') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 8, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    drawScaledImage(size, 0);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 8, 0, Math.PI * 2);
    ctx.strokeStyle = TOKEN_RING_STYLES[ringStyle].outer;
    ctx.lineWidth = 12;
    ctx.stroke();
  } else {
    // VTT Token with transparent outer corners + ornate engraved metallic border
    const ring = TOKEN_RING_STYLES[ringStyle];
    const center = size / 2;
    const innerRadius = size * 0.42;

    ctx.save();
    ctx.beginPath();
    ctx.arc(center, center, innerRadius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    drawScaledImage(size * 0.86, size * 0.07);
    ctx.restore();

    // Outer thick metallic ring
    ctx.beginPath();
    ctx.arc(center, center, size * 0.468, 0, Math.PI * 2);
    ctx.strokeStyle = ring.outer;
    ctx.lineWidth = 28;
    ctx.stroke();

    // Mid accent bevel
    ctx.beginPath();
    ctx.arc(center, center, size * 0.438, 0, Math.PI * 2);
    ctx.strokeStyle = ring.mid;
    ctx.lineWidth = 9;
    ctx.stroke();

    // Inner hairline highlight
    ctx.beginPath();
    ctx.arc(center, center, size * 0.42, 0, Math.PI * 2);
    ctx.strokeStyle = ring.inner;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Cardinal compass ticks
    ctx.strokeStyle = ring.tick;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    const ticks: Array<[number, number, number, number]> = [
      [center, 8, center, 30],
      [center, size - 30, center, size - 8],
      [8, center, 30, center],
      [size - 30, center, size - 8, center],
    ];
    for (const [x1, y1, x2, y2] of ticks) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    if (showNameBanner) {
      const shortName = npc.name.split('(')[0].trim();
      const label = shortName.length > 18 ? `${shortName.slice(0, 17)}…` : shortName;
      const bw = 328;
      const bh = 54;
      const bx = (size - bw) / 2;
      const by = size - 88;

      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 27);
      ctx.fillStyle = ring.bannerBg;
      ctx.fill();
      ctx.strokeStyle = ring.inner;
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = ring.bannerText;
      ctx.font = '600 25px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, center, by + bh / 2 + 1);
    }
  }

  const slug = npc.id.replace(/[^a-z0-9-]/gi, '-');
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = `${slug}-${variant}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/** Interactive Portrait / VTT Token / Profile Picture Showcase Widget embedded on each NPC Sheet */
export function NpcVisualStudio({
  npc,
  customVisual,
  hpPercent,
  onUploadPortrait,
  onGeneratePortrait,
  onResetPortrait,
  onUpdatePrefs,
}: {
  npc: NpcCharacter;
  customVisual?: CustomNpcVisual;
  hpPercent: number;
  onUploadPortrait?: (file: File) => Promise<void>;
  onGeneratePortrait?: (style: PortraitGenStyle) => Promise<void>;
  onResetPortrait?: () => Promise<void>;
  onUpdatePrefs?: (prefs: { ringStyle?: TokenRingStyle; showNameBanner?: boolean }) => void;
}) {
  const [view, setView] = useState<'portrait' | 'token' | 'avatar'>('token');
  const [genStyle, setGenStyle] = useState<PortraitGenStyle>(
    customVisual?.genStyle ?? 'candlelit-oil',
  );
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloadedTag, setDownloadedTag] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const ringStyle: TokenRingStyle = customVisual?.ringStyle ?? getDefaultRingForTribe(npc.tribeId);
  const showBanner = customVisual?.showNameBanner ?? true;
  const hasCustomImage = Boolean(customVisual?.imageDataUrl);

  const sourceLabel = customVisual?.imageDataUrl
    ? customVisual.source === 'upload'
      ? 'Uploaded Art'
      : customVisual.styleLabel ?? 'Generated Token'
    : npc.portraitImage
      ? 'Oil Portrait'
      : 'Archival Plate';

  const handleDownload = async (variant: 'token' | 'portrait' | 'avatar') => {
    await downloadNpcAssetPng(npc, variant, ringStyle, showBanner, customVisual);
    setDownloadedTag(variant);
    window.setTimeout(() => setDownloadedTag(null), 2000);
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file || !onUploadPortrait) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      await onUploadPortrait(file);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleGenerate = async () => {
    if (!onGeneratePortrait) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      await onGeneratePortrait(genStyle);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not generate token.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#D6D2C7] bg-[#FFFFFF] p-4 space-y-3.5">
      {/* Mode Switcher Tabs */}
      <div className="flex items-center justify-between gap-2 border-b border-[#ECE9E1] pb-2.5">
        <div className="inline-flex rounded-md bg-[#ECEAE3] p-0.5 border border-[#D6D2C7]">
          <button
            type="button"
            onClick={() => setView('token')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              view === 'token'
                ? 'bg-[#6E2B3A] text-[#FAF8F5]'
                : 'text-[#52555E] hover:text-[#2D3038]'
            }`}
          >
            <CircleDot className="w-3.5 h-3.5" />
            VTT Token
          </button>
          <button
            type="button"
            onClick={() => setView('portrait')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              view === 'portrait'
                ? 'bg-[#6E2B3A] text-[#FAF8F5]'
                : 'text-[#52555E] hover:text-[#2D3038]'
            }`}
          >
            <UserSquare2 className="w-3.5 h-3.5" />
            Portrait
          </button>
          <button
            type="button"
            onClick={() => setView('avatar')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              view === 'avatar'
                ? 'bg-[#6E2B3A] text-[#FAF8F5]'
                : 'text-[#52555E] hover:text-[#2D3038]'
            }`}
          >
            <UserCircle2 className="w-3.5 h-3.5" />
            Profile
          </button>
        </div>

        <span className="text-[11px] text-[#646770] truncate hidden sm:inline">
          {sourceLabel}
        </span>
      </div>

      {/* Visual Canvas Area */}
      <div className="flex flex-col items-center justify-center py-2">
        {view === 'portrait' && (
          <div className="w-48 h-48 sm:w-52 sm:h-52 rounded-lg overflow-hidden border border-[#CFCAC0] bg-[#ECEAE3]">
            <NpcPortraitArt npc={npc} customVisual={customVisual} />
          </div>
        )}

        {view === 'token' && (
          <div className="space-y-3 flex flex-col items-center">
            <NpcTokenPreview
              npc={npc}
              customVisual={customVisual}
              ringStyle={ringStyle}
              showNameBanner={showBanner}
              hpPercent={hpPercent}
              size={176}
            />
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {(Object.keys(TOKEN_RING_STYLES) as TokenRingStyle[]).map((styleKey) => (
                <button
                  key={styleKey}
                  type="button"
                  onClick={() => onUpdatePrefs?.({ ringStyle: styleKey })}
                  className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap ${
                    ringStyle === styleKey
                      ? 'bg-[#F8ECEE] border-[#B97A88] text-[#6E2B3A]'
                      : 'bg-[#F7F6F2] border-[#D6D2C7] text-[#52555E] hover:text-[#2D3038]'
                  }`}
                >
                  {TOKEN_RING_STYLES[styleKey].label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => onUpdatePrefs?.({ showNameBanner: !showBanner })}
                className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap ${
                  showBanner
                    ? 'bg-[#FFFFFF] border-[#6E2B3A] text-[#2D3038]'
                    : 'bg-[#F7F6F2] border-[#D6D2C7] text-[#646770]'
                }`}
              >
                {showBanner ? 'Nameplate On' : 'Nameplate Off'}
              </button>
            </div>
          </div>
        )}

        {view === 'avatar' && (
          <div className="flex items-center justify-center gap-5 py-4">
            <div className="text-center space-y-1.5">
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#6E2B3A] bg-[#ECEAE3] mx-auto">
                <NpcPortraitArt npc={npc} customVisual={customVisual} showPropEmblem={false} />
              </div>
              <p className="text-[11px] text-[#646770]">Round Avatar</p>
            </div>
            <div className="text-center space-y-1.5">
              <div className="w-24 h-24 rounded-xl overflow-hidden border border-[#CFCAC0] bg-[#ECEAE3] mx-auto">
                <NpcPortraitArt npc={npc} customVisual={customVisual} showPropEmblem={false} />
              </div>
              <p className="text-[11px] text-[#646770]">Square Profile</p>
            </div>
          </div>
        )}
      </div>

      {/* Upload & Generate Unique Token Controls */}
      {(onUploadPortrait || onGeneratePortrait) && (
        <div className="pt-2.5 border-t border-[#ECE9E1] space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {onGeneratePortrait && (
              <select
                value={genStyle}
                onChange={(e) => setGenStyle(e.target.value as PortraitGenStyle)}
                aria-label="Portrait token finish style"
                className="flex-1 min-w-[125px] rounded-md border border-[#D6D2C7] bg-[#F7F6F2] px-2 py-1.5 text-xs text-[#2D3038] focus:outline-none focus:border-[#6E2B3A]"
              >
                {PORTRAIT_GEN_STYLES.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.label}
                  </option>
                ))}
              </select>
            )}

            {onGeneratePortrait && (
              <button
                type="button"
                disabled={busy}
                onClick={handleGenerate}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md bg-[#6E2B3A] text-[#FAF8F5] hover:bg-[#5B2230] disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Generate Token
              </button>
            )}

            {onUploadPortrait && (
              <button
                type="button"
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#D6D2C7] bg-[#FFFFFF] text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload
              </button>
            )}

            {hasCustomImage && onResetPortrait && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onResetPortrait()}
                title="Revert to default portrait"
                className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-md text-[#646770] hover:text-[#8E1F2E] transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>

          {errorMsg && <p className="text-xs text-[#8E1F2E]">{errorMsg}</p>}
        </div>
      )}

      {/* Download PNG Bar */}
      <div className="pt-2.5 border-t border-[#ECE9E1] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => handleDownload(view)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#F4F3EF] border border-[#D6D2C7] text-[#2D3038] hover:border-[#6E2B3A] hover:text-[#6E2B3A] transition-colors whitespace-nowrap"
        >
          {downloadedTag === view ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#1E5E3A]" />
              Saved PNG
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5" />
              Download{' '}
              {view === 'token'
                ? 'VTT Token PNG'
                : view === 'avatar'
                  ? 'Profile PNG'
                  : 'Portrait PNG'}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
