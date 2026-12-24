/* A small person who shows each move, drawn from joint positions. Two poses per drawing; the page swings between them.
   A pose is [hip x, hip y, lean, far foot x y, near foot x y, far hand x y, near hand x y]. Facing right. The floor is at 92. */
(function (root) {
'use strict';
const A = 13.5, L = 19.5, T = 26, r = Math.PI / 180;
const P = {}, S = [56, 54, 2, 54, 90, 58, 90], add = (n, a, b, o = {}) => { P[n] = { a, b, ...o }; };
const st = (hl, hr, x = {}) => [x.h ?? 56, x.y ?? 53.5, x.t ?? 2, x.fl ?? 54, x.fly ?? 90, x.fr ?? 58, x.fry ?? 90, ...hl, ...hr];
const same = p => [p, p], F = (hy, w, hl, hr, x = 60, t = 0) => [x, hy, t, x - w, 90, x + w, 90, ...hl, ...hr];
// legs and hips, from the side
add('squat', st([66, 38], [67, 38]), [45, 73, 26, 54, 90, 58, 90, 68, 55, 69, 55]);
add('bsquat', st([54, 30], [56, 30]), [45, 72, 32, 54, 90, 58, 90, 56, 51, 58, 51], { bar: 'back' });
add('sumo', F(53, 17, [57, 54], [63, 54]), F(68, 19, [57, 70], [63, 70]), { f: 1 });
add('legpress', [44, 80, -42, 68, 62, 70, 58, 38, 84, 40, 84], [44, 80, -42, 78, 54, 80, 50, 38, 84, 40, 84], { prop: 'press' });
add('wallsit', [40, 70, 0, 58, 90, 60, 90, 50, 66, 52, 66], [40, 71, 0, 58, 90, 60, 90, 50, 67, 52, 67], { prop: 'wall' });
add('legext', [44, 66, -6, 62, 86, 63, 86, 42, 70, 44, 70], [44, 66, -6, 82, 68, 83, 68, 42, 70, 44, 70], { prop: 'seat' });
add('hinge', st([62, 54], [63, 54]), [44, 56, 74, 54, 90, 58, 90, 66, 74, 68, 74]);
add('deadlift', st([61, 54], [62, 54]), [41, 70, 56, 54, 90, 58, 90, 62, 80, 64, 80]);
add('slhinge', st([60, 54], [61, 54]), [54, 55, 74, 20, 48, 56, 90, 78, 72, 79, 72]);
add('swing', [42, 60, 62, 52, 90, 58, 90, 48, 70, 50, 70], st([82, 32], [83, 32]));
add('backext', [52, 60, 118, 22, 86, 24, 88, 70, 80, 72, 80], [52, 60, 52, 22, 86, 24, 88, 72, 52, 74, 52], { prop: 'pad' });
add('split', [54, 57, 0, 34, 90, 74, 90, 53, 56, 56, 56], [54, 70, 0, 32, 90, 74, 90, 53, 70, 56, 70]);
add('rlunge', st([55, 54], [59, 54]), [54, 70, 2, 30, 90, 74, 90, 53, 70, 56, 70]);
add('slunge', F(53, 6, [54, 52], [66, 52]), [72, 68, 14, 34, 90, 80, 90, 72, 64, 82, 64], { f: 1 });
add('stepup', [46, 56, 10, 40, 90, 68, 74, 46, 54, 50, 54], [66, 37, 2, 70, 58, 68, 74, 65, 38, 69, 38], { prop: 'step' });
add('bulg', [54, 58, 4, 26, 74, 70, 90, 53, 58, 57, 58], [52, 70, 8, 26, 74, 70, 90, 54, 71, 58, 71], { prop: 'lowbench' });
add('thrust', [58, 84, -40, 76, 90, 78, 90, 56, 78, 58, 78], [58, 68, -88, 78, 90, 80, 90, 56, 62, 58, 62], { prop: 'benchL' });
add('bridge', [58, 86, -90, 76, 90, 78, 90, 52, 89, 54, 89], [60, 72, -118, 76, 90, 78, 90, 52, 89, 54, 89]);
add('clam', [58, 82, -90, 80, 88, 80, 86, 26, 74, 40, 88], [58, 82, -90, 80, 88, 80, 85, 26, 74, 40, 88], { clam: 1 });
add('sideleg', [58, 84, -90, 94, 90, 94, 86, 26, 78, 44, 88], [58, 84, -90, 94, 90, 88, 60, 26, 78, 44, 88]);
add('legcurl', [58, 70, -90, 94, 70, 95, 72, 26, 80, 28, 80], [58, 70, -90, 74, 50, 75, 50, 26, 80, 28, 80], { prop: 'flat', k: -1 });
add('nordic', [48, 70, 0, 30, 90, 32, 90, 58, 58, 60, 58], [60, 76, 48, 30, 90, 32, 90, 84, 72, 86, 72], { kneel: 1 });
add('calf', st([57, 53], [59, 53]), st([57, 47], [59, 47], { y: 47.5, fly: 84, fry: 84 }), { toes: 1 });
add('seatcalf', [44, 66, 4, 62, 90, 63, 90, 58, 62, 60, 62], [44, 66, 4, 62, 84, 63, 84, 58, 60, 60, 60], { prop: 'seat', toes: 1 });
// pushes
add('bench', [60, 71, -90, 78, 90, 80, 90, 40, 60, 42, 60], [60, 71, -90, 78, 90, 80, 90, 36, 45, 38, 45], { prop: 'flat', e: -1 });
add('incline', [58, 74, -48, 76, 90, 78, 90, 50, 50, 52, 50], [58, 74, -48, 76, 90, 78, 90, 46, 31, 48, 31], { prop: 'tilt', e: -1 });
add('floorpress', [60, 86, -90, 78, 90, 80, 90, 44, 74, 46, 74], [60, 86, -90, 78, 90, 80, 90, 36, 60, 38, 60], { e: -1 });
add('seatpress', [42, 66, -6, 58, 90, 60, 90, 50, 46, 52, 46], [42, 66, -6, 58, 90, 60, 90, 65, 42, 67, 42], { prop: 'seat' });
add('pushup', [50, 68, 66, 16, 90, 18, 90, 76, 90, 78, 90], [50, 80, 82, 16, 90, 18, 90, 76, 90, 78, 90], { e: -1, k: -1 });
add('kneepush', [48, 74, 58, 26, 86, 28, 86, 74, 90, 76, 90], [48, 82, 76, 26, 86, 28, 86, 74, 90, 76, 90], { e: -1, k: -1, kneeOn: 1 });
add('incpush', [48, 62, 44, 24, 90, 26, 90, 76, 62, 78, 62], [52, 66, 54, 24, 90, 26, 90, 76, 62, 78, 62], { e: -1, k: -1, prop: 'boxR' });
add('standpress', [52, 54, 4, 40, 90, 64, 90, 64, 36, 66, 36], [52, 54, 6, 40, 90, 64, 90, 80, 32, 82, 32], { anchor: 'left' });
add('dips', [54, 58, 10, 40, 80, 42, 80, 58, 54, 60, 54], [54, 72, 18, 40, 92, 42, 92, 58, 54, 60, 54], { prop: 'dipbars', e: -1, k: -1 });
add('flye', [60, 71, -90, 78, 90, 80, 90, 24, 60, 50, 60], [60, 71, -90, 78, 90, 80, 90, 35, 45, 39, 45], { prop: 'flat' });
add('seatfly', F(66, 12, [38, 42], [82, 42]), F(66, 12, [58, 40], [62, 40]), { f: 1, prop: 'stool', sit: 1 });
add('frontraise', st([60, 54], [61, 54]), st([83, 26], [84, 26]));
add('ohp', F(51.8, 6, [44, 26], [76, 26]), F(51.8, 6, [51, 3], [69, 3]), { f: 1, e: -1, wide: 1 });
add('kneelpress', [52, 72, 0, 34, 90, 72, 90, 50, 70, 60, 38], [52, 72, 0, 34, 90, 72, 90, 50, 70, 54, 20]);
add('pike', [52, 50, 128, 30, 90, 32, 90, 84, 90, 86, 90], [52, 52, 136, 30, 90, 32, 90, 84, 90, 86, 90], { k: 1, deep: 1 });
add('latraise', F(51.8, 6, [47, 53], [73, 53]), F(51.8, 6, [27, 28], [93, 28]), { f: 1 });
add('rearfly', [46, 58, 72, 54, 90, 58, 90, 70, 76, 72, 76], [46, 58, 72, 54, 90, 58, 90, 58, 32, 84, 36]);
add('facepull', F(51.8, 7, [50, 34], [70, 34]), F(51.8, 7, [40, 20], [80, 20]), { f: 1, e: -1, link: 1 });
add('upright', F(51.8, 6, [52, 53], [68, 53]), F(51.8, 6, [50, 34], [70, 34]), { f: 1, e: -1 });
// pulls
add('row', [44, 58, 72, 34, 76, 56, 90, 68, 76, 70, 78], [44, 58, 72, 34, 76, 56, 90, 68, 76, 56, 60], { prop: 'benchL2', e: -1, one: 1 });
add('bentrow', [44, 58, 64, 54, 90, 58, 90, 66, 74, 68, 74], [44, 58, 64, 54, 90, 58, 90, 52, 58, 54, 58], { e: -1 });
add('csrow', [44, 62, 50, 30, 90, 32, 90, 68, 72, 70, 72], [44, 62, 50, 30, 90, 32, 90, 54, 56, 56, 56], { prop: 'chestpad', e: -1 });
add('seatrow', [42, 74, 6, 72, 74, 74, 76, 68, 56, 70, 56], [42, 74, -4, 72, 74, 74, 76, 50, 62, 52, 62], { prop: 'rowseat', anchor: 'right', e: -1 });
add('bandrow', [46, 54, 2, 40, 90, 52, 90, 71, 38, 73, 38], [46, 54, 0, 40, 90, 52, 90, 52, 44, 54, 44], { anchor: 'right', e: -1 });
add('invrow', [56, 76, -72, 88, 90, 90, 90, 34, 42, 36, 42], [57, 68, -66, 88, 90, 90, 90, 36, 42, 38, 42], { prop: 'lowbar', e: 1 });
add('pulldown', F(68, 12, [42, 18], [78, 18]), F(68, 12, [42, 40], [78, 40]), { f: 1, prop: 'stool', sit: 1, e: 1, link: 1, up: 1 });
add('pullup', [60, 58, 0, 54, 82, 66, 82, 44, 8, 76, 8], [60, 40, 0, 54, 64, 66, 64, 44, 8, 76, 8], { f: 1, prop: 'highbar', e: 1 });
add('straightpull', [50, 54, 14, 48, 90, 54, 90, 80, 24, 82, 24], [50, 54, 14, 48, 90, 54, 90, 62, 54, 64, 54], { anchor: 'topright' });
add('pullover', [60, 71, -90, 78, 90, 80, 90, 34, 45, 36, 45], [60, 71, -90, 78, 90, 80, 90, 10, 58, 12, 58], { prop: 'flat' });
add('hang', [60, 50, 0, 57, 88, 63, 88, 46, 8, 74, 8], [60, 50, 2, 59, 88, 65, 88, 46, 8, 74, 8], { f: 1, prop: 'highbar' });
// arms
add('curl', st([60, 54], [61, 54]), st([66, 32], [67, 32]));
add('inccurl', [54, 74, -40, 72, 90, 74, 90, 36, 80, 38, 80], [54, 74, -40, 72, 90, 74, 90, 50, 56, 52, 56], { prop: 'tilt2' });
add('conc', [42, 68, 34, 60, 90, 62, 90, 58, 64, 66, 76], [42, 68, 34, 60, 90, 62, 90, 58, 64, 66, 54], { prop: 'seat', one: 1 });
add('pushdown', st([68, 38], [69, 38], { t: 6 }), st([64, 54], [65, 54], { t: 6 }), { anchor: 'top', e: 1 });
add('triext', st([50, 18], [51, 18]), st([57, 2], [58, 2]), { e: -1 });
add('skull', [60, 71, -90, 78, 90, 80, 90, 24, 58, 26, 58], [60, 71, -90, 78, 90, 80, 90, 34, 45, 36, 45], { prop: 'flat', e: 1 });
add('kickback', [44, 58, 66, 54, 90, 58, 90, 60, 62, 62, 62], [44, 58, 66, 54, 90, 58, 90, 42, 46, 44, 46], { e: -1 });
add('benchdip', [54, 68, 0, 78, 90, 80, 90, 42, 66, 44, 66], [56, 80, 0, 78, 90, 80, 90, 42, 66, 44, 66], { prop: 'boxL', e: -1 });
add('wrist', [42, 68, 30, 60, 90, 62, 90, 72, 70, 73, 70], [42, 68, 30, 60, 90, 62, 90, 71, 65, 72, 65], { prop: 'seat' });
add('carry', [56, 54, 2, 44, 88, 68, 90, 54, 54, 60, 54], [58, 54, 2, 70, 90, 46, 88, 56, 54, 62, 54]);
add('ocarry', [56, 54, 0, 44, 88, 68, 90, 50, 54, 58, 2], [58, 54, 0, 70, 90, 46, 88, 52, 54, 60, 2], { one: 1 });
// core
add('plank', [52, 76, 76, 18, 90, 20, 90, 84, 90, 86, 90], [52, 77.5, 78, 18, 90, 20, 90, 84, 90, 86, 90], { k: -1, forearm: 1 });
add('sideplank', [54, 84, 66, 18, 90, 20, 90, 80, 90, 78, 90], [54, 72, 72, 18, 90, 20, 90, 80, 90, 82, 34], { k: -1 });
add('deadbug', [58, 86, -90, 78, 70, 78, 68, 32, 60, 34, 60], [58, 86, -90, 78, 70, 96, 86, 8, 80, 34, 60]);
add('birddog', [44, 70, 88, 36, 88, 38, 88, 70, 90, 72, 90], [44, 70, 88, 36, 88, 8, 66, 96, 66, 72, 90], { k: -1, all4: 1 });
add('hollow', [56, 86, -68, 92, 76, 93, 77, 14, 58, 15, 59], [56, 86, -66, 92, 74, 93, 75, 14, 56, 15, 57]);
add('rollout', [44, 72, 66, 32, 90, 34, 90, 74, 86, 76, 86], [54, 78, 80, 32, 90, 34, 90, 100, 86, 102, 86], { k: -1, kneeOn: 1 });
add('legraise', [54, 86, -90, 92, 86, 93, 86, 44, 90, 46, 90], [54, 86, -90, 56, 48, 57, 48, 44, 90, 46, 90]);
add('hangknee', [58, 60, 0, 56, 92, 58, 92, 58, 8, 60, 8], [56, 58, 8, 70, 70, 72, 70, 58, 8, 60, 8], { prop: 'highbar' });
add('taps', [50, 68, 66, 16, 90, 18, 90, 76, 90, 78, 90], [50, 68, 66, 16, 90, 18, 90, 76, 90, 72, 60], { k: -1 });
add('crunch', [58, 86, -90, 76, 90, 78, 90, 24, 78, 26, 78], [58, 86, -62, 76, 90, 78, 90, 44, 62, 46, 62], { neck: 24 });
add('kneelcrunch', [44, 72, 10, 30, 90, 32, 90, 54, 36, 56, 36], [44, 72, 64, 30, 90, 32, 90, 68, 56, 70, 56], { anchor: 'top', kneeOn: 1, k: 1 });
add('twist', [54, 84, -30, 78, 86, 80, 86, 56, 66, 58, 66], [54, 84, -24, 78, 86, 80, 86, 34, 78, 36, 78]);
add('chop', F(56, 11, [42, 64], [46, 62], 60, -6), F(51.8, 11, [80, 16], [84, 18], 60, 8), { f: 1 });
add('bicycle', [58, 86, -64, 94, 82, 72, 66, 42, 60, 44, 60], [58, 86, -62, 72, 66, 94, 82, 44, 60, 46, 60], { neck: 20 });
add('windmill', F(51.8, 12, [50, 2], [70, 54], 60, 0), [56, 55, 58, 48, 90, 72, 90, 76, 18, 82, 68], { f: 1, one: -1 });
// speed, jumps, games
add('jump', [46, 70, 30, 54, 90, 58, 90, 44, 62, 46, 62], [56, 38, 2, 53, 75, 57, 75, 62, 0, 64, 2]);
add('boxjump', [34, 70, 30, 40, 90, 44, 90, 30, 60, 32, 60], [66, 56, 24, 74, 74, 78, 74, 86, 40, 88, 40], { prop: 'boxR' });
add('skater', [44, 66, -10, 66, 82, 40, 90, 40, 62, 62, 52], [76, 66, 10, 80, 90, 54, 82, 58, 52, 80, 62], { f: 1 });
add('jacks', F(51.8, 5, [49, 53], [71, 53]), F(52, 18, [48, 5], [72, 5]), { f: 1 });
add('shuffle', F(64, 14, [44, 52], [76, 52], 52, 0), F(64, 20, [52, 52], [84, 52], 62, 0), { f: 1 });
add('feet', [56, 58, 16, 54, 82, 60, 90, 68, 42, 60, 52], [56, 58, 16, 52, 90, 62, 82, 60, 52, 68, 42]);
add('run', [56, 52, 14, 34, 74, 72, 86, 74, 38, 52, 50], [56, 52, 14, 72, 86, 34, 74, 52, 50, 74, 38], { e: 1 });
add('throw', [46, 58, -8, 36, 90, 60, 90, 38, 44, 40, 44], [54, 56, 14, 40, 90, 68, 90, 84, 32, 86, 32], { ball: 1, prop: 'wallR' });
add('highknee', [56, 52, 2, 55, 90, 72, 60, 66, 34, 52, 52], [56, 52, 2, 72, 60, 57, 90, 52, 52, 66, 34]);
add('balance', [58, 54, 0, 48, 72, 58, 90, 44, 36, 76, 36], [58, 54, 2, 68, 72, 58, 90, 46, 34, 78, 36]);
add('slam', st([58, 2], [59, 2]), [42, 68, 50, 54, 90, 58, 90, 74, 72, 76, 72], { ball: 1 });
add('climber', [50, 68, 66, 16, 90, 62, 84, 76, 90, 78, 90], [50, 68, 66, 62, 84, 16, 90, 76, 90, 78, 90], { k: 1 });
add('burpee', [50, 68, 66, 16, 90, 18, 90, 76, 90, 78, 90], [56, 40, 2, 53, 77, 57, 77, 60, 2, 62, 2]);
add('rope', F(51.8, 4, [44, 50], [76, 50]), F(49, 4, [44, 46], [76, 46]), { f: 1, rope: 1, air: 1 });
add('battle', [44, 64, 20, 52, 90, 56, 90, 72, 40, 72, 58], [44, 64, 20, 52, 90, 56, 90, 72, 58, 72, 40], { anchor: 'floor' });
add('sled', [44, 64, 56, 22, 90, 50, 86, 88, 46, 90, 46], [44, 64, 56, 50, 86, 22, 90, 88, 46, 90, 46], { prop: 'sled' });
add('thruster', [45, 72, 20, 54, 90, 58, 90, 64, 48, 66, 48], st([58, 2], [60, 2]));
add('bike', [44, 56, 32, 60, 82, 62, 68, 76, 44, 78, 44], [44, 56, 32, 62, 68, 60, 82, 76, 44, 78, 44], { prop: 'bike' });
add('rower', [50, 78, 22, 74, 82, 76, 82, 80, 58, 82, 58], [32, 78, -14, 68, 82, 70, 82, 42, 62, 44, 62], { prop: 'rower', anchor: 'right' });
add('stairs', [54, 50, 10, 50, 88, 68, 70, 72, 40, 74, 40], [56, 48, 10, 68, 70, 50, 88, 72, 40, 74, 40], { prop: 'stairs' });
add('swim', [54, 62, 84, 20, 56, 20, 68, 100, 54, 60, 74], [56, 62, 84, 20, 68, 20, 56, 60, 74, 102, 54], { prop: 'water', k: -1 });
// loosen up and stretch
add('catcow', [42, 70, 84, 34, 88, 36, 88, 66, 90, 68, 90], [42, 72, 92, 34, 88, 36, 88, 66, 90, 68, 90], { k: -1, all4: 1, arch: 1 });
add('hipflex', [48, 70, -2, 26, 90, 70, 90, 60, 60, 66, 66], [58, 74, -8, 26, 90, 72, 90, 64, 62, 70, 66]);
add('calfst', [48, 58, 22, 24, 90, 60, 90, 80, 34, 82, 34], [54, 58, 24, 24, 90, 62, 90, 82, 36, 84, 36], { prop: 'wallR' });
add('hamst', [46, 54, 10, 44, 90, 72, 90, 58, 58, 60, 58], [42, 56, 58, 44, 90, 72, 90, 68, 66, 70, 66]);
add('fig4', [56, 86, -90, 70, 66, 78, 66, 62, 72, 64, 72], [56, 86, -88, 62, 64, 70, 64, 58, 70, 60, 70]);
add('child', [40, 76, 74, 34, 88, 36, 88, 88, 88, 90, 88], [36, 80, 82, 32, 88, 34, 88, 86, 90, 88, 90], { k: 1, all4: 1 });
add('cobra', [50, 86, 78, 14, 90, 16, 90, 70, 90, 72, 90], [50, 86, 44, 14, 90, 16, 90, 72, 90, 74, 90], { k: -1, e: -1 });
add('butterfly', F(80, 3, [56, 86], [64, 86]), F(80, 3, [56, 86], [64, 86]), { f: 1, wideknee: 1 });
/* two bones from a to b, bending to one side */
function bend(x1, y1, x2, y2, a, b, s) {
  let dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || .01; const m = a + b - .1; if (d > m) { x2 = x1 + dx * m / d; y2 = y1 + dy * m / d; dx = x2 - x1; dy = y2 - y1; d = m; }
  if (d < Math.abs(a - b) + 2) d = Math.abs(a - b) + 2; const q = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - q * q)) * s, ux = dx / d, uy = dy / d;
  return [x1 + ux * q + uy * h, y1 + uy * q - ux * h, x2, y2];
}
const n1 = v => Math.round(v * 10) / 10, line = (p, c, w) => `<path class="${c}" stroke-width="${w}" d="M${p.map(n1).join(' ').replace(/^(\S+ \S+) /, '$1L')}"/>`;
const rect = (x, y, w, h, c = 'pr', rx = 2) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`, seg = (...p) => `<path class="pl" d="M${p.join(' ')}"/>`;
const PROP = {
  wall: rect(24, 14, 5, 78), wallR: rect(88, 8, 5, 84), seat: rect(32, 71, 22, 5) + rect(41, 76, 4, 16) + rect(29, 38, 5, 36), press: '<path class="pr" d="M18 52l5-3 22 34-5 3z"/>' + rect(26, 86, 24, 5), pad: rect(48, 63, 14, 7) + seg(52, 70, 44, 92) + seg(18, 92, 60, 92),
  step: rect(58, 76, 26, 16), lowbench: rect(14, 76, 22, 5) + rect(18, 81, 4, 11) + rect(28, 81, 4, 11), benchL: rect(14, 70, 22, 6) + rect(18, 76, 4, 16) + rect(28, 76, 4, 16), benchL2: rect(16, 78, 52, 5) + rect(20, 83, 4, 9) + rect(60, 83, 4, 9), flat: rect(16, 74, 52, 5) + rect(20, 79, 4, 13) + rect(60, 79, 4, 13),
  tilt: '<path class="pr" d="M30 48l5-3.500 26 31-5 4z"/>' + rect(52, 78, 18, 5) + rect(56, 83, 4, 9) + rect(40, 68, 4, 24), tilt2: '<path class="pr" d="M30 46l5-3 22 33-5 4z"/>' + rect(48, 78, 18, 5) + rect(54, 83, 4, 9) + rect(38, 66, 4, 26), chestpad: '<path class="pr" d="M50 70l4 3 24-26-4-4z"/>' + rect(62, 62, 4, 30), boxR: rect(68, 64, 30, 28), boxL: rect(20, 68, 24, 24), dipbars: seg(44, 55, 78, 55) + seg(74, 55, 74, 92),
  stool: rect(46, 73, 28, 5) + rect(58, 78, 4, 14), rowseat: rect(28, 80, 34, 4) + rect(76, 62, 4, 30), lowbar: seg(16, 42, 58, 42) + seg(20, 42, 20, 92), highbar: seg(24, 7, 96, 7), sled: rect(88, 40, 5, 42) + rect(72, 82, 36, 6), bike: '<circle class="pl" cx="76" cy="76" r="13"/>' + seg(44, 62, 48, 84, 76, 76, 74, 44) + rect(37, 59, 15, 4), rower: rect(14, 84, 90, 3) + '<circle class="pl" cx="94" cy="74" r="10"/>', stairs: '<path class="pr" d="M42 92V88H60V72H78V56H96V92Z"/>', water: '<path class="pl" d="M8 70q8-6 16 0t16 0 16 0 16 0 16 0 16 0 16 0"/>' };
const held = (kit, x, y, side, both, pose) => kit === 'd' ? (both ? `<g class="wt"><rect x="${n1(x - 5)}" y="${n1(y - 2)}" width="10" height="3" rx="1"/><rect x="${n1(x - 7)}" y="${n1(y - 4.5)}" width="4" height="8" rx="1.500"/><rect x="${n1(x + 3)}" y="${n1(y - 4.5)}" width="4" height="8" rx="1.500"/></g>` : '')
  : kit === 'k' ? `<g class="wt"><circle cx="${n1(x)}" cy="${n1(y + 6)}" r="5.500"/><path class="hd" d="M${n1(x - 3.5)} ${n1(y + 3)}v-3a3.500 3.500 0 0 1 7 0v3"/></g>` : kit === 'b' ? `<g class="wt"><circle cx="${n1(x)}" cy="${n1(y)}" r="9"/><circle class="hub" cx="${n1(x)}" cy="${n1(y)}" r="2"/></g>` : '';
function draw(pose, kit, t) {
  const p = P[pose] ?? P.squat, v = p.a.map((x, i) => x + (p.b[i] - x) * t), [hx, hy, lean, flx, fly, frx, fry, hlx, hly, hrx, hry] = v, k = p.k ?? 1, e = p.e ?? 1, f = p.f;
  const sx = hx + T * Math.sin(lean * r), sy = hy - T * Math.cos(lean * r), hd = lean + (p.neck ?? 0), cx = sx + 11 * Math.sin(hd * r), cy = sy - 11 * Math.cos(hd * r), wS = f ? 7.5 : 0, wH = f ? 4.5 : 0;
  const kn = (x, y, a, b, side) => { const s = f ? side * (p.wideknee || p.sit ? 1 : .9) : k; return [x, y, ...bend(x, y, a, b, L, L, s)]; }, el = (x, y, a, b, side) => [x, y, ...bend(x, y, a, b, A, A, f ? -side * e : -e)];
  const far = kn(hx - wH, hy, flx, fly, -1), near = kn(hx + wH, hy, frx, fry, 1), al = el(sx - wS, sy + 2, hlx, hly, -1), ar = el(sx + wS, sy + 2, hrx, hry, 1);
  const foot = q => { const [x, y] = q.slice(-2); return p.all4 || p.kneeOn || p.kneel || y < 62 ? '' : `<path class="shoe" stroke-width="5" d="M${n1(x - (f ? 1 : 0))} ${n1(y + (p.toes && y < 88 ? 2 : 0))}l${f ? (q === far ? -4 : 4) : 5} ${p.toes ? n1((90 - y) * .7) : 0}"/>`; };
  const H1 = al.slice(-2), H2 = ar.slice(-2), kk = p.ball ? 'o' : kit; let tool = '';
  const barry = kit === 'b' && f; if (p.bar === 'back' && kit === 'b' || p.bar === 'back' && kit === 'm') tool = held('b', sx - 3, sy); else if (barry) tool = `<path class="rod" d="M${n1(H1[0] - 14)} ${n1(H1[1])}H${n1(H2[0] + 14)}"/>` + rect(n1(H1[0] - 15), n1(H1[1] - 7), 4, 14, 'wtr') + rect(n1(H2[0] + 11), n1(H2[1] - 7), 4, 14, 'wtr');
  else if (kk === 'd' && f && Math.hypot(H1[0] - H2[0], H1[1] - H2[1]) > 9 && !p.one) tool = held('d', ...H1, 0, 1) + held('d', ...H2, 0, 1); else if (kk === 'k' && p.one === -1) tool = held('k', H1[0], H1[1] - 10); else if (['d', 'k', 'b'].includes(kk) && !p.nohold) tool = held(kk, ...H2, 0, 1);
  if (p.ball || kk === 'o' && ['curl'].includes(pose)) tool = `<circle class="ball" cx="${n1((H1[0] + H2[0]) / 2 + 1)}" cy="${n1((H1[1] + H2[1]) / 2)}" r="6"/>`; if (pose === 'rollout') tool = `<circle class="pl" cx="${n1(H2[0])}" cy="${n1(H2[1])}" r="5"/>`;
  let rope = ''; const an = { left: [8, H2[1]], right: [112, H2[1] + 4], top: [86, 4], topright: [104, 4], floor: [112, 90] }[p.anchor], cls = kit === 'e' ? 'band' : 'cab';
  if (an && 'cemr'.includes(kit)) rope = `<path class="${cls}" d="M${an.map(n1).join(' ')}L${H2.map(n1).join(' ')}"/>`; if (p.link && 'cem'.includes(kit)) rope = `<path class="${cls}" d="M${H1.map(n1).join(' ')}L${H2.map(n1).join(' ')}"/>` + (p.up || kit !== 'e' ? `<path class="${cls}" d="M60 0L${n1((H1[0] + H2[0]) / 2)} ${n1((H1[1] + H2[1]) / 2)}"/>` : '');
  if (p.rope) rope = `<path class="cab" d="M${H1.map(n1).join(' ')}Q60 ${n1(t < .5 ? 118 : 118)} ${H2.map(n1).join(' ')}"/>`; if (kit === 'e' && ['shuffle', 'clam', 'squat'].includes(pose)) rope = `<path class="band" d="M${far.slice(2, 4).map(n1).join(' ')}L${near.slice(2, 4).map(n1).join(' ')}"/>`; if (kit === 'e' && pose === 'curl') rope = `<path class="band" d="M58 91L${H2.map(n1).join(' ')}"/>`;
  if (p.clam) near.splice(2, 2, 74, n1(76 - 18 * t));
  const mid = p.arch ? `<path class="torso" stroke-width="12" d="M${n1(hx)} ${n1(hy)}Q${n1((hx + sx) / 2)} ${n1((hy + sy) / 2 - 8 + 15 * t)} ${n1(sx)} ${n1(sy)}"/>` : `<path class="torso" stroke-width="${f ? 17 : 12.5}" d="M${n1(hx)} ${n1(hy - (f ? 2 : 0))}L${n1(sx)} ${n1(sy + (f ? 3 : 1))}"/>`;
  return `<path class="floor" d="M6 94.500H114"/>${PROP[p.prop] ?? ''}${rope && !p.rope ? rope : ''}<g class="fr">${line(f ? far : far, 'leg', 7.5)}${foot(far)}${f ? '' : line(al, 'arm', 5.5)}</g>${f ? line(near, 'leg', 7.5) + foot(near) : ''}${mid}${f ? '' : line(near, 'leg', 7.5) + foot(near)}<path class="short" stroke-width="${f ? 12 : 10}" d="M${n1(hx - (f ? 3 : 0))} ${n1(hy)}L${n1(near[0] + (near[2] - near[0]) * .45)} ${n1(near[1] + (near[3] - near[1]) * .45)}"/>${f ? `<path class="short" stroke-width="12" d="M${n1(hx + 3)} ${n1(hy)}L${n1(far[0] + (far[2] - far[0]) * .45)} ${n1(far[1] + (far[3] - far[1]) * .45)}"/>` : ''}<circle class="skin" cx="${n1(cx)}" cy="${n1(cy)}" r="7"/><path class="hair" d="M${n1(cx)} ${n1(cy)}m-7.300 -.500a7.300 7.300 0 0 1 14.600 -1c-4 -2 -9 -3 -14.600 1z"/>${f ? `<circle class="bun" cx="${n1(cx)}" cy="${n1(cy - 8)}" r="3"/>` : `<circle class="bun" cx="${n1(cx - 8 * Math.cos(hd * r))}" cy="${n1(cy - 8 * Math.sin(hd * r) - 1)}" r="3"/>`}${f ? line(al, 'arm', 5.5) : ''}${line(ar, 'arm', 5.5)}${tool}${p.rope ? rope : ''}`;
}
const svg = (m, t = 1, c = '') => `<svg class="fig ${c}" viewBox="0 -8 120 106" aria-hidden="true" data-pose="${m.pose}" data-kit="${m.kit}">${draw(m.pose, m.kit, t)}</svg>`;
/* everything marked "go" on the page moves; still for people who ask for less motion */
const still = root.matchMedia?.('(prefers-reduced-motion: reduce)'); let raf = 0;
function tick(ms) { const t = (1 - Math.cos((ms % 2600) / 2600 * 2 * Math.PI)) / 2, e = t * t * (3 - 2 * t); document.querySelectorAll('.fig.go').forEach(s => { s.innerHTML = draw(s.dataset.pose, s.dataset.kit, e); }); raf = requestAnimationFrame(tick); }
const start = () => { if (!raf && !still?.matches && !document.hidden) raf = requestAnimationFrame(tick); }, stop = () => { cancelAnimationFrame(raf); raf = 0; };
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
const out = { svg, draw, start, stop, P }; if (typeof module !== 'undefined' && module.exports) module.exports = out; else root.Fig = out;
})(typeof window !== 'undefined' ? window : globalThis);
