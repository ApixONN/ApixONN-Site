/* Camera and ship marks for the finance page. One voyage is one year; nothing is cut.
   `at` = [section, fraction of its pinned scroll]; anything not given carries over. `tall` replaces values on portrait screens.
   sx: how far the ship has sailed. px..lz: camera and what it looks at, measured from the ship. sh / sv slide the picture in the frame.
   tod: 0 dawn, .4 noon, .72 sunset, .82 blue hour, 1 night, 1.25 the next dawn. saz / laz: bearing of the sun disc and of the key light
   (0 = behind the scene, 90 = ahead of the bow, 180 = behind the camera). */
export const HOME_X = 480, GATE_X = 356, SHOAL_X = 184;
export const CHANNELS = {
  sx: 0, px: 0, py: 0, pz: 0, lx: 0, ly: 0, lz: 0, fov: 38, sh: 0, sv: 0, sway: .3, tod: 0, saz: 0, laz: 140, shw: 16, fn: 40, ff: 260,
  swell: .6, mirror: 0, speed: 1, sail: 1, load: 0, la: 0, lb: 0, lc: 0, crew: 0, match: 0, draft: 0, lead: 0, shoal: 0, fleet: 0, cur: 0, chain: 0, l1: 0, l2: 0, chart: 0, drop: 0, unload: 0,
};
export const TRACK = [
  { at: ['hero', 0], sx: -92, px: 19, py: 1.7, pz: 17, lx: 0, ly: 6.0, lz: 0, fov: 44, sh: .17, tod: .02, saz: -46, laz: 118, swell: .75, tall: { px: 21, pz: 21, ly: 5.4, sh: 0, sv: -.15, fov: 56 } },
  { at: ['hero', .55], sx: -72, px: 13, py: 2.2, pz: 20, tod: .06, tall: { px: 14, pz: 25 } },
  { at: ['hero', 1], sx: -34, px: 2, py: 5, pz: 27, lx: 1, ly: 5.6, sh: .10, tod: .10, sail: 1, speed: 1, tall: { px: 2, pz: 34, sh: 0, sv: -.16 } },

  { at: ['load', .18], sx: 0, px: -3.5, py: 5.4, pz: 24.5, lx: .5, ly: 5.0, lz: -3, fov: 40, sh: .175, tod: .15, saz: -30, laz: 150, swell: .22, speed: 0, sail: 0, load: 0, tall: { px: 0, pz: 31, sh: 0, sv: -.17, fov: 48 } },
  { at: ['load', .30], load: .12 },
  { at: ['load', .62], px: 1.5, py: 6.6, pz: 21.5, ly: 4.8, load: .62, tod: .19, tall: { px: 1, pz: 28 } },
  { at: ['load', .84], load: 1, tod: .21 },
  { at: ['load', 1], sx: 6, px: 10, py: 7, pz: 15, lx: 1, ly: 3.4, lz: -1, speed: .4, tall: { px: 10, pz: 22 } },

  { at: ['balance', .15], sx: 34, px: 18.5, py: 7.9, pz: 1.4, lx: 0, ly: 3.2, lz: 0, fov: 40, sh: .155, tod: .30, saz: -120, laz: 60, swell: .30, speed: .7, la: 0, shw: 13, tall: { px: 25, py: 11, pz: 1.4, ly: 2.6, sh: 0, sv: -.19, fov: 46 } },
  { at: ['balance', .36], sx: 40, la: 1, lb: 0 },
  { at: ['balance', .46], la: 1, lb: 0, lc: 0 },
  { at: ['balance', .62], sx: 48, lb: 1, lc: 0, tod: .36 },
  { at: ['balance', .72], lb: 1, lc: 1 },
  { at: ['balance', .88], sx: 56, px: 17.5, py: 8.0, pz: 3.0, tod: .40, tall: { px: 24, py: 11, pz: 2.4 } },
  { at: ['balance', 1], sx: 66, px: 12, py: 8.2, pz: 13, sail: 0, tall: { px: 16, py: 9, pz: 19 } },

  { at: ['crew', .16], sx: 92, px: -7, py: 6.6, pz: 17.5, lx: -.4, ly: 2.6, lz: 1.4, fov: 40, sh: .19, tod: .48, saz: -20, laz: 150, swell: .30, speed: .5, sail: .0, crew: .08, shw: 16, tall: { px: -5, py: 10, pz: 27, sh: 0, sv: -.18, fov: 44 } },
  { at: ['crew', .50], sx: 102, crew: .62 },
  { at: ['crew', .74], sx: 108, crew: 1, tod: .56 },
  { at: ['crew', 1], sx: 124, px: 0, py: 6, pz: 27, ly: 4.6, lz: 0, tod: .66, sail: 0, tall: { px: 0, pz: 38 } },

  { at: ['mirror', .20], sx: 160, px: 1, py: 2.1, pz: 41, lx: .5, ly: .2, lz: 0, fov: 43, sh: .155, tod: .845, saz: 14, laz: 128, swell: .02, mirror: 1, speed: 0, crew: 1, match: 0, tall: { px: .5, pz: 47, sh: 0, sv: -.13, fov: 56 } },
  { at: ['mirror', .60], match: .8, sx: 161 },
  { at: ['mirror', .68], match: .8 },
  { at: ['mirror', .78], match: 1, px: 1, py: 1.9, pz: 38, tod: .86, tall: { px: .5, pz: 44 } },
  { at: ['mirror', 1], sx: 166, px: -1, py: .75, pz: 21, ly: -.2, fov: 42, sh: .10, mirror: .6, swell: .1, tall: { px: -1, pz: 26, sh: 0, sv: -.08, fov: 52 } },

  { at: ['depth', .12], sx: 172, px: -3, py: -3.3, pz: 17.5, lx: 1, ly: -2.4, lz: 0, fov: 42, sh: .14, tod: .40, saz: -20, laz: 150, swell: .30, mirror: 0, speed: .3, shw: 15, shoal: 0, lead: 0, fn: 6, ff: 62, tall: { px: 0, py: -3.8, pz: 24, sh: 0, sv: -.18, fov: 48 } },
  { at: ['depth', .34], sx: 177, lead: 1 },
  { at: ['depth', .70], sx: 184, px: 0, py: -3.0, draft: 1, shoal: 1, tall: { px: 1, py: -3.6 } },
  { at: ['depth', .86], sx: 186, px: 1, py: -2.6, pz: 17, tod: .42, tall: { px: 1, pz: 23 } },
  { at: ['depth', 1], sx: 196, px: -2, py: 1.4, pz: 26, ly: 3, tod: .44, saz: -30, lead: 0, fn: 40, ff: 260, tall: { px: -2, pz: 34, sv: -.12 } },

  { at: ['fleet', .20], sx: 244, px: 1, py: 6.8, pz: 41, lx: -.5, ly: 6.6, lz: -8, fov: 40, sh: .15, tod: .52, saz: -35, laz: 152, swell: .55, speed: 1, sail: 1, draft: 0, fleet: .35, shw: 32, cur: 0, tall: { px: 0, py: 10, pz: 66, sh: 0, sv: -.17, fov: 48 } },
  { at: ['fleet', .46], sx: 258, fleet: .8, cur: 0 },
  { at: ['fleet', .72], sx: 270, fleet: 1, cur: 1, tod: .60 },
  { at: ['fleet', 1], sx: 296, px: -20, py: 9, pz: 22, lx: 6, ly: 5, lz: -2, fleet: 1, tod: .68, shw: 22, tall: { px: -26, py: 11, pz: 26 } },

  { at: ['gate', .18], sx: 322, px: -27, py: 11.5, pz: 1.2, lx: 22, ly: 3.2, lz: 0, fov: 38, sh: .17, tod: .755, saz: 72, laz: 215, swell: .28, speed: .3, sail: .0, fleet: 0, l1: 0, l2: 0, chain: 0, shw: 30, ff: 118, tall: { px: -38, py: 16, pz: 1, sh: 0, sv: -.18, fov: 46 } },
  { at: ['gate', .34], sx: 325, l1: 1 },
  { at: ['gate', .46], l1: 1, l2: 0 },
  { at: ['gate', .60], sx: 328, l2: 1, chain: 0 },
  { at: ['gate', .76], sx: 336, chain: 1, tod: .79 },
  { at: ['gate', 1], sx: 366, px: -20, py: 5, pz: 13, lx: 6, ly: 6, tod: .90, sail: 0, speed: .5, tall: { px: -26, py: 7, pz: 17 } },

  { at: ['stars', .20], sx: 408, px: -5, py: 1.9, pz: 24, lx: 2, ly: 13, lz: -10, fov: 54, sh: .13, tod: 1, saz: -64, laz: 150, swell: .12, mirror: .35, speed: .35, sail: 0, chart: .05, shw: 16, tall: { px: 0, py: 2.6, pz: 31, ly: 15, sh: 0, sv: -.10, fov: 62 } },
  { at: ['stars', .52], sx: 416, chart: 1, drop: 0 },
  { at: ['stars', .60], drop: 0 },
  { at: ['stars', .76], sx: 420, drop: 1 },
  { at: ['stars', 1], sx: 440, px: -8, py: 5, pz: 27, ly: 6, lz: -4, fov: 44, tod: 1.06, saz: -50, drop: 1, tall: { px: -6, pz: 38 } },

  { at: ['home', .20], sx: 480, px: 6.5, py: 6.6, pz: 24, lx: 1, ly: 4.4, lz: -4, fov: 42, sh: .17, ff: 260, tod: 1.18, saz: -40, laz: 142, swell: .15, mirror: .15, speed: 0, sail: 0, drop: 0, chart: 0, unload: 0, tall: { px: 3, py: 8, pz: 32, sh: 0, sv: -.18, fov: 48 } },
  { at: ['home', .66], unload: 1, tod: 1.23, px: 3.5, tall: { px: 1 } },
  { at: ['home', 1], px: 0, py: 7, pz: 24, tod: 1.25, tall: { px: 0, pz: 34 } },

  { at: ['claim', 0], sx: 580, px: -23, py: 3.4, pz: -5, lx: -8, ly: 3.0, lz: 0, fov: 38, sh: 0, sv: -.195, tod: 1.25, saz: 74, laz: 236, swell: .24, mirror: .15, speed: .2, sail: 1, unload: 1, shw: 14, tall: { px: -26, pz: -3, sv: -.2, fov: 44 } },
  { at: ['claim', .6], sx: 586, px: -18.2, py: 2.9, pz: -.9, ly: 2.75, tall: { px: -20.5, pz: -.6, sv: -.24 } },
];
