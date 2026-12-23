/* Camera marks for the people and payroll page. One caravan, one lunar month: the new moon at the start, pay day at the end; nothing is cut.
   `at` = [section, fraction of its pinned scroll]; anything not given carries over. `tall` replaces values on portrait screens.
   lead: how far the first camel has walked (metres along x). day: day of the lunar month, 1..30, which draws the moon.
   tod: 0 dusk, .2 early night, .5 full moon, .75 dark night, .9 before dawn, 1 dawn, 1.1 morning, 1.3 the next dusk, 1.4 night again.
   sh / sv slide the picture sideways / upwards in the frame, to leave room for the label. */
export const COUNT = 8, GAP = 4.3, TAIL = COUNT * GAP;      // eight camels, and one who joins on day one
export const JOIN_X = 41, CAMP = { x: 101, z: 4.4 }, PAY_X = 206, GATE_X = 262, CAIRN_X = 330, NAME_X = 392, END_X = 430;
export const FIRES = [[129, -13, 2.6], [138.5, -25, 5.2], [149.5, -40, 8.6], [164, -60, 13.4]];
export const CHANNELS = { px: 0, py: 0, pz: 0, lx: 0, ly: 0, lz: 0, fov: 38, sh: 0, sv: 0, sway: .22, tod: 0, day: 1, lead: 0, fires: 0, lamps: 0, stars: 0, load: 0, city: 0, cairn: 0, name: 0, shw: 12, fn: 30, ff: 170 };
export const TRACK = [
  { at: ['hero', 0], px: 9, py: 1.5, pz: 21, lx: 10, ly: 7.2, lz: 0, fov: 38, tod: 0, day: 1.6, lead: 17, shw: 20, tall: { px: 12, pz: 25, ly: 8.4, fov: 46 } },
  { at: ['hero', .55], px: 14, pz: 19, lx: 15, ly: 7, lead: 26, tod: .05, tall: { pz: 24, ly: 8.2 } },
  { at: ['hero', 1], px: 30, py: 2.4, pz: 14, lx: 33, ly: 2.6, lead: 55, tod: .12, day: 2, tall: { pz: 19 } },

  { at: ['join', .22], px: 41.2, py: 1.75, pz: 8.4, lx: 42.4, ly: 1.75, lz: 0, sh: .16, lead: 73.5, tod: .16, day: 2, shw: 9, tall: { px: 43, py: 2.4, pz: 14.5, sh: 0, sv: -.2 } },
  { at: ['join', .5], px: 43, lx: 44, lead: 77.6 },
  { at: ['join', .84], px: 45.6, lx: 46.6, lead: 80.8, tod: .22, day: 4, tall: { px: 46 } },

  { at: ['tracks', .24], px: 60.6, py: 1.05, pz: 1.9, lx: 71, ly: 1.05, lz: -1.2, fov: 46, sh: .12, lead: 108, tod: .3, day: 6, shw: 14, tall: { px: 59, py: 1.7, lz: .7, fov: 50, sh: 0, sv: -.17 } },
  { at: ['tracks', .8], px: 63.5, lx: 74, lead: 113, tod: .34, day: 7, tall: { px: 62, lz: .7 } },

  { at: ['camp', .2], px: 101, py: 2.3, pz: 14.6, lx: 101, ly: 1.75, lz: 2, fov: 38, sh: .165, lead: 119, tod: .5, day: 14.6, shw: 13, tall: { py: 4, pz: 24, sh: 0, sv: -.25 } },
  { at: ['camp', .84], px: 101.6, pz: 14, lead: 122, tod: .52, day: 15.4, tall: { pz: 23.4 } },

  { at: ['fires', .16], px: 131.5, py: 5.4, pz: 11, lx: 138.5, ly: 5.2, lz: -26, fov: 44, sh: -.13, lead: 142, tod: .6, day: 19, fires: .5, shw: 22, tall: { px: 124.6, py: 6.4, pz: 17, lx: 137, ly: 6, sh: 0, sv: -.17, fov: 60 } },
  { at: ['fires', .7], px: 133, lx: 140, py: 6.2, ly: 6, lead: 148, fires: 4, tod: .64, day: 20, tall: { px: 126, lx: 138.4, ly: 6.6 } },
  { at: ['fires', .88], fires: 4 },

  { at: ['lamps', .22], px: 157, py: 5.2, pz: 13.5, lx: 163, ly: 1.4, lz: -.6, fov: 38, sh: -.13, lead: 181, tod: .72, day: 23, lamps: .6, shw: 20, tall: { px: 161, py: 9, pz: 24, sh: 0, sv: -.18 } },
  { at: ['lamps', .7], px: 161, lx: 167, lead: 186, lamps: 9.2, fires: 0, day: 24, tall: { px: 166 } },
  { at: ['lamps', .9], lamps: 9.2 },

  { at: ['stars', .26], px: 172, py: 1.9, pz: 13, lx: 176, ly: 15.5, lz: -30, fov: 48, sh: .17, lead: 199, tod: .8, day: 26, stars: .15, shw: 20, tall: { px: 174, pz: 16, ly: 13.5, sh: 0, sv: -.16, fov: 64 } },
  { at: ['stars', .72], px: 174, lead: 205, stars: 1, day: 26.6 },
  { at: ['stars', .92], stars: 1 },

  { at: ['load', .13], px: PAY_X + .3, py: 2.15, pz: 8.3, lx: PAY_X + .3, ly: 1.95, lz: 0, fov: 38, sh: .165, sv: 0, lead: PAY_X + TAIL, tod: .89, day: 28, lamps: 9.2, load: 0, shw: 7, tall: { px: PAY_X + .95, lx: PAY_X + .95, py: 2.8, pz: 16.5, ly: 2, sh: 0, sv: -.24, fov: 38 } },
  { at: ['load', .46], load: 3, tod: .91 },
  { at: ['load', .76], load: 6, tod: .93, day: 28.6 },
  { at: ['load', .9], load: 6 },

  { at: ['arrive', .26], px: 226, py: 4.6, pz: 15.5, lx: 252, ly: 5.4, lz: -5, fov: 40, sh: .09, lead: 252, tod: .95, day: 29.3, city: .1, shw: 26, tall: { px: 222, py: 6, pz: 21, lx: 263, sh: 0, sv: -.17, fov: 52 } },
  { at: ['arrive', .72], px: 232, py: 4.2, pz: 13.5, lx: 256, lead: 266, tod: .985, city: 1, tall: { px: 229, py: 5.6, pz: 19, lx: 267 } },
  { at: ['arrive', .9], px: 236, pz: 15, lx: 258, lz: -5, lead: 274, city: 1, tall: { px: 233, pz: 21, lx: 268 } },
  { at: ['arrive', 1], px: 262, py: 4.4, pz: 21, lx: 276, tall: { px: 262, pz: 25 } },

  { at: ['cairn', .2], px: 329.6, py: 2.3, pz: 9.4, lx: 330.4, ly: 1.75, lz: 0, fov: 38, sh: .165, lead: 276, tod: 1.09, day: 30, cairn: 1, lamps: 0, shw: 10, tall: { py: 2.8, pz: 17.5, sh: 0, sv: -.24 } },
  { at: ['cairn', .84], px: 330.4, pz: 9, tod: 1.12, tall: { pz: 17 } },
  { at: ['cairn', 1], tod: 1.12 },

  { at: ['claim', 0], px: 392, py: 1.7, pz: 21, lx: 392, ly: 8, lz: 0, fov: 44, sh: 0, sv: -.05, lead: 398, tod: 1.33, day: 2, name: 0, lamps: 9.2, shw: 22, tall: { pz: 26, ly: 8.6, fov: 56, sv: -.14 } },
  { at: ['claim', .2], name: .05, tod: 1.38 },
  { at: ['claim', .75], py: 1.8, ly: 8.4, name: 1, lead: 410, tod: 1.4, tall: { ly: 9 } },
];
