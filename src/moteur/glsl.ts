export const BRUIT = `
                  float dP3dY(vec3 v) {
        float noise = 0.0;
        noise += 3. * cos(v.z * 1.8 + v.y * 3. - 194.58) + 4.5 * cos(v.z * 4.8 + v.y * 4.5 - 83.13) + 1.2 * cos(v.z * -7.0 + v.y * 1.2 -845.2) + 2.13 * cos(v.z * -5.0 + v.y * 2.13 - 762.185);
        noise += 5.4 * cos(v.x * -0.48 + v.y * 5.4 - 707.916) + 5.4 * cos(v.x * 2.56 + v.y * 5.4 + -482.348) + 2.4 * cos(v.x * 4.16 + v.y * 2.4 + 9.872) + 1.35 * cos(v.x * -4.16 + v.y * 1.35 - 476.747);
        return noise;
      }
      float dP2dZ(vec3 v) {
        return -0.48 * cos(v.z * -0.48 + v.x * 5.4 -125.796) + 2.56 * cos(v.z * 2.56 + v.x * 5.4 + 17.692) + 4.16 * cos(v.z * 4.16 + v.x * 2.4 + 150.512) -4.16 * cos(v.z * -4.16 + v.x * 1.35 - 222.137);
      }
      float dP1dZ(vec3 v) {
        float noise = 0.0;
        noise += 3. * cos(v.x * 1.8 + v.z * 3.) + 4.5 * cos(v.x * 4.8 + v.z * 4.5) + 1.2 * cos(v.x * -7.0 + v.z * 1.2) + 2.13 * cos(v.x * -5.0 + v.z * 2.13);
        noise += 5.4 * cos(v.y * -0.48 + v.z * 5.4) + 5.4 * cos(v.y * 2.56 + v.z * 5.4) + 2.4 * cos(v.y * 4.16 + v.z * 2.4) + 1.35 * cos(v.y * -4.16 + v.z * 1.35);
        return noise;
      }
      float dP3dX(vec3 v) {
        return -0.48 * cos(v.x * -0.48 + v.y * 5.4 - 707.916) + 2.56 * cos(v.x * 2.56 + v.y * 5.4 + -482.348) + 4.16 * cos(v.x * 4.16 + v.y * 2.4 + 9.872) -4.16 * cos(v.x * -4.16 + v.y * 1.35 - 476.747);
      }
      float dP2dX(vec3 v) {
        float noise = 0.0;
        noise += 3. * cos(v.y * 1.8 + v.x * 3. - 2.82) + 4.5 * cos(v.y * 4.8 + v.x * 4.5 + 74.37) + 1.2 * cos(v.y * -7.0 + v.x * 1.2 - 256.72) + 2.13 * cos(v.y * -5.0 + v.x * 2.13 - 207.683);
        noise += 5.4 * cos(v.z * -0.48 + v.x * 5.4 -125.796) + 5.4 * cos(v.z * 2.56 + v.x * 5.4 + 17.692) + 2.4 * cos(v.z * 4.16 + v.x * 2.4 + 150.512) + 1.35 * cos(v.z * -4.16 + v.x * 1.35 - 222.137);
        return noise;
      }
      float dP1dY(vec3 v) {
        return -0.48 * cos(v.y * -0.48 + v.z * 5.4) + 2.56 * cos(v.y * 2.56 + v.z * 5.4) +  4.16 * cos(v.y * 4.16 + v.z * 2.4) -4.16 * cos(v.y * -4.16 + v.z * 1.35);
      }
      vec3 curlNoise(vec3 p) {
        float x = dP3dY(p) - dP2dZ(p);
        float y = dP1dZ(p) - dP3dX(p);
        float z = dP2dX(p) - dP1dY(p);
        return normalize(vec3(x, y, z));
      }
    `;

export const MELANGE = `
      float blendOverlay(float base, float blend) { return base<0.5?(2.0*base*blend):(1.0-2.0*(1.0-base)*(1.0-blend)); }
      vec3 blendOverlay(vec3 base, vec3 blend) { return vec3(blendOverlay(base.r, blend.r), blendOverlay(base.g, blend.g), blendOverlay(base.b, blend.b)); }
      vec3 blendOverlay(vec3 base, vec3 blend, float opacity) { return (blendOverlay(base, blend) * opacity + base * (1.0 - opacity)); }
      float blendSoftLight(float base, float blend) { return (blend<0.5)?(2.0*base*blend+base*base*(1.0-2.0*blend)):(sqrt(base)*(2.0*blend-1.0)+2.0*base*(1.0-blend)); }
      vec3 blendSoftLight(vec3 base, vec3 blend) { return vec3(blendSoftLight(base.r, blend.r), blendSoftLight(base.g, blend.g), blendSoftLight(base.b, blend.b)); }
      vec3 blendSoftLight(vec3 base, vec3 blend, float opacity) { return (blendSoftLight(base, blend) * opacity + base * (1.0 - opacity)); }
    `;
