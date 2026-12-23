/* Camera marks for the projects page: one wind tower (barjeel) taken apart, planned, rebuilt and switched on by the wind.
   `at` = [section, fraction of its pinned scroll]; anything not given carries over. `tall` replaces values on portrait screens.
   plas: plaster height 0..1. exp: how far the finished tower is pulled apart. plan: stones laid out as a timeline. build: stones set back, 0..1.
   ghost: ordered work, as a height 0..1. cord: the budget line. beams / coins: how many levels are in. gold: hours billed, as a height 0..1. pass: load handed over.
   wind: the breeze, 0..1. air: 0 hot coral, 1 cool, 2 dusk. sh / sv slide the picture in the frame to leave room for the label. */
export const H = 13, HALF = 2, LEVELS = [3.55, 5.6, 7.15, 11.95], BUDGET = 9.35, NAME = [90, 3.1, 0];
/* phases of the tower: from which height, and where the bar starts on the timeline (metres) */
export const PHASES = [{ y: 0, x: -9.2 }, { y: 1.9, x: -6.2 }, { y: 4.5, x: -1.9 }, { y: 7.4, x: 2.4 }, { y: 11.3, x: 5.6 }];
export const BAR_Z = (i) => 6.6 + i * 2.25;
export const LOADS = [[.7, .7], [1.25, .85], [.9, .9], [.1, .5], [.6, .6]], ROPE_X = (i) => 7.6 + i * 1.75;
export const CHANNELS = { px: 0, py: 0, pz: 0, lx: 0, ly: 0, lz: 0, fov: 38, sh: 0, sv: 0, sway: .25, plas: 1, exp: 0, plan: 0, build: 0, ghost: 0, cord: 0, beams: 4, coins: 0, gold: 0, pass: 0, wind: 0, air: 0, side: 1, shw: 13, fn: 34, ff: 190 };
export const TRACK = [
  { at: ['hero', 0], px: 7.5, py: 1.6, pz: 19, lx: 0, ly: 7.3, lz: 0, fov: 45, sh: .19, air: 0, tall: { px: 7, pz: 33, py: 1.7, ly: 5.2, sh: 0, sv: -.17, fov: 46 } },
  { at: ['hero', .55], px: 4.4, py: 2.2, pz: 19.4, ly: 7.3, tall: { px: 4.4, pz: 33, ly: 5.3, sh: 0, sv: -.16 } },
  { at: ['hero', 1], px: -2, py: 5.5, pz: 21, ly: 7.6, fov: 44, plas: 0, sh: .1, beams: 4, tall: { pz: 32, ly: 6.4, sh: 0, sv: -.13 } },

  { at: ['plan', .14], air: .12, px: -10, py: 10, pz: 29, lx: 0, ly: 9.7, exp: 1, plas: 0, beams: 0, sh: .15, shw: 17, tall: { px: -8, py: 10, pz: 43, ly: 7.6, sh: 0, sv: -.16 } },
  { at: ['plan', .30], px: -8, py: 11, pz: 29.5, exp: 1, plan: 0, tall: { px: -6, pz: 43.5, sh: 0, sv: -.16 } },
  { at: ['plan', .56], air: .3, px: 1.2, py: 18, pz: 24.4, lx: 2.3, ly: 0, lz: 10.6, fov: 42, plan: 1, sh: .12, shw: 15, tall: { px: 24.5, py: 34, pz: 11.2, lx: 2.1, lz: 11.1, sh: 0, sv: -.15, fn: 60, ff: 240 } },
  { at: ['plan', .88], px: 2.8, py: 17.4, pz: 24, lz: 10.8, tall: { px: 24, py: 33.6, pz: 11.2, lx: 2.1, lz: 11.1, sh: 0, sv: -.15, fn: 60, ff: 240 } },

  { at: ['crew', .24], air: .45, px: 9.4, py: 4.4, pz: 14, lx: 11.1, ly: 2.7, lz: 1.5, fov: 38, sh: .14, shw: 12, pass: 0, tall: { px: 11.1, py: 5.2, pz: 31.5, ly: 2.2, sh: 0, sv: -.2, fn: 34, ff: 190 } },
  { at: ['crew', .46], px: 10.2, pass: 0, tall: { px: 11.1 } },
  { at: ['crew', .74], px: 11, py: 4.2, pass: 1, tall: { px: 11.1, py: 5 } },
  { at: ['crew', 1], px: 11, py: 4, pz: 14.6, pass: 1, build: 0, tall: { px: 11.1, py: 4.8, pz: 31 } },

  { at: ['hours', .24], px: 9.8, py: 3.4, pz: 9.6, lx: .4, ly: 2.7, lz: .8, fov: 42, build: .15, sh: .15, shw: 11, tall: { px: 8.6, py: 4.4, pz: 15.5, ly: 2.4, sh: 0, sv: -.17 } },
  { at: ['hours', .92], px: 4.6, py: 5.6, pz: 11.8, lx: 0, ly: 4.2, lz: 0, build: .37, tall: { px: 4, py: 6.4, pz: 18, ly: 3.8, sh: 0, sv: -.17 } },

  { at: ['budget', .25], air: .3, px: -5.5, py: 7.6, pz: 17.5, lx: 0, ly: 6.3, fov: 38, build: .41, cord: 1, ghost: .41, sh: .15, tall: { px: -4.5, py: 8, pz: 35, lx: 1.3, ly: 5.6, sh: 0, sv: -.17 } },
  { at: ['budget', .52], build: .45, ghost: .65 },
  { at: ['budget', .92], px: -7.4, py: 8.2, pz: 16.4, build: .55, ghost: .66, cord: 1, beams: 0, tall: { px: -6.4, pz: 34, lx: 1.3, sh: 0, sv: -.17 } },

  { at: ['bill', .20], air: .1, px: -5.4, py: 3.3, pz: 11.6, lx: 0, ly: 5.1, lz: 1.2, fov: 40, build: .78, ghost: 0, cord: 0, beams: .6, coins: 0, sh: .15, tall: { px: -4, py: 3.4, pz: 24, lx: 1.2, ly: 4.6, sh: 0, sv: -.17 } },
  { at: ['bill', .52], px: -3.6, py: 4.2, pz: 12, build: .92, beams: 3, coins: 3, gold: 0, tall: { px: -2.4, pz: 24.4, lx: 1.2, sh: 0, sv: -.17 } },
  { at: ['bill', .62], gold: .0 },
  { at: ['bill', .92], px: 1.8, py: 5.6, pz: 13, ly: 5.4, build: 1, gold: .8, beams: 4, tall: { px: 1.6, pz: 24, lx: .4, ly: 4.7, sh: 0, sv: -.17 } },

  { at: ['breeze', .10], px: 13, py: 11.5, pz: 8, lx: 0, ly: 8.3, lz: 0, fov: 42, plas: .12, coins: 3, gold: .8, sh: .06, air: .15, side: .3, tall: { px: 16, py: 12, pz: 11, sh: 0, sv: -.08 } },
  { at: ['breeze', .20], px: 11, py: 13.4, pz: -11.5, lx: 0, ly: 9.2, plas: 1, coins: 0, gold: 0, wind: .3, air: .8, side: -1, sh: .12, tall: { px: 13, py: 14, pz: -15, sh: 0, sv: -.1 } },
  { at: ['breeze', .31], px: .5, py: 10.6, pz: -8.6, lx: 0, ly: 9.7, lz: 0, fov: 46, wind: .46, sh: 0, air: 1, sway: .1, tall: { px: .5, py: 10.6, pz: -9.4, fov: 54, sv: 0 } },
  { at: ['breeze', .38], px: 0, py: 9.9, pz: -2.9, lx: 0, ly: 9.2, lz: 2, fov: 58, wind: .52, sway: .03, tall: { py: 9.9, pz: -2.9, fov: 66 } },
  { at: ['breeze', .43], px: 0, py: 9.2, pz: -1.0, lx: 0, ly: 3.4, lz: -.55, fov: 70, wind: .62, tall: { fov: 78 } },
  { at: ['breeze', .60], px: 0, py: 3.4, pz: -.95, lx: 0, ly: -1.6, lz: .4, fov: 68, wind: .74, air: 1, tall: { fov: 76 } },
  { at: ['breeze', .67], px: 0, py: 1.75, pz: -.9, lx: 0, ly: 1.5, lz: 6, fov: 60, wind: .82, sway: .06, tall: { fov: 72 } },
  { at: ['breeze', .80], px: 0, py: 1.6, pz: -1.1, lx: 0, ly: 1.75, lz: 12, fov: 56, sh: .12, wind: .95, air: 1, shw: 16, tall: { fov: 72, sh: 0, sv: -.12 } },
  { at: ['breeze', 1], px: 0, py: 1.7, pz: 3.2, lx: 0, ly: 2.2, lz: 18, fov: 50, sh: .12, wind: 1, sway: .15, tall: { fov: 62, sh: 0, sv: -.12 } },

  { at: ['sky', .34], px: -6, py: 16.5, pz: 17, lx: -10, ly: 6.4, lz: 62, fov: 44, sh: .1, air: 1.45, shw: 34, fn: 60, ff: 240, tall: { px: 0, py: 22, pz: 15, lx: 0, ly: 4, fov: 56, sh: 0, sv: -.13 } },
  { at: ['sky', 1], px: 0, py: 19, pz: 21, lx: -6, ly: 6, air: 1.6, tall: { py: 25, pz: 18, lx: 0, sh: 0, sv: -.13 } },

  { at: ['claim', 0], px: 88, py: 1.6, pz: 17, lx: 90, ly: 4.6, lz: 0, fov: 42, sh: 0, sv: -.12, air: 1.85, side: 1, wind: 1, shw: 14, fn: 34, ff: 170, tall: { px: 90, pz: 18, fov: 54, sv: -.16 } },
  { at: ['claim', .65], px: 90, py: 2.5, pz: 14.6, ly: 3.5, air: 2, sv: -.17, tall: { px: 90, py: 2.8, pz: 13.5, fov: 48, sv: -.2 } },
];
