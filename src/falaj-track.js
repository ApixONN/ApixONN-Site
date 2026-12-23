/* Camera marks for the pricing page. One flight along one channel while a day passes; nothing is cut.
   `at` = [section, fraction of its pinned scroll]; anything not given carries over. `tall` replaces values on portrait screens.
   tod: 0 dawn, .5 noon, .85 sunset, 1 night. flow: how far the water has run (-1..0 from the spring to the first garden, then metres along x).
   sh / sv slide the picture sideways / upwards in the frame, to leave room for the label. */
export const PLOTS = [
  { code: 'starter', x: 13, cols: 5, rows: 1, gap: 1.55 },
  { code: 'professional', x: 29, cols: 5, rows: 2, gap: 1.6 },
  { code: 'business', x: 47, cols: 5, rows: 5, gap: 1.65 },
  { code: 'enterprise', x: 78, cols: 16, rows: 10, gap: 1.9 },
];
export const GROVE = { x: 118, cols: 15, rows: 10, gap: 1.35 }, SUN_X = 146, NAME_X = 176, END_X = 192;
export const CHANNELS = { px: 0, py: 0, pz: 0, lx: 0, ly: 0, lz: 0, fov: 38, sh: 0, sv: 0, sway: .18, tod: 0, flow: -1, fifth: 0, fill: 0, shw: 9, fn: 14, ff: 90 };
export const TRACK = [
  { at: ['hero', 0], px: -2.2, py: 2.1, pz: 7.6, lx: -1.0, ly: 2.5, lz: -12, fov: 44, sh: .10, tod: 0, flow: -.24, shw: 12, tall: { pz: 9, sh: 0, sv: -.16, fov: 50 } },
  { at: ['hero', .55], px: -.6, py: 2.3, pz: 7.0, lx: .4, ly: 1.7, lz: -9, flow: -.10, tod: .07, tall: { pz: 8.6, sh: 0, sv: -.12 } },
  { at: ['hero', 1], px: 5, py: 2.6, pz: 7.6, lx: 6.5, ly: 1.2, lz: -3, fov: 40, flow: 1.5, tod: .14, sh: .08, tall: { sh: 0, sv: -.14, pz: 9.5 } },

  { at: ['plans', .07], px: 12, py: 2.7, pz: 8.4, lx: 13, ly: 1.35, lz: -1.5, fov: 38, sh: .165, flow: 10, tod: .24, shw: 8, tall: { px: 13, py: 5, pz: 18.5, ly: 1.2, sh: 0, sv: -.215 } },
  { at: ['plans', .21], px: 13.6, lx: 13.4, flow: 12, tod: .28 },
  { at: ['plans', .31], px: 28, py: 3.5, pz: 10.2, lx: 29, ly: 1.3, lz: -2.4, flow: 26, tod: .38, shw: 9, tall: { px: 29, py: 7.4, pz: 19, sh: 0, sv: -.215 } },
  { at: ['plans', .45], px: 29.8, lx: 29.4, flow: 28, tod: .43 },
  { at: ['plans', .56], px: 46, py: 5.6, pz: 12.6, lx: 47, ly: 1.0, lz: -4.2, flow: 44, tod: .52, shw: 12, tall: { px: 47, py: 12, pz: 18.5, sh: 0, sv: -.215 } },
  { at: ['plans', .70], px: 47.8, lx: 47.4, flow: 47, tod: .56 },
  { at: ['plans', .84], px: 74, py: 9.5, pz: 19, lx: 76, ly: 1.2, lz: -10, fov: 42, flow: 82, tod: .63, shw: 22, tall: { px: 77, py: 13, pz: 21, sh: 0, sv: -.19 } },
  { at: ['plans', 1], px: 82, py: 9.0, pz: 18, lx: 82, flow: 92, tod: .66 },

  { at: ['shade', .32], px: 95.4, py: 1.25, pz: -4.07, lx: 80, ly: 1.7, lz: -4.07, fov: 46, sh: .14, flow: 98, tod: .68, shw: 13, tall: { sh: 0, sv: -.17 } },
  { at: ['shade', .8], px: 94.0, py: 1.2, lx: 79, flow: 102, tod: .69 },

  { at: ['meter', .2], px: 118, py: 15.5, pz: 13.5, lx: 118, ly: .3, lz: -6.1, fov: 40, sh: .175, flow: 114, tod: .70, shw: 15, tall: { px: 118, py: 37, pz: 21, lz: -6.6, sh: 0, sv: -.27, fn: 44, ff: 150 } },
  { at: ['meter', .82], px: 118.6, py: 15.1, flow: 122, tod: .73, tall: { py: 37, sh: 0, sv: -.27, fn: 44, ff: 150 } },

  { at: ['sun', .17], px: 145.4, py: 2.9, pz: 8.6, lx: 146, ly: 1.75, lz: -2, fov: 38, sh: .165, flow: 140, tod: .77, shw: 9, fifth: 0, tall: { fn: 18, ff: 95, px: 146, py: 5.2, pz: 18.5, ly: 1.3, sh: 0, sv: -.19 } },
  { at: ['sun', .38], fifth: .3, tod: .80 },
  { at: ['sun', .62], fifth: .34, tod: .85, flow: 146 },
  { at: ['sun', 1], px: 146.6, py: 2.7, pz: 9.4, ly: 2.1, tod: .90, flow: 150, sh: .12, tall: { px: 146, py: 4.6, pz: 18, sh: 0, sv: -.16 } },

  { at: ['claim', 0], px: 176, py: 3.2, pz: 13.5, lx: 176, ly: 5.2, lz: -6, fov: 42, sh: 0, sv: -.10, flow: 162, tod: .98, shw: 12, fill: 0, tall: { fn: 14, ff: 90, py: 3.6, pz: 12, fov: 52, sv: -.18 } },
  { at: ['claim', .22], flow: 172, tod: 1, fill: 0 },
  { at: ['claim', .68], py: 6.4, pz: 10.2, ly: .3, lz: -.6, fov: 38, fill: 1, flow: 186, sv: -.21, tall: { py: 10, pz: 13.5, fov: 42, sv: -.24 } },
];
