export type M4 = Float32Array;
export type V3 = [number, number, number];
const RAD = Math.PI / 180;

export function produit(a: M4, b: M4): M4 {
  const r = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) r[c * 4 + l] = a[l]! * b[c * 4]! + a[4 + l]! * b[c * 4 + 1]! + a[8 + l]! * b[c * 4 + 2]! + a[12 + l]! * b[c * 4 + 3]!;
  return r;
}

export function inverse(m: M4): M4 {
  const a = m[0]!, b = m[4]!, c = m[8]!, d = m[1]!, e = m[5]!, f = m[9]!, g = m[2]!, h = m[6]!, i = m[10]!;
  const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, k = 1 / (a * A + b * B + c * C);
  const r = new Float32Array([A * k, B * k, C * k, 0, (c * h - b * i) * k, (a * i - c * g) * k, (b * g - a * h) * k, 0, (b * f - c * e) * k, (c * d - a * f) * k, (a * e - b * d) * k, 0, 0, 0, 0, 1]);
  const x = m[12]!, y = m[13]!, z = m[14]!;
  for (let l = 0; l < 3; l++) r[12 + l] = -(r[l]! * x + r[4 + l]! * y + r[8 + l]! * z);
  return r;
}

export function placer(p: V3, degres: V3, echelle: V3): M4 {
  const [x, y, z] = degres.map(v => v * RAD) as V3;
  const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z);
  const [sx, sy, sz] = echelle;
  return new Float32Array([c * e * sx, (a * f + b * e * d) * sx, (b * f - a * e * d) * sx, 0, -c * f * sy, (a * e - b * f * d) * sy, (b * e + a * f * d) * sy, 0, d * sz, -b * c * sz, a * c * sz, 0, ...p, 1]);
}

export function regarder(o: V3, v: V3): M4 {
  let zx = o[0] - v[0], zy = o[1] - v[1], zz = o[2] - v[2];
  const l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
  const n = Math.hypot(zz, zx), xx = zz / n, xz = -zx / n;
  return new Float32Array([xx, 0, xz, 0, zy * xz, zz * xx - zx * xz, -zy * xx, 0, zx, zy, zz, 0, ...o, 1]);
}

export function perspective(fov: number, aspect: number, cadre: number): M4 {
  const pres = 0.1, loin = 1000, h = Math.tan((fov * RAD) / 2);
  return new Float32Array([1 / (h * aspect), 0, 0, 0, 0, 1 / h, 0, 0, 2 * cadre, 0, -(loin + pres) / (loin - pres), -1, 0, 0, (-2 * loin * pres) / (loin - pres), 0]);
}
