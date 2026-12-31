import { BRUIT, MELANGE } from './glsl';
import { DEMI_COTE } from './grille';

const TETE = `#version 300 es
precision highp float;
precision highp sampler3D;
`;

export const PLEIN_ECRAN = `${TETE}
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }`;

export const SOURIS = `${TETE}
uniform sampler2D tAvant;
uniform vec2 uA, uB, uForce, uTaille;
uniform float uRayon, uAspect, uHZ;
out vec4 sortie;
void main() {
  vec2 uv = gl_FragCoord.xy / uTaille;
  vec3 v = texture(tAvant, uv - texture(tAvant, uv).xy * uHZ / 60.0 / uTaille).xyz;
  v *= pow(vec3(0.98, 0.98, 0.97), vec3(uHZ));
  if (uRayon > 0.0) {
    vec2 k = vec2(uAspect, 1.0), pa = (uv - uA) * k, ba = (uB - uA) * k;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0.0, 1.0);
    float f = clamp(length(pa - ba * h) / uRayon, 0.0, 1.0) - 1.0;
    v += -f * f * f * vec3(uForce, 1.0);
  }
  sortie = vec4(v.xy, min(v.z, 1.5), 1.0);
}`;

export const MOUVEMENT = `${TETE}
uniform sampler2D tPos, tOrigine, tHasard, tCible, tSouris;
uniform sampler3D tForme;
uniform float uTemps, uHZ, uFormation, uMorph, uSouffle, uSouris;
uniform vec3 uDecal;
uniform mat4 uProjection, uModele, uCamera;
out vec4 sortie;
${BRUIT}
vec4 forme(vec3 p) {
  if (max(abs(p.x), max(abs(p.y), abs(p.z))) > ${(DEMI_COTE - 0.02).toFixed(2)}) return vec4(normalize(p), length(p) - 0.7);
  vec4 f = texture(tForme, p / ${(DEMI_COTE * 2).toFixed(2)} + 0.5);
  return vec4(normalize(f.xyz + 1e-6), f.w);
}
void main() {
  ivec2 ij = ivec2(gl_FragCoord.xy);
  vec3 pos = texelFetch(tPos, ij, 0).xyz, origine = texelFetch(tOrigine, ij, 0).xyz;
  vec4 hasard = texelFetch(tHasard, ij, 0);

  vec3 posIntro = pos;
  if (uMorph < 1.0) {
    float pris = hasard.w < 0.1 ? 0.0 : smoothstep(hasard.x * 0.6, hasard.x * 0.6 + 0.4, uFormation);
    float force = pris * (1.0 - clamp(uMorph * 8.0, 0.0, 1.0));
    vec3 cible = texelFetch(tCible, ij, 0).xyz + uDecal;
    posIntro += (cible - posIntro) * (1.0 - pow(1.0 - 0.1 * force, uHZ));
    posIntro += curlNoise(pos * 0.9 + uTemps * 0.12) * uHZ * (0.0014 * (1.0 - pris) + 0.0045 * uSouffle * (0.4 + hasard.y));
    posIntro += (origine - posIntro) * (1.0 - pow(0.955, uHZ)) * smoothstep(0.0, 0.2, uMorph);
  }

  if (uMorph > 0.0) {
    if (length(pos) > 0.7) pos /= 2.0;
    pos += curlNoise(pos * 0.1 + uTemps * 0.05) * 0.0002 * uHZ;
    vec4 f = forme(pos);
    pos += cross(normalize(pos), f.xyz) * 0.0011 * uHZ;
    pos -= f.xyz * f.w * (1.0 - pow(0.5, uHZ));
    pos += (origine - pos) * 0.0004 * uHZ;
  }
  if (uMorph < 1.0) {
    float m = smoothstep(hasard.x * 0.5, hasard.x * 0.5 + 0.5, uMorph);
    pos = mix(posIntro, pos, m * m * m);
  }

  if (uSouris > 0.0) {
    vec4 clip = uProjection * uModele * vec4(pos, 1.0);
    vec3 s = texture(tSouris, clip.xy / clip.w * 0.5 + 0.5).xyz;
    pos += mat3(uCamera) * vec3(s.xy, 0.0) * 0.00004 * uHZ * min(s.z, 1.0) * uSouris;
  }
  sortie = vec4(pos, 1.0);
}`;

export const POINTS_VS = `${TETE}
uniform sampler2D tPos, tHasard;
uniform mat4 uVueProjection, uModele;
uniform vec3 uOeil;
uniform float uDpr, uPres, uTaille;
uniform int uCote;
flat out vec4 vHasard;
void main() {
  ivec2 ij = ivec2(gl_VertexID % uCote, gl_VertexID / uCote);
  vec4 h = texelFetch(tHasard, ij, 0);
  vec3 monde = (uModele * vec4(texelFetch(tPos, ij, 0).xyz * mix(1.0, 1.5, pow(h.y, 150.0)), 1.0)).xyz;
  float d = distance(monde, uOeil);
  float echelle = max(smoothstep(3.0, 15.0, d), 0.2 * uPres) * mix(0.5, 1.0, h.z);
  vHasard = h;
  gl_Position = uVueProjection * vec4(monde, 1.0);
  gl_PointSize = min(80.0 * echelle / d * uTaille, 9.0) * uDpr;
  if (echelle < 0.1 && uPres > 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const POINTS_FS = `${TETE}
uniform sampler2D tMatcap;
uniform float uTemps, uEclat;
flat in vec4 vHasard;
out vec4 sortie;
${MELANGE}
void main() {
  vec2 c = vec2(gl_PointCoord.x, 1.0 - gl_PointCoord.y) - 0.5;
  if (dot(c, c) > 0.25) discard;
  vec3 couleur = mix(vec3(mix(0.0, 0.2, vHasard.x)), vec3(0.6, 0.45, 1.0), pow(vHasard.z, 100.0));
  couleur *= 0.5 + (0.4 + sin(uTemps * 4.0 + vHasard.y * 20.0)) * pow(vHasard.z, 10.0) * 2.5;
  float a = sin(uTemps + vHasard.z * 20.0) * 0.5 + 1.0, s = sin(a), k = cos(a);
  vec3 matcap = texture(tMatcap, mat2(k, -s, s, k) * c + 0.5).rgb;
  couleur = blendOverlay(blendSoftLight(couleur, matcap, 0.8), matcap, 0.2);
  sortie = vec4(couleur * uEclat, 1.0);
}`;
