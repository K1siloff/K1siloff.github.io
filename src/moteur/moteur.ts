import { avancerIntro, etat, finirIntro, lisse, reduit } from './etat';
import { GRILLE } from './grille';
import { inverse, perspective, placer, produit, regarder, type M4, type V3 } from './matrices';
import { MOUVEMENT, PLEIN_ECRAN, POINTS_FS, POINTS_VS, SOURIS } from './nuanceurs';
import { NIVEAUX, Qualite } from './qualite';

const PSEUDO = 'KISILOFF';
const FOV = 30;
const PIXELS_MAX = 2_300_000;
const COTE_SOURIS = 128;

interface Etape { pos: V3; vise: V3; cadre: number; pres: number; souris: number }
const ETAPES: Etape[] = [
  { pos: [-1.17, 0, 6], vise: [0, 0, 0], cadre: 0, pres: 0, souris: 1 },
  { pos: [-2.7, 1.1, 2.7], vise: [0.6, 0.1, -1], cadre: -0.2, pres: 1, souris: 0.3 },
  { pos: [1.7, 0.9, 2.9], vise: [-0.9, -0.2, -1.4], cadre: 0.2, pres: 1, souris: 0.2 },
  { pos: [2.9, -1, -4.6], vise: [0.2, 0.3, -1], cadre: 0, pres: 1, souris: 0.3 },
  { pos: [-3.4, -1.8, 2.4], vise: [0.3, 0.2, -1], cadre: 0.2, pres: 1, souris: 0.3 },
  { pos: [-1.17, 0, 6], vise: [0, 0, 0], cadre: 0, pres: 0, souris: 0.25 },
];

const borne = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

export function demarrer(canvas: HTMLCanvasElement): () => void {
  const imageFixe = () => {
    document.documentElement.classList.add('fixe');
    finirIntro();
  };
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl) { imageFixe(); return () => {}; }
  try {
    return lancer(canvas, gl, imageFixe);
  } catch (e) {
    console.error(e);
    imageFixe();
    return () => {};
  }
}

