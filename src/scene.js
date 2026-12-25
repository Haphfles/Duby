// How the island is dressed, the same for everybody. Only the keeper changes it, on the #admin page.
// To add something: a line in SCENE in server/src/rules.js, a row here, and what it does in dressed() in main.js
import { SCENE } from '../server/src/rules.js';
import { season } from './santa.js';
export const ROWS = [
  { id: 'snow', name: 'Snow', icon: 'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500M4.300 11.200l3.400-1-.9-3.400M19.700 12.800l-3.400 1 .9 3.400M4.300 12.800l3.400 1-.9 3.400M19.700 11.200l-3.400-1 .9-3.400' },
  { id: 'sleigh', name: 'Santa’s sleigh', icon: 'M3 8.500c.3 4 1.500 6 4 6h8.500c2.500 0 4-1.500 4-4 0-1.300-1.800-1.300-2 0-.3 1.500-1.500 2-3 2H11c-2 0-2.500-4-5-4ZM2.500 18.500h16c1.800 0 3-1 3-2.500M7.500 14.500v4M15 14.500v4' },
];
export const SKY = [
  ['live', 'Live time', '<circle cx="12" cy="12" r="8.700"/><path d="M12 7v5.200l3.300 2"/>'],
  ['dawn', 'Sunrise', '<path d="M2.500 18h19M7.300 18a4.700 4.700 0 0 1 9.400 0M4.600 11.600l1.500 1.300M19.400 11.600l-1.500 1.300M12 9.500V3.500M9.500 6 12 3.500 14.500 6"/>'],
  ['day', 'Midday', '<circle cx="12" cy="12" r="3.900"/><path d="M12 2.800v2.400M12 18.800v2.400M2.800 12h2.400M18.800 12h2.400M5.500 5.500l1.700 1.700M16.800 16.800l1.700 1.700M18.500 5.500l-1.700 1.700M7.200 16.800l-1.700 1.700"/>'],
  ['dusk', 'Sunset', '<path d="M2.500 18h19M7.300 18a4.700 4.700 0 0 1 9.400 0M4.600 11.600l1.500 1.300M19.400 11.600l-1.500 1.300M12 3.500v6M9.500 7 12 9.500 14.500 7"/>'],
  ['night', 'Night', '<path d="M19.800 14.300A8.300 8.300 0 0 1 9.700 4.200a8.300 8.300 0 1 0 10.100 10.100Z"/>'],
];
// whatever the keeper has never touched goes by the calendar
export function scene(set, xmas = season()) { const o = { sky: 'live', snow: xmas ? 'on' : 'off', sleigh: xmas ? 'on' : 'off' }; for (const k in SCENE) if (SCENE[k].includes(set?.[k])) o[k] = set[k]; else o[k] ??= SCENE[k][0]; return o; }
