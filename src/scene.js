// How the island is dressed, the same for everybody. Only the keeper changes it, on the #admin page.
// To add something: a line in SCENE in server/src/rules.js, a row here, and what it does in dressed() in main.js
import { SCENE } from '../server/src/rules.js';
import { season } from './santa.js';
export const ROWS = [
  { id: 'snow', name: 'Snow', icon: 'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500M4.300 11.200l3.400-1-.9-3.400M19.700 12.800l-3.400 1 .9 3.400M4.300 12.800l3.400 1-.9 3.400M19.700 11.200l-3.400-1 .9-3.400' },
  { id: 'brazil', name: 'Brazil', icon: 'M2.500 12 12 4.500l9.500 7.500L12 19.500ZM12 8.300a3.700 3.700 0 1 0 .01 0M8.500 11.200c2.500-.5 5 .2 7 2' },
  { id: 'aviva', name: 'Match day, Aviva', icon: 'M12 3.300a8.700 8.700 0 1 0 .01 0M12 8.200l3.600 2.600-1.400 4.200H9.800l-1.400-4.200ZM12 8.200V3.500M15.600 10.800l4.600-1.500M14.200 15l2.900 3.900M9.800 15l-2.900 3.900M8.400 10.800 3.800 9.300' },
  { id: 'croke', name: 'Match day, Croke Park', icon: 'M6 20.500V4.500M18 20.500V4.500M6 13h12M12 5.500a2.300 2.300 0 1 0 .01 0' },
  { id: 'sleigh', name: 'Santa’s sleigh', icon: 'M3 8.500c.3 4 1.500 6 4 6h8.500c2.500 0 4-1.500 4-4 0-1.300-1.800-1.300-2 0-.3 1.500-1.500 2-3 2H11c-2 0-2.500-4-5-4ZM2.500 18.500h16c1.800 0 3-1 3-2.500M7.500 14.500v4M15 14.500v4' },
];
export const SKY = [
  ['live', 'Live time', '<circle cx="12" cy="12" r="8.700"/><path d="M12 7v5.200l3.300 2"/>'],
  ['dawn', 'Sunrise', '<path d="M2.500 18h19M7.300 18a4.700 4.700 0 0 1 9.400 0M4.600 11.600l1.500 1.300M19.400 11.600l-1.500 1.300M12 9.500V3.500M9.500 6 12 3.500 14.500 6"/>'],
  ['day', 'Midday', '<circle cx="12" cy="12" r="3.900"/><path d="M12 2.800v2.400M12 18.800v2.400M2.800 12h2.400M18.800 12h2.400M5.500 5.500l1.700 1.700M16.800 16.800l1.700 1.700M18.500 5.500l-1.700 1.700M7.200 16.800l-1.700 1.700"/>'],
  ['dusk', 'Sunset', '<path d="M2.500 18h19M7.300 18a4.700 4.700 0 0 1 9.400 0M4.600 11.600l1.500 1.300M19.400 11.600l-1.500 1.300M12 3.500v6M9.500 7 12 9.500 14.500 7"/>'],
  ['night', 'Night', '<path d="M19.800 14.300A8.300 8.300 0 0 1 9.700 4.200a8.300 8.300 0 1 0 10.100 10.100Z"/>'],
];
export const LOOK = [
  ['classic', 'As it is', '<path d="M4 17.500 9 9l3.500 5 2.500-3.500 5 7ZM16.500 5.500a1.800 1.800 0 1 0 .01 0"/>'],
  ['clay', 'Clay', '<path d="M5 14.500c-1.500-4 1-8.500 5-9 3-.4 4 1.500 6.500 2.500 3.500 1.500 4 5.500 2 8.500-2 2.800-5 2.500-7.500 2.200-3-.3-5-1.700-6-4.200ZM9 10.500c1.200-1 2.500-1.200 3.800-.8M9.500 13.500c1.800-.8 3.800-.7 5.500.3"/>'],
  ['toy', 'Toy', '<circle cx="12" cy="12" r="8.500"/><path d="M7.300 10.500a5.200 5.200 0 0 1 3.200-3.300"/>'],
  ['ink', 'Comic', '<path d="M4 20l1.200-4.600L16 4.600l3.400 3.400L8.600 18.800ZM13.500 7.100l3.400 3.400M11.500 20h8.500"/>'],
  ['print', 'Print', '<path d="M4.500 4.500h11v11h-11ZM8.500 15.500v4h11v-11h-4M7.500 7.500v.01M10 7.500v.01M12.500 7.500v.01M7.500 10v.01M10 10v.01M12.500 10v.01M7.500 12.500v.01M10 12.500v.01M12.500 12.500v.01"/>'],
  ['daily', 'A new one every day', '<path d="M4 6.500h16v13.500H4ZM4 10.500h16M8.500 4v4M15.500 4v4M9 15.500a3.200 3.200 0 0 1 5.700-1.500M15 12.500V14.300H13.200M15 15.800a3.200 3.200 0 0 1-5.700 1.200"/>'],
];
// whatever the keeper has never touched goes by the calendar
export function scene(set, xmas = season()) { const o = { sky: 'live', snow: xmas ? 'on' : 'off', sleigh: xmas ? 'on' : 'off' }; for (const k in SCENE) if (SCENE[k].includes(set?.[k])) o[k] = set[k]; else o[k] ??= SCENE[k][0]; return o; }