function lancer(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, imageFixe: () => void): () => void {
  const sansMouvement = reduit();
  const tactile = matchMedia('(pointer: coarse)').matches;
  const cote = tactile ? 200 : 360;
  const total = cote * cote;
  const qualite = new Qualite(tactile);
  if (qualite.niveau >= NIVEAUX.length) { imageFixe(); return () => {}; }
  const fin = new AbortController();
  const ecoute = { passive: true, signal: fin.signal } as const;

  function programme(vs: string, fs: string) {
    const p = gl.createProgram();
    const morceaux = ([[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const).map(([type, source]) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(p, s);
      return s;
    });
    gl.linkProgram(p);
    let places: Record<string, WebGLUniformLocation | null> | undefined;
    return {
      utiliser() {
        if (!places) {
          if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || morceaux.map(s => gl.getShaderInfoLog(s)).join('\n') || 'programme refusé');
          places = {};
          const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
          for (let i = 0; i < n; i++) { const nom = gl.getActiveUniform(p, i)!.name; places[nom] = gl.getUniformLocation(p, nom); }
        }
        gl.useProgram(p);
      },
      u: (nom: string) => places?.[nom] ?? null,
    };
  }
  const pSouris = tactile ? null : programme(PLEIN_ECRAN, SOURIS), pMouvement = programme(PLEIN_ECRAN, MOUVEMENT), pPoints = programme(POINTS_VS, POINTS_FS);
  gl.bindVertexArray(gl.createVertexArray());

  const flottant = !!gl.getExtension('EXT_color_buffer_float');
  if (!flottant && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('textures flottantes absentes');
  gl.getExtension('OES_texture_float_linear');
  function texture(l: number, h: number, interne: number, donnees: Float32Array | null, filtre: number) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, interne, l, h, 0, gl.RGBA, gl.FLOAT, donnees);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filtre], [gl.TEXTURE_MAG_FILTER, filtre], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  function cible(l: number, h: number, interne: number, donnees: Float32Array | null, filtre: number) {
    const t = texture(l, h, interne, donnees, filtre), f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('cible de rendu refusée');
    return { t, f };
  }
  const poser = (unite: number, t: WebGLTexture | null, type: number = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + unite); gl.bindTexture(type, t); };

  const origine = new Float32Array(total * 4), hasard = new Float32Array(total * 4), visee = new Float32Array(total * 4);
  for (let i = 0; i < total * 4; i++) { origine[i] = i % 4 === 3 ? 1 : Math.random() * 2 - 1; hasard[i] = Math.random(); }
  const tOrigine = texture(cote, cote, gl.RGBA32F, origine, gl.NEAREST), tHasard = texture(cote, cote, gl.RGBA32F, hasard, gl.NEAREST), tCible = texture(cote, cote, gl.RGBA32F, visee, gl.NEAREST);
  const format = flottant ? gl.RGBA32F : gl.RGBA16F;
  let positions = [cible(cote, cote, format, origine, gl.NEAREST), cible(cote, cote, format, origine, gl.NEAREST)] as const;
  let sillage = tactile ? null : [cible(COTE_SOURIS, COTE_SOURIS, gl.RGBA16F, null, gl.LINEAR), cible(COTE_SOURIS, COTE_SOURIS, gl.RGBA16F, null, gl.LINEAR)] as const;

  const tMatcap = texture(1, 1, gl.RGBA, null, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([90, 90, 90, 255]));
  etat.charge.total++;
  const matcap = new Image();
  matcap.onload = () => {
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    poser(0, tMatcap); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, matcap);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    etat.charge.fait++;
  };
  matcap.onerror = () => { etat.charge.fait++; };
  matcap.src = `${import.meta.env.BASE_URL}images/matcap.png`;

  const tForme = gl.createTexture();
  let formePrete = false;
  etat.charge.total++;
  const calcul = new Worker(new URL('./forme.worker.ts', import.meta.url), { type: 'module' });
  calcul.onmessage = (e: MessageEvent<Float32Array>) => {
    poser(5, tForme, gl.TEXTURE_3D);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA16F, GRILLE, GRILLE, GRILLE, 0, gl.RGBA, gl.FLOAT, e.data);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.CLAMP_TO_EDGE);
    formePrete = true;
    etat.charge.fait++;
    calcul.terminate();
  };
  calcul.onerror = () => { arreter(); imageFixe(); };

  const modele = placer([0.343294, 0.16, -1], [-28.4, 390, 4.92], [5, 5, 6]);
  const versLocal = inverse(modele);
  const encre = (() => {
    const c = document.createElement('canvas'); c.width = 1600; c.height = 360;
    const x = c.getContext('2d', { willReadFrequently: true })!;
    const police = (corps: number) => { x.font = `900 ${corps}px "Arial Black", "Helvetica Neue", Arial, sans-serif`; };
    police(300);
    police(Math.min((300 * 1540) / x.measureText(PSEUDO).width, 330));
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(PSEUDO, 800, 180);
    const d = x.getImageData(0, 0, 1600, 360).data, points: number[] = [];
    for (let i = 0; i < 1600 * 360; i++) if (d[i * 4 + 3]! > 128) points.push(i);
    return points;
  })();
  const local = (x: number, y: number, z: number, w: number): V3 => [0, 1, 2].map(l => versLocal[l]! * x + versLocal[4 + l]! * y + versLocal[8 + l]! * z + versLocal[12 + l]! * w) as V3;
  let hausse: V3 = [0, 0, 0];
  let largeur = 0, hauteur = 0, dpr = 1;
  function viserPseudo() {
    const oeil: V3 = [-1.17, 0, 6], e = regarder(oeil, [0, 0, 0]), aspect = largeur / hauteur;
    const vue = 2 * Math.hypot(...oeil) * Math.tan((FOV * Math.PI) / 360);
    const pas = Math.min(vue * aspect * (aspect < 1 ? 0.94 : 0.74), vue * 2.4) / 1600;
    for (let i = 0; i < total; i++) {
      const p = encre[(Math.random() * encre.length) | 0]!;
      const x = ((p % 1600) + Math.random() - 800) * pas, y = (180 - Math.floor(p / 1600) - Math.random()) * pas, z = (Math.random() - 0.5) * 0.12;
      visee.set(local(e[0]! * x + e[4]! * y + e[8]! * z, e[1]! * x + e[5]! * y + e[9]! * z, e[2]! * x + e[6]! * y + e[10]! * z, 1), i * 4);
    }
    poser(3, tCible);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cote, cote, gl.RGBA, gl.FLOAT, visee);
    hausse = local(e[4]! * vue * 0.15, e[5]! * vue * 0.15, e[6]! * vue * 0.15, 0);
  }

  let nombre = 0, rangees = 0;
  function regler() {
    const n = NIVEAUX[qualite.niveau]!;
    rangees = Math.ceil(cote * n.part); nombre = rangees * cote;
    dpr = Math.min(window.devicePixelRatio || 1, n.finesse, Math.sqrt(PIXELS_MAX / (largeur * hauteur)));
    const l = Math.round(largeur * dpr), h = Math.round(hauteur * dpr);
    if (canvas.width !== l || canvas.height !== h) { canvas.width = l; canvas.height = h; }
  }
  let finRendu = 5, temps = 0, attente = 0;
  function redimensionner() {
    const l = innerWidth, h = innerHeight;
    if (l === largeur && (h === hauteur || (tactile && Math.abs(h - hauteur) < 160))) return;
    const premier = !largeur;
    largeur = l; hauteur = h; finRendu = temps + 1;
    regler();
    clearTimeout(attente);
    if (premier) viserPseudo(); else attente = window.setTimeout(viserPseudo, 250);
  }

  const souris = { x: innerWidth / 2, y: innerHeight / 2 }, avant = { ...souris };
  let bougeA = -1e9;
  if (!tactile) addEventListener('pointermove', e => { souris.x = e.clientX; souris.y = e.clientY; etat.actifA = bougeA = performance.now(); }, ecoute);
  addEventListener('resize', redimensionner, ecoute);
  addEventListener('scroll', () => { etat.actifA = performance.now(); finRendu = temps + 0.4; }, ecoute);
  redimensionner();

  function avancerSillage(p: NonNullable<typeof pSouris>, s: NonNullable<typeof sillage>, HZ: number) {
    const dx = souris.x - avant.x, dy = souris.y - avant.y, l = Math.hypot(dx, dy);
    p.utiliser();
    gl.bindFramebuffer(gl.FRAMEBUFFER, s[1].f); gl.viewport(0, 0, COTE_SOURIS, COTE_SOURIS);
    poser(0, s[0].t); gl.uniform1i(p.u('tAvant'), 0);
    gl.uniform2f(p.u('uTaille'), COTE_SOURIS, COTE_SOURIS);
    gl.uniform2f(p.u('uA'), avant.x / largeur, 1 - avant.y / hauteur); gl.uniform2f(p.u('uB'), souris.x / largeur, 1 - souris.y / hauteur);
    const force = Math.min((l / 15) * 10, 10);
    gl.uniform2f(p.u('uForce'), borne(dx * force, -900, 900), borne(-dy * force, -900, 900));
    gl.uniform1f(p.u('uRayon'), l > 0.01 ? (Math.min(l * 12, 60) * 0.6) / 200 : 0);
    gl.uniform1f(p.u('uAspect'), largeur / hauteur); gl.uniform1f(p.u('uHZ'), HZ);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    sillage = [s[1], s[0]];
    avant.x = souris.x; avant.y = souris.y;
  }

  const camera = { p: 0, x: 0, y: 0 };
  let brut = performance.now(), dernier = brut, image = 0;
  etat.actifA = brut;

  function boucle(n: number) {
    image = requestAnimationFrame(boucle);
    if (qualite.mesurer(n - brut)) {
      if (qualite.niveau >= NIVEAUX.length) { arreter(); imageFixe(); return; }
      regler();
    }
    brut = n;
    const calme = etat.intro.finie && n - etat.actifA > 4000 && (etat.intro.morph === 1 || etat.intro.morph === 0);
    if (n - dernier < (calme ? 31 : 14.5)) return;
    const dt = Math.min((n - dernier) / 1000, 0.1); dernier = n;
    temps += dt;
    if (sansMouvement && temps > finRendu && etat.intro.finie) return;
    avancerIntro(temps, dt, sansMouvement);
    dessiner(dt, n);
  }

  function dessiner(dt: number, n: number) {
    const HZ = dt * 60, i = etat.intro;
    const but = i.lacheA < 0 ? 0 : etat.place;
    camera.p += (but - camera.p) * (sansMouvement ? 1 : 1 - Math.exp(-dt * 3.2));
    const k0 = Math.min(Math.floor(camera.p), ETAPES.length - 2), k = lisse(camera.p - k0), a = ETAPES[k0]!, b = ETAPES[k0 + 1]!;
    const entre = (u: number, v: number) => u + (v - u) * k;
    const amp = sansMouvement ? 0 : entre(a.souris, b.souris) * i.regard, suivi = 1 - Math.exp(-dt * 3);
    camera.x += (-(souris.x / largeur * 2 - 1) * amp - camera.x) * suivi;
    camera.y += ((souris.y / hauteur * 2 - 1) * 2 * amp - camera.y) * suivi;
    const oeil: V3 = [entre(a.pos[0], b.pos[0]) + camera.x, entre(a.pos[1], b.pos[1]) + camera.y, entre(a.pos[2], b.pos[2])];
    const monde = regarder(oeil, [entre(a.vise[0], b.vise[0]), entre(a.vise[1], b.vise[1]), entre(a.vise[2], b.vise[2])]);
    const vp: M4 = produit(perspective(FOV, largeur / hauteur, largeur > 860 ? entre(a.cadre, b.cadre) : 0), inverse(monde));

    const remue = !!pSouris && !!sillage && !sansMouvement && n - bougeA < 2500;
    gl.disable(gl.BLEND);
    if (remue) avancerSillage(pSouris, sillage!, HZ);
    else { avant.x = souris.x; avant.y = souris.y; }

    const m = pMouvement, d = i.finie ? hausse : [0, 0, 0];
    m.utiliser();
    gl.bindFramebuffer(gl.FRAMEBUFFER, positions[1].f); gl.viewport(0, 0, cote, rangees);
    poser(0, positions[0].t); poser(1, tOrigine); poser(2, tHasard); poser(3, tCible); poser(4, remue ? sillage![0].t : null); poser(5, tForme, gl.TEXTURE_3D);
    ['tPos', 'tOrigine', 'tHasard', 'tCible', 'tSouris', 'tForme'].forEach((nom, u) => gl.uniform1i(m.u(nom), u));
    gl.uniform1f(m.u('uTemps'), temps); gl.uniform1f(m.u('uHZ'), HZ);
    gl.uniform1f(m.u('uFormation'), i.forme); gl.uniform1f(m.u('uMorph'), formePrete ? i.morph : 0); gl.uniform1f(m.u('uSouffle'), i.souffle);
    gl.uniform1f(m.u('uSouris'), remue ? 1 : 0); gl.uniform3f(m.u('uDecal'), d[0]!, d[1]!, d[2]!);
    gl.uniformMatrix4fv(m.u('uProjection'), false, vp); gl.uniformMatrix4fv(m.u('uModele'), false, modele); gl.uniformMatrix4fv(m.u('uCamera'), false, monde);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    positions = [positions[1], positions[0]];

    const manque = Math.max(262144 / nombre, 1), p = pPoints;
    p.utiliser();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    poser(0, positions[0].t); poser(1, tHasard); poser(2, tMatcap);
    gl.uniform1i(p.u('tPos'), 0); gl.uniform1i(p.u('tHasard'), 1); gl.uniform1i(p.u('tMatcap'), 2);
    gl.uniform1i(p.u('uCote'), cote); gl.uniform1f(p.u('uDpr'), dpr); gl.uniform1f(p.u('uTaille'), Math.min(manque ** 0.2, 1.6)); gl.uniform1f(p.u('uPres'), entre(a.pres, b.pres));
    gl.uniform3f(p.u('uOeil'), ...oeil); gl.uniform1f(p.u('uTemps'), temps);
    const ecriture = 1 + (largeur < hauteur ? 0.4 : 1.3) * lisse(i.forme) * (1 - lisse(i.morph * 1.6));
    gl.uniform1f(p.u('uEclat'), ecriture * Math.min(manque ** 0.3, 1.8));
    gl.uniformMatrix4fv(p.u('uVueProjection'), false, vp); gl.uniformMatrix4fv(p.u('uModele'), false, modele);
    gl.drawArrays(gl.POINTS, 0, nombre);
  }

  function arreter() {
    cancelAnimationFrame(image); clearTimeout(attente); fin.abort(); calcul.terminate();
  }
  canvas.addEventListener('webglcontextlost', () => { arreter(); imageFixe(); }, { signal: fin.signal });
  image = requestAnimationFrame(n => { brut = dernier = n; image = requestAnimationFrame(boucle); });
  return arreter;
}
