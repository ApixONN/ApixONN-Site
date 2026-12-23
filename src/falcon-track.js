/* Camera and story marks for the clients and sales page. `at` = [section, fraction of its pinned scroll]; anything not given carries over. `tall` replaces values on portrait screens.
   The bird: bx by bz place, rad/ang a circle around that place (turns), yw heading in degrees (0 faces the viewer, 180 flies away), pit nose up (+) or down (-), rol bank, fold wings 0 open 1 shut, beat wing strokes, sit perched, legs, fan tail, lift tail,
   hy/hp head, hood 1 on 0 off. The camera: c.. place and l.. target; rel = 1 means both are measured from the bird. air: 0 early, 1 bright, 2 dusk, 3 the next morning.
   lens: the falcon's sight, 0..1 of the screen. still: time stops. gate: the approval ring, 0 none 1 shut 2 open. trail: how much of the spiral is drawn. lure, sh/sv slide the picture to leave room for the label. */
export const GLOVE = [0, 14.62, 0], AXIS = [0, 0, -34], TURNS = 4, TOP = 100, LOW = 91, GATE = 46, STAGE = [900, 60, 900];
/* the falcon's sight: camera, target, lens width, slide. `far` is what it first sees; `near` must match the first mark of `ground` */
export const SIGHT = { far: [-22, 20, -268, -46, 5, -340, 17, 0, 0], near: [-40, 44, -290, -45, 3, -339, 40, .09, 0], nearTall: [-45, 92, -276, -46, 3, -340, 44, 0, -.14] };
export const CHANNELS = { bx: 0, by: 14.62, bz: 0, rad: 0, ang: 0, yw: -40, pit: 0, rol: 0, fold: 1, beat: 0, sit: 1, legs: 0, fan: 0, lift: 0, hy: 0, hp: 0, hood: 1, cx: 0, cy: 0, cz: 0, lx: 0, ly: 0, lz: 0, rel: 1, fov: 30, sh: 0, sv: 0, sway: .12, air: 0, lens: 0, still: 0, gate: 0, trail: 0, lure: 0, track: 0, rush: 0, more: 0, town: 0, shw: 2.4, fn: 140, ff: 820 };
const N = SIGHT.near, T = SIGHT.nearTall, near = { cx: N[0], cy: N[1], cz: N[2], lx: N[3], ly: N[4], lz: N[5], fov: N[6], sh: N[7], sv: N[8] }, nearT = { cx: T[0], cy: T[1], cz: T[2], lx: T[3], ly: T[4], lz: T[5], fov: T[6], sh: T[7], sv: T[8] };
export const TRACK = [
  { at: ['hero', 0], cx: -.9, cy: .62, cz: 4.3, lx: 0, ly: .50, lz: 0, fov: 26, sh: .20, tall: { cz: 7.7, cy: .5, ly: .16, sh: .02, sv: -.165, fov: 25 } },
  { at: ['hero', .40], cx: -.7, cz: 4.0, hood: 1, tall: { cz: 7.2 } },
  { at: ['hero', .60], cx: -.62, cy: .92, cz: 1.75, ly: .84, fov: 25, sh: .08, hood: 1, tall: { cx: -.6, cy: .9, cz: 2.9, ly: .8, sh: 0, sv: -.02 } },
  { at: ['hero', .82], cz: 1.5, hood: 0, hy: 0, tall: { cz: 2.5 } },
  { at: ['hero', 1], cx: -.5, cy: 1.05, cz: 2.4, ly: .8, hood: 0, hy: 1.0, yw: -40, sh: .04, sway: .15, tall: { cz: 3.8, sh: 0 } },

  { at: ['lead', .05], cx: -.6, cy: 1.25, cz: 4.4, ly: .75, yw: 120, hy: .5, tall: { cz: 6.2 } },
  { at: ['lead', .10], by: 15.2, bz: -1.6, yw: 176, sit: 0, fold: 0, beat: 1, legs: .5, fan: .6, pit: 26, hy: 0, cx: -.3, cy: 1.0, cz: 5.4, ly: .4, shw: 3.2, tall: { cz: 7.4 } },
  { at: ['lead', .22], bx: -6, by: 38, bz: -38, yw: 186, legs: 0, fan: .2, pit: 14, rol: 12, beat: .9, cx: 1.4, cy: 1.7, cz: 7.2, ly: .1, lz: -6, fov: 40, air: .5, sway: .5, tall: { cx: 1, cz: 9.5, cy: 2 } },
  { at: ['lead', .34], bx: -12, by: 56, bz: -96, yw: 184, pit: 2, rol: 0, beat: .12, fold: .08, cx: 1.9, cy: 2.0, cz: 6.4, lx: -1.0, ly: -.6, lz: -14, sh: .20, sv: -.02, air: .8, lens: 0, tall: { cx: .8, cz: 9, sh: 0, sv: -.10 } },
  { at: ['lead', .42], lens: .34 },
  { at: ['lead', .72], bx: -18, by: 60, bz: -150, cx: 1.5, cy: 1.8, lens: .42, beat: .05, tall: { cx: .6 } },
  { at: ['lead', .90], bx: -26, by: 58, bz: -205, lens: .985, air: 1 },
  { at: ['lead', .945], bx: -70, by: 24, bz: -290, rel: 0, ...near, lens: .986, shw: 30, sway: .6, yw: 140, beat: .3, fold: .05, tall: nearT },
  { at: ['lead', .95], lens: 1 },

  { at: ['ground', .02], rel: 0, ...near, lens: 1, track: 0, tall: nearT },
  { at: ['ground', .30], cx: -44, cy: 58, cz: -316, lz: -340, fov: 40, sh: .10, track: .4, bx: -62, bz: -322, yw: 118, rol: 14, tall: { cx: -45.5, cy: 108, cz: -306, fov: 44, sh: 0, sv: -.14 } },
  { at: ['ground', .55], track: 1, bx: -46, by: 25, bz: -334, yw: 100, beat: .1 },
  { at: ['ground', .90], cy: 54, cz: -318, track: 1, bx: -28, by: 27, bz: -330, yw: 60, beat: .5, rol: 18, tall: { cy: 104 } },

  { at: ['circle', .03], rel: 0, cx: -26, cy: 104, cz: -176, lx: -30, ly: 58, lz: -330, fov: 40, tall: {} },
  { at: ['circle', .14], cx: 0, cy: 98.6, cz: -11, lx: 0, ly: 95.4, lz: -34, fov: 36, sh: .10, shw: 9, bx: 0, by: TOP, bz: -34, rad: 5.8, yw: 0, rol: -26, beat: .1, fold: .04, ang: 0, trail: 1, fn: 170, ff: 860, track: 1, tall: { cz: -4, cy: 99, sh: 0, sv: -.12, fov: 42 } },
  { at: ['circle', .88], cy: 96, cz: -13, ly: 93.6, by: LOW, rad: 2.5, ang: 1, trail: 1, rol: -36, tall: { cz: -6 } },
  { at: ['circle', 1], cy: 94, cz: -18, ly: 92, trail: 1, tall: { cz: -12 } },

  { at: ['dive', .07], bx: 0, by: 92, bz: -34, rad: 0, ang: 1, yw: -62, rol: 0, rel: 1, cx: -1.2, cy: .9, cz: 5.2, lx: 0, ly: 0, lz: 0, fov: 34, sh: .14, trail: 0, beat: .25, fold: .05, shw: 3, sway: .3, tall: { cz: 8.2, sh: 0, sv: -.12 } },
  { at: ['dive', .24], by: 94, pit: 6, beat: .45, cx: -.4, cy: 1.3, cz: 4.8, tall: { cz: 7.8 } },
  { at: ['dive', .30], by: 92, pit: -48, yw: -80, fold: .7, beat: 0, cx: .4, cy: 2.6, cz: 3.6, sh: .06, rush: .3, tall: { cz: 5.4, cy: 3.8 } },
  { at: ['dive', .36], by: 74, pit: -84, yw: -104, fold: .97, cx: .9, cy: 4.2, cz: 1.8, sh: 0, rush: 1, fov: 46, gate: 0, tall: { cy: 6, cz: 2.4, sv: 0 } },
  { at: ['dive', .425], by: GATE + .55, rush: .9, still: 0, gate: .9, cx: 1.6, cy: 3.0, cz: 2.8, tall: { cy: 4, cz: 4.6 } },
  { at: ['dive', .45], by: GATE + .45, yw: -108, rush: 0, still: 1, gate: 1, cx: 1.9, cy: 1.0, cz: 5.0, ly: -.62, fov: 38, sh: .14, sv: -.05, tall: { cx: 1.8, cy: 2.0, cz: 9.2, sh: 0, sv: -.10 } },
  { at: ['dive', .56], cx: -1.6, cy: .55, cz: 5.0, gate: 1, tall: { cx: -2.2, cy: 1.6, cz: 9.2 } },
  { at: ['dive', .62], gate: 1.02 },
  { at: ['dive', .68], cx: -4.1, cy: 1.0, cz: 3.1, gate: 2, tall: { cx: -7.6, cy: 1.8, cz: 5.4 } },
  { at: ['dive', .73], by: GATE + .4, still: 1, gate: 2, cx: -4.0, cy: 1.9, cz: 1.8, sh: .10, sv: 0, tall: { cx: -5.8, cy: 3 } },
  { at: ['dive', .775], by: GATE - 7, bz: -36, still: 0, rush: 1, gate: 2, cx: -2.4, cy: 4.2, cz: 2.4, ly: -.4, fov: 46, tall: { cx: -2.6, cy: 6.2, cz: 3.4 } },
  { at: ['dive', .81], gate: 0, by: 20, bz: -46, yw: -60, pit: -64, fold: .8 },
  { at: ['dive', .86], bx: 0, by: 3.4, bz: -60, yw: 0, pit: -4, fold: .06, rush: .25, beat: .15, cx: -3.0, cy: 1.3, cz: 4.2, ly: .1, fov: 40, sh: .12, shw: 4, tall: { cx: -2.6, cy: 2.2, cz: 6.8, sh: 0, sv: -.13 } },
  { at: ['dive', 1], by: 2.9, bz: -42, pit: 0, beat: .35, cx: -3.6, cy: 1.6, cz: 2.6, rush: .1, tall: { cx: -4.2, cz: 5.4 } },

  { at: ['glove', .06], by: 14, bz: -30, bx: -.5, pit: 12, beat: .7, cx: -3.2, cy: 3.4, cz: 9, rush: 0, tall: {} },
  { at: ['glove', .13], bx: -.8, by: 16.4, bz: -28, yw: 0, pit: 4, fold: .05, rel: 0, cx: -1.6, cy: 16.3, cz: 9.6, lx: .55, ly: 15.2, lz: -8, fov: 36, sh: .08, lure: 1, shw: 5, beat: .6, sway: .25, tall: { cx: .1, cz: 13.5, cy: 16.4, lx: .5, sh: 0, sv: -.12, fov: 38 } },
  { at: ['glove', .26], bx: -.6, by: 15.6, bz: -12, pit: 2, fold: 0, beat: .5, fan: .2, lure: 1, cx: -1.6, cy: 16.0, cz: 8.2, lz: -4, tall: { cz: 12 } },
  { at: ['glove', .35], bx: 0, by: 15.25, bz: -2.6, pit: 30, beat: .8, fan: 1, legs: 1, lure: .4, cx: -1.4, cy: 15.6, cz: 5.8, lx: .1, lz: 0, tall: { cz: 9 } },
  { at: ['glove', .41], by: 14.98, bz: -.35, pit: 46, sit: 0, beat: 1, legs: 1, lure: 0 },
  { at: ['glove', .45], by: 14.62, bz: 0, sit: 1, fold: .35, beat: .5, legs: 1, pit: 0 },
  { at: ['glove', .50], fold: 1, beat: 0, fan: 0, yw: -18, hy: -.2 },
  { at: ['glove', .74], cx: -1.8, cy: 15.35, cz: 4.2, lx: 0, ly: 15.08, lz: 0, fov: 28, sh: .15, yw: -30, shw: 2.4, tall: { cx: -1.2, cz: 6.4, cy: 15.3, ly: 14.9, sv: -.17, fov: 28, sh: .02 } },
  { at: ['glove', 1], cx: -2.4, cz: 3.9, town: 0, tall: { cx: -1.6, cz: 6.1 } },

  { at: ['hand', .26], cx: -3.0, cy: 16.6, cz: 9.4, lx: 2.6, ly: 14.6, lz: -20, fov: 30, sh: .12, town: .35, yw: 200, hy: .3, shw: 4, fn: 200, ff: 1000, sway: .4, tall: { cx: -1.5, cy: 17.4, cz: 15, lx: 1.2, ly: 14, fov: 36, sh: 0, sv: -.13 } },
  { at: ['hand', .55], town: 1 },
  { at: ['hand', 1], cx: -2.2, cy: 16.9, cz: 8.8, hy: -.4, tall: { cx: -.9, cz: 14.4 } },

  { at: ['again', .08], air: 1, sit: 1, fold: 1, beat: 0 },
  { at: ['again', .22], air: 1.6, hy: 0 },
  { at: ['again', .38], air: 2, cx: -2, cy: 17, cz: 9, yw: 188, sit: 1, fold: 1, more: 0 },
  { at: ['again', .50], air: 2.5, by: 14.62, bz: 0, sit: 1, fold: 1, yw: 186 },
  { at: ['again', .56], by: 15.4, bz: -2, sit: 0, fold: 0, beat: 1, pit: 24, legs: .4, fan: .5, shw: 6, more: 0, tall: {} },
  { at: ['again', .78], air: 3, bx: 4, by: 34, bz: -40, yw: 178, pit: 10, legs: 0, fan: .2, beat: .7, cx: 6, cy: 38, cz: -26, lx: 0, ly: 20, lz: -130, fov: 40, sh: .10, more: .5, shw: 4, tall: { cx: 5, cy: 40, cz: -22, sh: 0, sv: -.12, fov: 46 } },
  { at: ['again', 1], bx: 5, by: 47, bz: -68, pit: 3, beat: .4, cx: 7, cy: 50.5, cz: -57, ly: 18, lz: -200, more: 1, tall: { cx: 6, cy: 52, cz: -52 } },

  { at: ['claim', 0], rel: 0, cx: 901.5, cy: 62.4, cz: 916, lx: 900, ly: 61.2, lz: 900, fov: 38, sh: 0, sv: -.16, air: 3, shw: 9, more: 0, sway: 1.2, tall: { cz: 922, fov: 44, sv: -.20 } },
  { at: ['claim', .65], cx: 900, cy: 61.4, cz: 911.5, ly: 60.4, sv: -.21, tall: { cz: 916, sv: -.24 } },
];
