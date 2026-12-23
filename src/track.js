/* The film, as camera marks. at: [section id, fraction of its pinned scroll]. x is in reading
   direction (the engine flips it for Arabic). Unset channels hold their last value.
   A mark with `set` begins a new set; the wipe weaves it over the last one where its section starts,
   unless `jump` says solid page lies between them. Marks may sit outside 0..1 so the camera is
   already moving as a set arrives and still moving as it goes. */
export const CHANNELS = { px: 0, py: 0, pz: 0, lx: 0, ly: 0, lz: 0, fov: 40, roll: 0, sway: .25, slack: 0, shed: 0, bands: 0, beat: 0, breath: 1, fog: .01, key: 1, fill: 1, kx: -.55, ky: .62, kz: -.56,
  sx: -14, sy: .17, sz: -3, sv: 0, sr: 0, ss: 1, open: 0, draw: 0, reed: 0, fold: 1, cy: 0, arr: 0, out: 0, rise: 0, lease: 0, tight: 0, run: 0, fell: 0, pull: 0, drop: 0, wind: 1 };
const X = (k) => -11 + (k + .5) * 22 / 6;                 // centre of module band k
const RUN = (k) => ({ px: X(k) - 2.6, py: -.42, pz: -2.6, lx: X(k) + 3.2, ly: -.25, lz: -4.1, sx: X(k) + 1.9, sy: -.58, sz: -3.5, ss: 1.2 });
export const TRACK = [
  { at: ['hero', 0], set: 'loom', pat: 'head', bg: '#d9d2c4', px: 0, py: 10.4, pz: 16.6, lx: 0, ly: 0, lz: 7.6, fov: 40, fog: .0065, sway: .35, tall: { py: 14.5, pz: 17.5, lz: 8.6, fov: 48 } },
  { at: ['hero', .95], px: 0, py: 4.2, pz: 9, lx: 0, ly: -.4, lz: -4, fov: 44, slack: .0 },
  { at: ['loose', .12], px: 0, py: 1.9, pz: -.6, lx: 0, ly: 1.0, lz: -14, fov: 52, slack: .45, bands: 1, fog: .017 },
  { at: ['loose', .45], px: 1.2, py: 1.3, pz: -8, lx: -1.0, ly: .8, lz: -26, fov: 58, slack: 1, roll: .10 },
  { at: ['loose', .9], px: -1.0, py: 1.5, pz: -11, lx: 1.2, ly: .6, lz: -34, fov: 60, slack: 1, roll: -.08 },
  { at: ['strung', .3], px: 0, py: 9.4, pz: 11, lx: 0, ly: 0, lz: -7, fov: 50, slack: 0, roll: 0, bands: 1, reed: 0, beat: 1.6, bg: '#d9d2c4', tall: { py: 12, pz: 13, fov: 60 } },
  { at: ['strung', .85], px: 0, py: 9.0, pz: 10, lx: 0, ly: 0, lz: -6.4, fov: 50, reed: 1, beat: .3, tall: { py: 11.5, pz: 12, fov: 60 } },
  { at: ['st0', .4], px: -15.5, py: 1.2, pz: 1.0, lx: -6, ly: -.2, lz: -3.8, fov: 56, shed: 1.6, beat: 0, sv: 1, sx: -13.5, sy: -.62, sz: -3.6, bg: '#2a0f0c', fog: .045, sway: .10, key: 1.15, fill: .9 },
  { at: ['st1', .5], ...RUN(0), shed: 2.3, fov: 62, bg: '#33100d' },
  { at: ['st2', .5], ...RUN(1), bg: '#241c18' }, { at: ['st3', .5], ...RUN(2), bg: '#4a2f08' }, { at: ['st4', .5], ...RUN(3), bg: '#4b4438' }, { at: ['st5', .5], ...RUN(4), bg: '#1c2610' },
  { at: ['st6', .5], ...RUN(5), bg: '#4a2012' },
  { at: ['st6', 1.5], ...RUN(5), px: 8.8, py: -.1, pz: -2.0, sx: 15 },

  { at: ['weave', -.1], set: 'loom', pat: 'events', px: 0, py: 15, pz: 22.5, lx: 0, ly: 0, lz: 8.6, fov: 44, bands: 1, shed: 0, sv: 0, reed: 0, beat: .4, bg: '#d9d2c4', fog: .009, sway: .3, key: 1, fill: 1, fell: 13.6, tall: { py: 33, pz: 30.6, lz: 9.6, fov: 56 } },
  { at: ['weave', 0.12], fell: 10.6, pz: 20.28, lz: 6.4, beat: 0.22, tall: { py: 33, pz: 28.4, lz: 7.4, fov: 56 } },
  { at: ['weave', 0.23], fell: 10.4, pz: 19.16, lz: 5.3, beat: 0.33, tall: { py: 33, pz: 27.3, lz: 6.3, fov: 56 } },
  { at: ['weave', 0.36], fell: 7.7, pz: 17.85, lz: 4.0, beat: 0.46, tall: { py: 33, pz: 26.0, lz: 5.0, fov: 56 } },
  { at: ['weave', 0.46], fell: 7.4, pz: 16.84, lz: 3.0, beat: 0.56, tall: { py: 33, pz: 25.0, lz: 4.0, fov: 56 } },
  { at: ['weave', 0.58], fell: 4.7, pz: 15.63, lz: 1.8, beat: 0.68, tall: { py: 33, pz: 23.8, lz: 2.8, fov: 56 } },
  { at: ['weave', 0.69], fell: 4.4, pz: 14.51, lz: 0.7, beat: 0.79, tall: { py: 33, pz: 22.7, lz: 1.7, fov: 56 } },
  { at: ['weave', 0.82], fell: 1.6, pz: 13.2, lz: -0.6, beat: 0.92, tall: { py: 33, pz: 21.4, lz: 0.4, fov: 56 } },
  { at: ['weave', 1.2], py: 16, pz: 12.4, fell: .6, tall: { py: 33, pz: 20.6, lz: -0.4, fov: 56 } },

  { at: ['double', -.25], set: 'macro', px: -.9, py: .95, pz: 1.5, lx: .05, ly: 0, lz: .05, fov: 40, sv: 0, bg: '#1b0b09', fog: .11, sway: .03, open: .02, draw: 0, key: 1.0 },
  { at: ['double', .55], px: .2, py: .82, pz: 1.2, lx: .25, ly: 0, lz: 0, open: .18, draw: 1 },
  { at: ['double', 1.4], px: .5, py: 1.05, pz: .86, lx: .3, ly: 0, lz: 0, open: 0, draw: 1 },

  { at: ['cloth', -.3], set: 'loom', pat: 'chart', fell: 0, px: -3.4, py: 8.2, pz: 13, lx: -3.6, ly: 0, lz: 6.4, fov: 40, shed: 0, bands: 0, reed: 0, bg: '#d9d2c4', fog: .010, sway: .3, key: 1, fill: 1, sx: 30, tall: { px: 0, lx: 0, py: 15, pz: 18, fov: 50, lz: 9 } },
  { at: ['cloth', .5], px: -3.9, py: 15.5, pz: 15.5, lx: -3.9, ly: 0, lz: 5.4, fov: 40, tall: { px: 0, lx: 0, py: 19, pz: 18, fov: 50, lz: 10.4 } },
  { at: ['cloth', 1.4], px: -3.9, py: 17, pz: 13.5, lx: -3.9, ly: 0, lz: 5.6, fov: 40, tall: { px: 0, lx: 0, py: 20, pz: 17.4, fov: 50, lz: 10.6 } },

  { at: ['creel', -.2], set: 'creel', px: 0, py: 1.7, pz: 3.6, lx: .2, ly: 1.45, lz: -10, fov: 56, bg: '#1b2112', fog: .040, kx: -.35, ky: .80, kz: .48, key: 1.25, fill: 1.15, sway: .16, arr: .30, tall: { fov: 72 } },
  { at: ['creel', .42], px: -.15, py: 1.75, pz: .2, lx: 0, ly: 1.55, lz: -14, arr: 1, out: 0 },
  { at: ['creel', 1.25], px: .15, py: 1.95, pz: -6.5, lx: 0, ly: 1.7, lz: -24, out: 1 },

  { at: ['tower', -.2], set: 'tower', px: -7.4, py: -.2, pz: 8.4, lx: -1.5, ly: 1.9, lz: 0, fov: 44, bg: '#3d0e12', fog: .030, kx: -.70, ky: .34, kz: .62, key: 1.1, fill: .95, sway: .3, fold: .26, cy: -1.25, rise: .12, lease: 0, tall: { lx: 0, px: -5, pz: 11, ly: .6, fov: 58 } },
  { at: ['tower', .42], px: -4.2, py: 1.3, pz: 9.4, lx: -1.9, ly: 2.5, lz: 0, rise: 1, lease: .36, tall: { lx: 0, pz: 12, ly: 1.2, fov: 58 } },
  { at: ['tower', 1.2], px: 3.6, py: 5.2, pz: 9.6, lx: -1.5, ly: 2.7, lz: 0, lease: .95, tall: { lx: 0, px: 3, pz: 12.4, ly: 1.4, fov: 58 } },

  { at: ['knot', -.15], set: 'knot', px: -1.6, py: 1.0, pz: 6.4, lx: -.2, ly: 0, lz: 0, fov: 40, bg: '#7d1018', fog: .035, kx: -.45, ky: .72, kz: .52, key: 1.12, fill: 1, sway: .3, tight: 0, run: 0, tall: { px: 0, lx: 0, pz: 8, ly: -.7, fov: 52 } },
  { at: ['knot', .5], px: .2, py: .5, pz: 5.0, lx: 0, ly: -.1, lz: 0, tight: .75, run: .25, tall: { px: 0, lx: 0, pz: 7, ly: -.7, fov: 52 } },
  { at: ['knot', 1.3], px: 1.2, py: .2, pz: 4.3, lx: 0, ly: -.1, lz: 0, tight: 1, run: 1, tall: { px: .6, lx: 0, pz: 6.4, ly: -.7, fov: 52 } },

  { at: ['people', -.25], set: 'people', px: -2.4, py: 2.6, pz: 7.5, lx: -.6, ly: 1.4, lz: -3, fov: 46, bg: '#e8990c', fog: .042, kx: -.6, ky: .62, kz: .5, key: 1.1, fill: 1.1, sway: .4, drop: .35, pull: 0, tall: { fov: 62 } },
  { at: ['people', .4], px: -.4, py: 1.3, pz: 5.6, lx: -.3, ly: 1.3, lz: -4, drop: 1, pull: .1, tall: { fov: 62 } },
  { at: ['people', 1.25], px: 1.8, py: 1.0, pz: 3.4, lx: .2, ly: 1.5, lz: -5, pull: 1, tall: { fov: 62 } },

  { at: ['who', -.25], set: 'banner', px: -15, py: -2, pz: 15, lx: -4, ly: 1.2, lz: 0, fov: 42, bg: '#dfc79c', fog: .0035, kx: -.62, ky: .50, kz: .60, key: 1.2, fill: .95, sway: .6, wind: 1.3, tall: { px: -8, lx: 0, pz: 34, fov: 52, ly: -2 } },
  { at: ['who', .5], px: -8, py: -1, pz: 23, lx: -4.2, ly: .4, lz: 0, wind: 1, tall: { px: -3, lx: 0, pz: 40, fov: 52, ly: -3 } },
  { at: ['who', 1.4], px: -1, py: 0, pz: 26, lx: -3.6, ly: .4, lz: 0, tall: { px: 2, lx: 0, pz: 42, fov: 52, ly: -3 } },

  { at: ['gulf', -1.02], set: 'dunes', jump: true, px: -6, py: 6.2, pz: 14, lx: 0, ly: .6, lz: -12, fov: 42, bg: '#e7a85a', fog: .0135, kx: -.86, ky: .30, kz: -.42, key: 1.35, fill: .8, sway: .5, fold: 1, cy: 0, tall: { fov: 58 } },
  { at: ['gulf', 1], px: 7, py: 4.6, pz: 4, lx: -2, ly: .8, lz: -22, fov: 42, tall: { fov: 58 } },
  { at: ['claim', -1.02], set: 'loom', jump: true, pat: 'name', fell: 0, px: 0, py: 8.5, pz: 15, lx: 0, ly: 0, lz: 8.2, fov: 40, bg: '#0d0908', fog: .012, kx: -.55, ky: .62, kz: -.56, key: 1.1, fill: 1, sway: .3, tall: { py: 11, pz: 16, fov: 48, lz: 9.6 } },
  { at: ['claim', 1], px: 0, py: 8.0, pz: 14.2, lx: 0, ly: 0, lz: 8.4, tall: { py: 10.6, pz: 15.6, fov: 48, lz: 9.6 } },
];
