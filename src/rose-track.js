/* Camera marks for the property page. One desert rose, one camera, from first light to night; nothing is cut.
   `at` = [section, fraction of its pinned scroll]; anything not given carries over. `tall` replaces values on portrait screens.
   tod: 0 dawn, .25 day, .5 late sun, .65 rain, .8 dusk, 1 night. sh / sv slide the picture sideways / upwards, to leave room for the label.
   grow: how much of the rose has grown. town: doors and people. let: share of doors with a light on. key: the one home the page follows.
   out: cheques laid out. chq: cheques banked. ret: the one that comes back. glass, dep: the deposit crystal and how full it is.
   crack, heal: the repair. split: the rose parts into five buildings. flood: water over the flat. cost: the reflection turns into what each building cost. fill: the visitor's name. */
export const FEATURE = { x: .55, y: 1.35, z: 2.95 }, GLASS = { x: -2.6, y: 1.06, z: 4.3 }, SHEET = { x: 1.0, y: 1.95, z: 4.5 }, NAME_Z = 5.4;
/* the five buildings: height, and cost as a share of what it earns (above 1 = loses money) */
export const BLOCKS = [{ h: .86, cost: .5 }, { h: 1.12, cost: .38 }, { h: 1, cost: .55 }, { h: .58, cost: 1.75 }, { h: .92, cost: .42 }], GAP = 3.7;
export const CHANNELS = { px: 0, py: 0, pz: 0, lx: 0, ly: 0, lz: 0, fov: 36, sh: 0, sv: 0, sway: .2, tod: 0, grow: 1, town: 0, let: 0, key: 0, out: 0, chq: 0, ret: 0, glass: 0, dep: 0, crack: 0, heal: 0, split: 0, flood: 0, cost: 0, fill: 0, shw: 6 };
export const TRACK = [
  { at: ['hero', 0], px: -1.6, py: .55, pz: 6.4, lx: 0, ly: .75, lz: 0, fov: 38, sh: .22, tod: 0, grow: .26, tall: { px: -1.0, pz: 9.5, sh: 0, sv: -.2, fov: 40 } },
  { at: ['hero', .62], px: -.4, py: 1.1, pz: 10.4, ly: 1.6, grow: .86, tod: .06, tall: { px: 0, pz: 16, sh: 0, sv: -.2 } },
  { at: ['hero', 1], px: 1.6, py: 1.5, pz: 10.4, ly: 1.7, grow: 1, tod: .11, sh: .19, tall: { pz: 16.5, sh: 0, sv: -.18 } },

  { at: ['doors', .16], px: 2.7, py: 1.5, pz: 9.6, lx: .1, ly: 1.75, lz: .6, tod: .19, town: .1, sh: .18, tall: { px: 2, pz: 15.5, sh: 0, sv: -.18 } },
  { at: ['doors', .5], px: 2.4, py: 1.5, pz: 9.4, ly: 1.62, tod: .24, town: 1, let: .1, tall: { px: 1.6, pz: 14.5, sh: 0, sv: -.18 } },
  { at: ['doors', .9], px: 1.7, py: 1.5, pz: 9.0, tod: .28, let: .74, tall: { px: 1.2, pz: 13.5, sh: 0, sv: -.18 } },

  { at: ['lease', .26], px: 1.25, py: 1.55, pz: 6.0, lx: .55, ly: 1.42, lz: 2.9, fov: 36, tod: .32, sh: .17, key: 0, shw: 4, tall: { px: 1, pz: 7.4, sh: 0, sv: -.2 } },
  { at: ['lease', .5], px: 1.05, pz: 5.25, key: 1, tod: .34, tall: { px: .9, pz: 7.3, sh: 0, sv: -.2 } },
  { at: ['lease', .92], px: .8, pz: 5.15, out: 0, tod: .36, tall: { px: .8, pz: 7.3, sh: 0, sv: -.2 } },

  { at: ['cheques', .12], px: 1.3, py: 1.75, pz: 11.0, lx: 1.0, ly: 1.75, lz: 4.2, out: 1, chq: 0, tod: .40, sh: .205, shw: 5, tall: { px: 1.0, py: 1.9, pz: 11.2, sh: 0, sv: -.23 } },
  { at: ['cheques', .30], chq: 0, tod: .43 },
  { at: ['cheques', .54], px: 1.1, pz: 10.8, chq: .5, ret: 0, tod: .47, tall: { px: 1, pz: 11.1, sh: 0, sv: -.23 } },
  { at: ['cheques', .66], ret: 1, tod: .49 },
  { at: ['cheques', .84], chq: .52, ret: 1 },
  { at: ['cheques', 1], px: .4, pz: 10, chq: 1, out: 1, tod: .51, glass: 0 },

  { at: ['deposit', .20], px: -3.3, py: 1.15, pz: 8.4, lx: -2.55, ly: 1.05, lz: 4.3, out: 0, glass: 1, dep: .04, tod: .53, sh: .17, tall: { px: -3.0, pz: 9.8, sh: 0, sv: -.21 } },
  { at: ['deposit', .55], px: -2.9, pz: 7.8, dep: .78, tod: .55, tall: { px: -2.8, pz: 9.4, sh: 0, sv: -.21 } },
  { at: ['deposit', .9], px: -2.3, py: 1.3, pz: 7.7, dep: .8, tod: .565, tall: { px: -2.5, pz: 9.2, sh: 0, sv: -.21 } },

  { at: ['repair', .2], px: 2.7, py: 1.95, pz: 4.75, lx: .72, ly: 1.42, lz: 2.95, dep: .8, crack: .15, heal: 0, tod: .58, sh: .16, tall: { px: 1.9, pz: 6.2, sh: 0, sv: -.2 } },
  { at: ['repair', .44], crack: 1, px: 2.45, pz: 4.65, tall: { px: 1.8, pz: 6.1, sh: 0, sv: -.2 } },
  { at: ['repair', .78], heal: 1, px: 2.0, pz: 4.7, tod: .60, tall: { px: 1.6, pz: 6.1, sh: 0, sv: -.2 } },
  { at: ['repair', 1], px: 1.1, py: 1.8, pz: 6.4, ly: 1.6, sh: .12, glass: 1, tall: { pz: 8.4, sh: 0, sv: -.16 } },

  { at: ['books', .12], px: 0, py: 2.1, pz: 15, lx: 0, ly: 1.3, lz: 0, fov: 38, sh: .0, sv: -.02, tod: .645, split: .25, glass: 0, flood: 0, town: 1, shw: 11, tall: { pz: 28, sh: 0, sv: -.14, py: 2.6 } },
  { at: ['books', .30], py: 1.6, pz: 17, split: 1, flood: .5, tod: .67, let: .85, tall: { pz: 40, py: 2.4, sh: 0, sv: -.14 } },
  { at: ['books', .42], py: 1.15, pz: 17.5, ly: .55, flood: 1, tod: .77, cost: 0, sv: .02, tall: { pz: 40, py: 1.9, sh: 0, sv: -.14 } },
  { at: ['books', .60], cost: 0, tod: .80 },
  { at: ['books', .78], cost: 1, py: 1.0, ly: .1, tod: .82, sv: .0 , tall: { pz: 39, py: 1.8, sh: 0, sv: -.14 } },
  { at: ['books', 1], tod: .84, pz: 17 , tall: { pz: 38, sh: 0, sv: -.14 } },

  { at: ['claim', 0], px: 0, py: 1.5, pz: 15, lx: 0, ly: 1.7, lz: 0, fov: 38, sh: 0, sv: -.14, split: 0, cost: 0, flood: 1, let: 1, tod: .95, fill: 0, tall: { py: 1.7, pz: 21, sv: -.18 } },
  { at: ['claim', .2], fill: 0, tod: 1 },
  { at: ['claim', .75], py: 1.35, pz: 14, fill: 1, sv: -.17, tall: { py: 1.6, pz: 20, sv: -.21 } },
];
