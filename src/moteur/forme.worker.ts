import { BIAIS, COUCHE_1, COUCHE_2, DECALAGE, SORTIE } from './coefficients';
import { DEMI_COTE, GRILLE } from './grille';

const f = [new Float64Array(4), new Float64Array(4), new Float64Array(4)];

function distance(x: number, y: number, z0: number): number {
  const z = Math.sqrt(z0 * z0 + 0.0215) - Math.sqrt(0.012);
  const p = [z, x, y, 1];
  const l = Math.hypot(x, y, z);
  if (l > 0.8) return l - 0.7;
  for (let k = 0; k < 3; k++) {
    const m = COUCHE_1[k]!;
    for (let j = 0; j < 4; j++) f[k]![j] = Math.sin(p[0]! * m[j * 4]! + p[1]! * m[j * 4 + 1]! + p[2]! * m[j * 4 + 2]! + m[j * 4 + 3]!);
  }
  let total = DECALAGE;
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i < 4; i++) {
      let s = BIAIS[k]![i]!;
      for (let n = 0; n < 3; n++) {
        const m = COUCHE_2[k]![n]!, e = f[n]!;
        s += m[i]! * e[0]! + m[4 + i]! * e[1]! + m[8 + i]! * e[2]! + m[12 + i]! * e[3]!;
      }
      total += SORTIE[k]![i]! * Math.sin(s);
    }
  }
  return total;
}

const N = GRILLE, d = new Float32Array(N * N * N), volume = new Float32Array(N * N * N * 4);
const coord = (i: number) => ((i + 0.5) / N) * 2 * DEMI_COTE - DEMI_COTE;
for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) d[i++] = distance(coord(x), coord(y), coord(z));

const lire = (x: number, y: number, z: number) => {
  const c = (v: number) => Math.min(Math.max(v, 0), N - 1);
  return d[c(x) + N * (c(y) + N * c(z))]!;
};
for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) {
  const gx = lire(x + 1, y, z) - lire(x - 1, y, z), gy = lire(x, y + 1, z) - lire(x, y - 1, z), gz = lire(x, y, z + 1) - lire(x, y, z - 1);
  const l = Math.hypot(gx, gy, gz) || 1;
  volume[i] = gx / l; volume[i + 1] = gy / l; volume[i + 2] = gz / l; volume[i + 3] = d[i / 4]!;
}
self.postMessage(volume, { transfer: [volume.buffer] });
