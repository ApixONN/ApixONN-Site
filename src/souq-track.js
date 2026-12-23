/* Camera marks for the stock page. One walk through one souq while it wakes up; nothing is cut.
   `at` = [section, fraction of its pinned scroll]; anything not given carries over. `tall` replaces values on portrait screens.
   day: 0 night, .5 dawn, 1 morning. az / el: where the sunlight comes from. go: which step the pots have reached (see LAY in souq.js).
   wake: how far down the first lane the lamps and shutters have got. sh / sv slide the picture sideways / upwards, to leave room for the label. */
export const CHANNELS = { px: 0, py: 0, pz: 0, lx: 0, ly: 0, lz: 0, fov: 42, sh: 0, sv: 0, sway: .12, day: 0, az: 30, el: 50, sun: 0, amb: .5, wake: 0, go: 0, bar1: 0, bar2: 0, gate: 0, bird: 0, peg: 0, lev: 0, ride: 0, cat: 0, bill: 0, book: 0, shw: 8, fn: 8, ff: 60 };
export const TRACK = [
  { at: ['hero', 0], px: -.2, py: 1.75, pz: 8.6, lx: .9, ly: 2.35, lz: -14, fov: 50, day: 0, az: 34, el: 52, sun: .9, amb: .5, wake: .10, tall: { fov: 62, sv: -.10, px: 0, lx: 0 } },
  { at: ['hero', .55], px: 0, pz: 5.2, lx: .5, ly: 2.2, wake: .46, day: .06, tall: { px: 0, lx: 0 } },
  { at: ['hero', 1], px: -.5, py: 1.8, pz: -4, lx: .8, ly: 2.0, lz: -18, fov: 48, wake: .74, day: .12, tall: { fov: 60, sv: -.12 } },

  { at: ['ask', .30], px: -1.7, py: 1.75, pz: -13.3, lx: 3.4, ly: 1.62, lz: -14.4, fov: 42, sh: .15, wake: .9, day: .16, shw: 6, tall: { px: -2.0, pz: -14.1, fov: 60, sh: 0, sv: -.2 } },
  { at: ['ask', .80], px: -1.5, pz: -13.9, ly: 1.6, wake: 1, day: .18, tall: { px: -1.8, pz: -14.3, sh: 0 } },

  { at: ['gate', .20], px: -.3, py: 1.9, pz: -20.6, lx: 0, ly: 2.35, lz: -30, fov: 46, sh: .14, day: .24, amb: .55, tall: { pz: -19.6, sh: 0, sv: -.14, fov: 58 } },
  { at: ['gate', .36], bar1: 0 }, { at: ['gate', .46], bar1: 1, bar2: 0 }, { at: ['gate', .60], bar2: 1, gate: 0, bird: 0, day: .32, pz: -21.6, tall: { pz: -20.4, sh: 0 } },
  { at: ['gate', .86], gate: 1, day: .44, pz: -24, sh: .05, az: 160, el: 13, sun: 2.6, amb: 1.25, bird: .1, tall: { pz: -23, sh: 0 } },

  { at: ['arrive', .06], px: 0, py: 2.3, pz: -30.6, lx: 1.0, ly: 1.9, lz: -44, fov: 46, sh: 0, bird: .5, shw: 9, day: .5, az: 112, el: 18, amb: 1.3, tall: { fov: 58, sv: -.1 } },
  { at: ['arrive', .26], px: 1.7, py: 2.75, pz: -33.9, lx: 2.75, ly: .95, lz: -41, fov: 42, sh: .15, bird: 1, go: 0, el: 27, az: 62, sun: 3.4, amb: 1.25, day: .58, tall: { px: 3.0, lx: 3.1, py: 3.3, pz: -31.3, sh: 0, sv: -.2, fov: 66 } },
  { at: ['arrive', .66], px: 2.0, pz: -34.3, go: 1, tall: { px: 3.1, pz: -31.5, sh: 0 } },
  { at: ['arrive', .90], px: 2.2, day: .62, tall: { px: 3.1, sh: 0 } },

  { at: ['match', .20], px: 2.1, py: 2.15, pz: -45.9, lx: 9, ly: 2.12, lz: -46.4, fov: 44, sh: .14, az: -52, el: 36, sun: 3.0, day: .66, peg: 0, tall: { px: -3.0, sh: 0, sv: -.17, fov: 58 } },
  { at: ['match', .32], peg: 1 }, { at: ['match', .44], peg: 2 }, { at: ['match', .58], peg: 3 }, { at: ['match', .64], peg: 3 }, { at: ['match', .74], peg: 4, px: 2.3, tall: { px: -2.8, sh: 0 } },
  { at: ['match', .90], day: .7, go: 1 },

  { at: ['cost', .05], px: 0, py: 2.6, pz: -48.5, lx: 0, ly: 1.7, lz: -62, fov: 48, sh: 0, go: 1.35, az: -18, el: 62, sun: 3.2, amb: .85, day: .74, shw: 9, tall: { fov: 58, sv: -.12 } },
  { at: ['cost', .24], px: -.5, py: 3.5, pz: -54.7, lx: -.3, ly: 1.75, lz: -62, fov: 47, sh: .165, go: 2, lev: 0, amb: .8, tall: { px: 0, lx: 0, pz: -52.6, py: 3.0, sh: 0, sv: -.2, fov: 66 } },
  { at: ['cost', .38], lev: 0 }, { at: ['cost', .52], lev: 1 }, { at: ['cost', .62], lev: 1 }, { at: ['cost', .74], lev: 2, px: 0, tall: { px: 0, sh: 0 } },
  { at: ['cost', .92], px: 1.4, py: 3.2, pz: -56.4, lx: 5, ly: 1.9, lz: -62.6, go: 2, sh: .06, day: .8, tall: { sh: 0 } },

  { at: ['stores', .07], px: 9.6, py: 2.5, pz: -60.6, lx: 21, ly: 2.0, lz: -68.6, fov: 48, sh: 0, go: 2.72, az: 38, el: 44, sun: 3.4, amb: 1.15, day: .86, shw: 11, tall: { fov: 60 } },
  { at: ['stores', .24], px: 24.4, py: 2.5, pz: -57.7, lx: 24.7, ly: 2.6, lz: -70, fov: 41, sh: .14, go: 3, ride: 0, tall: { px: 25.1, lx: 25.1, py: 3.0, pz: -51.6, sh: 0, sv: -.2, fov: 68 } },
  { at: ['stores', .36], go: 3 }, { at: ['stores', .70], go: 4, px: 24.9, tall: { px: 25.2, sh: 0 } },
  { at: ['stores', .90], go: 4, day: .9 },

  { at: ['count', .10], book: 0 }, { at: ['count', .22], book: 1, px: 20.4, py: 1.95, pz: -65.7, lx: 21.0, ly: 1.72, lz: -70.6, fov: 42, sh: .15, cat: 0, shw: 6, tall: { px: 20.15, lx: 20.15, pz: -61.5, sh: 0, sv: -.2, fov: 58 } },
  { at: ['count', .32], cat: 0, go: 4 }, { at: ['count', .54], cat: 1, go: 5, book: 1 }, { at: ['count', .66], book: 1 }, { at: ['count', .74], book: 2 }, { at: ['count', .90], px: 20.6, cat: 1, book: 2, day: .94, tall: { px: 20.2, sh: 0 } },

  { at: ['sell', .22], px: 22.3, py: 2.2, pz: -60.4, lx: 22.6, ly: 2.25, lz: -70, fov: 42, sh: .15, go: 5, bill: 0, shw: 9, tall: { px: 22.8, lx: 22.8, pz: -57.3, sh: 0, sv: -.2, fov: 58 } },
  { at: ['sell', .34], bill: 0, go: 5 }, { at: ['sell', .50], bill: .5, go: 5.1 }, { at: ['sell', .70], bill: 1, go: 6, px: 22.7, tall: { px: 22.9, sh: 0 } },
  { at: ['sell', 1], px: 27, py: 2.4, pz: -60.5, lx: 30, ly: 2.2, day: 1, sh: .05, tall: { sh: 0 } },

  { at: ['claim', 0], px: 42.5, py: 2.3, pz: -58.6, lx: 45.6, ly: 2.7, lz: -70, fov: 42, sh: 0, sv: -.12, az: 30, el: 46, sun: 3.4, amb: 1.2, shw: 10, tall: { px: 45, pz: -56, fov: 56, sv: -.17 } },
  { at: ['claim', .6], px: 46, py: 2.2, pz: -59.6, lx: 46, ly: 2.75, tall: { px: 46, pz: -55.6, fov: 58, sv: -.19 } },
];
