/* Camera marks for the comparison page. `at` = [section, fraction of its pinned scroll]; anything not given carries over.
   `set` starts a new set; `jump` means a solid section lies between. `tall` replaces values on portrait screens.
   sh / sv slide the picture sideways / upwards in the frame (fractions of the screen) to leave room for the label. */
export const SIEVE_X = 15, SCALE_X = 30;
export const CHANNELS = { px: 0, py: 0, pz: 0, lx: 0, ly: 0, lz: 0, fov: 36, sh: 0, sv: 0, sway: .12, open: 0, lift: 0, lot: 0, sift: 0, weigh: 0, ring: 0, str: 0, fn: 8, ff: 30, kx: -4, ky: 8, kz: 4, key: 2.6, hemi: .35, env: 1 };
export const TRACK = [
  { at: ['hero', 0], set: 'sea', bg: '#0a3d42', px: .5, py: 1.75, pz: 6.4, lx: .1, ly: .95, lz: 0, fov: 38, sh: .235, open: .16, fn: 5, ff: 19, kx: -2.5, ky: 9, kz: 4, key: 2.1, hemi: .8, env: .62, tall: { pz: 9.6, py: 2.3, sh: 0, sv: -.2 } },
  { at: ['hero', .45], px: .2, py: 1.5, pz: 5.0, ly: .85, open: .92, sh: .235, tall: { pz: 8.4, py: 1.8, sh: 0, sv: -.2 } },
  { at: ['hero', .8], px: .05, py: 1.35, pz: 2.4, lx: .02, ly: .72, lz: .3, sh: 0, lift: .28, open: 1, tall: { pz: 3.0, py: 1.35, sv: 0, sh: 0 } },
  { at: ['hero', 1], py: 1.25, pz: 1.5, ly: 1.1, lift: .7 },

  { at: ['lot', 0], set: 'table', bg: '#3a070d', px: -.75, py: 1.2, pz: 1.7, lx: -.75, ly: .45, lz: .2, fov: 34, sh: 0, lot: 0, sift: -.4, fn: 12, ff: 34, kx: -4.5, ky: 8, kz: 3.2, key: 3.4, hemi: .22, env: .8, tall: { px: -.95, lz: 0, pz: 1.7, lx: -.95 } },
  { at: ['lot', .3], px: 0, py: 5.0, pz: 7.6, lx: 0, ly: .2, lz: .15, sv: -.05, lot: .5, tall: { px: 0, py: 10.6, pz: 7.4, lx: 0, lz: .1, sv: -.105, lot: .5 } },
  { at: ['lot', .8], px: .3, py: 4.8, pz: 7.3, lot: 1, tall: { px: .1, py: 10.3, pz: 7.2, sv: -.105, lot: 1 } },
  { at: ['sieve', 0], px: 7, py: 6.5, pz: 7.4, lx: 8, ly: .3, lz: 0, sv: 0, sift: -.122, tall: { px: 7, py: 14, pz: 9, lx: 7.6, sv: -.1, fn: 24, ff: 60, sift: -.122 } },
  { at: ['sieve', .1], px: SIEVE_X, py: 11.5, pz: 8.3, lx: SIEVE_X, ly: .7, lz: .35, sh: .165, sv: .025, sift: 0, tall: { px: SIEVE_X, py: 23, pz: 10.5, lx: SIEVE_X, lz: .3, sh: 0, sv: -.125 } },
  { at: ['sieve', .92], sift: 1, py: 11.3, pz: 8.4, tall: { sift: 1, py: 22.8, pz: 10.6, sh: 0, sv: -.125 } },
  { at: ['sieve', .965], sift: 1.055 },
  { at: ['scale', 0], px: 24, py: 5.5, pz: 8.6, lx: 25, ly: 1.4, lz: 0, sh: .1, sv: 0, weigh: 0, sift: 1.2, tall: { px: 24, py: 8, pz: 15, lx: 25, sh: 0, sv: -.2 } },
  { at: ['scale', .24], px: SCALE_X + .5, py: 2.9, pz: 8.4, lx: SCALE_X, ly: 1.95, sh: .185, weigh: 1, tall: { px: SCALE_X + .3, py: 3.6, pz: 20, lx: SCALE_X, ly: 1.95, sh: 0, sv: -.28 } },
  { at: ['scale', .82], px: SCALE_X - .4, tall: { px: SCALE_X - .2, sh: 0, sv: -.28 } },
  { at: ['scale', 1], py: 2.4, pz: 6.6, sh: .1, tall: { py: 2.6, pz: 8.6, sh: 0, sv: -.1 } },

  { at: ['light', 0], set: 'light', bg: '#0d0504', px: 0, py: 0, pz: 2.6, lx: 0, ly: 0, lz: 0, fov: 34, sh: 0, sv: 0, ring: 0, sway: .06, tall: { pz: 3.6, sh: 0, sv: 0 } },
  { at: ['light', .13], pz: 4.4, sh: .16, tall: { pz: 7.2, sh: 0, sv: -.17 } },
  { at: ['light', .27], ring: 1 }, { at: ['light', .33], ring: 1, pz: 4.2, tall: { pz: 7.0, sh: 0, sv: -.17 } }, { at: ['light', .45], ring: 2 }, { at: ['light', .52], ring: 2 }, { at: ['light', .64], ring: 3 }, { at: ['light', .71], ring: 3 },
  { at: ['light', .83], ring: 4, pz: 3.9, tall: { pz: 6.7, sh: 0, sv: -.17 } }, { at: ['light', 1], ring: 4, pz: 3.7, tall: { pz: 6.4, sh: 0, sv: -.17 } },

  { at: ['claim', -1], set: 'strand', jump: true, bg: '#0a3d42', px: 0, py: 1.6, pz: 9, lx: 0, ly: .1, lz: 0, fov: 34, sh: 0, sv: -.16, str: 0, fn: 60, ff: 160, kx: -4, ky: 6, kz: 7, key: 2.2, hemi: .7, env: .9, sway: .3, tall: { sv: -.2, sh: 0 } },
  { at: ['claim', .1], str: .35 }, { at: ['claim', .7], py: .9, str: 1 }, { at: ['claim', 1], py: .7, str: 1 },
];
