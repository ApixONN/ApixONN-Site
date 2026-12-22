/* The film, as camera marks. at: [section id, fraction of its scroll]. x is in reading
   direction (the engine flips it for Arabic). Unset channels hold their last value. */
export const CHANNELS = { px: 0, py: 0, pz: 0, lx: 0, ly: 0, lz: 0, fov: 40, roll: 0, sway: .25, slack: 0, shed: 0, bands: 0, beat: 0, breath: 1, fog: .01, key: 1, fill: 1, kx: -.55, ky: .62, kz: -.56,
  sx: -14, sy: .17, sz: -3, sv: 0, sr: 0, ss: 1, open: 0, draw: 0, reed: 0 };
const X = (k) => -11 + (k + .5) * 22 / 6;                 // centre of module band k
const RUN = (k) => ({ px: X(k) - 2.6, py: -.42, pz: -2.6, lx: X(k) + 3.2, ly: -.25, lz: -4.1, sx: X(k) + 1.9, sy: -.58, sz: -3.5, ss: 1.2 });
export const TRACK = [
  { at: ['hero', 0], set: 'loom', pat: 'head', bg: '#d9d2c4', px: 0, py: 10.4, pz: 16.6, lx: 0, ly: 0, lz: 7.6, fov: 40, fog: .0065, sway: .35, tall: { py: 14.5, pz: 17.5, lz: 8.6, fov: 48 } },
  { at: ['hero', 1], px: 0, py: 4.2, pz: 9, lx: 0, ly: -.4, lz: -4, fov: 44, slack: .0 },
  { at: ['loose', .12], px: 0, py: 1.9, pz: -.6, lx: 0, ly: 1.0, lz: -14, fov: 52, slack: .45, bands: 1, fog: .017 },
  { at: ['loose', .45], px: 1.2, py: 1.1, pz: -9, lx: -1.0, ly: .8, lz: -26, fov: 58, slack: 1, roll: .10 },
  { at: ['loose', .95], px: -1.4, py: .9, pz: -14, lx: 1.2, ly: .6, lz: -34, fov: 60, slack: 1, roll: -.08 },
  { at: ['strung', .22], px: 0, py: 9.4, pz: 11, lx: 0, ly: 0, lz: -7, fov: 50, slack: 0, roll: 0, bands: 1, reed: 0, beat: 1.6, bg: '#d9d2c4', tall: { py: 12, pz: 13, fov: 60 } },
  { at: ['strung', .85], px: 0, py: 9.0, pz: 10, lx: 0, ly: 0, lz: -6.4, fov: 50, reed: 1, beat: .3, tall: { py: 11.5, pz: 12, fov: 60 } },
  { at: ['shed', 0], px: -15.5, py: 1.2, pz: 1.0, lx: -6, ly: -.2, lz: -3.8, fov: 56, shed: 1.6, beat: 0, sv: 1, sx: -13.5, sy: -.62, sz: -3.6, bg: '#2a0f0c', fog: .045, sway: .10, key: 1.15, fill: .9 },
  { at: ['shed', .135], ...RUN(0), shed: 2.3, fov: 62 },
  { at: ['shed', .302], ...RUN(1) }, { at: ['shed', .469], ...RUN(2) }, { at: ['shed', .635], ...RUN(3) }, { at: ['shed', .802], ...RUN(4) },
  { at: ['shed', .969], ...RUN(5), bg: '#6b1611' },
  { at: ['double', 0], px: 10.2, py: .3, pz: -2.2, lx: 10.6, ly: -.2, lz: 1, fov: 50, shed: .3, sx: 16 },
  { at: ['double', .02], set: 'macro', px: -.8, py: .74, pz: 1.35, lx: .1, ly: 0, lz: .05, fov: 40, sv: 0, bg: '#1b0b09', fog: .11, sway: .03, open: .02, draw: 0, key: 1.0 },
  { at: ['double', .55], px: .2, py: .82, pz: 1.2, lx: .25, ly: 0, lz: 0, open: .18, draw: 1 },
  { at: ['double', .98], px: .2, py: 1.35, pz: .8, lx: .2, ly: 0, lz: 0, open: 0, draw: 1 },
  { at: ['cloth', 0], set: 'loom', pat: 'chart', px: -3.2, py: 6, pz: 12, lx: -3.4, ly: 0, lz: 6.4, fov: 40, shed: 0, bands: 0, reed: 0, bg: '#d9d2c4', fog: .010, sway: .3, key: 1, fill: 1, sx: 30 },
  { at: ['cloth', .5], px: -3.9, py: 15.5, pz: 15.5, lx: -3.9, ly: 0, lz: 5.4, fov: 40, tall: { px: 0, lx: 0, py: 19, pz: 18, fov: 50, lz: 10.4 } },
  { at: ['cloth', 1], px: -3.9, py: 16.5, pz: 14.5, lx: -3.9, ly: 0, lz: 5.6, fov: 40, tall: { px: 0, lx: 0, py: 20, pz: 17.4, fov: 50, lz: 10.6 } },
  { at: ['gulf', -1.02], set: 'dunes', px: -6, py: 6.2, pz: 14, lx: 0, ly: .6, lz: -12, fov: 42, bg: '#e7a85a', fog: .0135, kx: -.86, ky: .30, kz: -.42, key: 1.35, fill: .8, sway: .5, tall: { fov: 58 } },
  { at: ['gulf', 1], px: 7, py: 4.6, pz: 4, lx: -2, ly: .8, lz: -22, fov: 42, tall: { fov: 58 } },
  { at: ['claim', -1.02], set: 'loom', pat: 'name', px: 0, py: 8.5, pz: 15, lx: 0, ly: 0, lz: 8.2, fov: 40, bg: '#0d0908', fog: .012, kx: -.55, ky: .62, kz: -.56, key: 1.1, fill: 1, sway: .3, tall: { py: 11, pz: 16, fov: 48, lz: 9.6 } },
  { at: ['claim', 1], px: 0, py: 8.0, pz: 14.2, lx: 0, ly: 0, lz: 8.4, tall: { py: 10.6, pz: 15.6, fov: 48, lz: 9.6 } },
];
