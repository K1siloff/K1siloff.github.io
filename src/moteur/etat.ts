export const etat = {
  place: 0,
  derniere: 5,
  intro: { forme: 0, morph: 0, souffle: 0, regard: 0, pleinA: -1, lacheA: -1, finie: false, passe: false },
  charge: { fait: 0, total: 0 },
  actifA: 0,
};

export const reduit = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const lisse = (x: number): number => {
  const v = Math.min(Math.max(x, 0), 1);
  return v * v * (3 - 2 * v);
};

const attente = new Set<() => void>();
let visible = false;

export function quandVisible(f: () => void): () => void {
  if (visible) f();
  else attente.add(f);
  return () => attente.delete(f);
}

export function montrerPage(): void {
  if (visible) return;
  visible = true;
  document.documentElement.classList.remove('intro');
  attente.forEach(f => f());
  attente.clear();
}

export function finirIntro(): void {
  Object.assign(etat.intro, { forme: 1, morph: 1, souffle: 0, regard: 1, finie: true, lacheA: 0 });
  montrerPage();
}

export function avancerIntro(t: number, dt: number, sansMouvement: boolean): void {
  const i = etat.intro;
  if (i.finie) {
    const forme = etat.place <= etat.derniere - 0.4;
    const pas = sansMouvement ? 1 : dt / (forme ? 2 : 1.3);
    i.morph = forme ? Math.min(i.morph + pas, 1) : Math.max(i.morph - pas, 0);
    i.souffle = 0;
    return;
  }
  if (sansMouvement) {
    if (etat.charge.fait >= etat.charge.total) finirIntro();
    return;
  }
  if (i.lacheA < 0) {
    const cible = Math.min(etat.charge.fait / Math.max(etat.charge.total, 1), lisse((t - 0.2) / 2.2));
    i.forme += (cible - i.forme) * (1 - Math.pow(0.88, dt * 60));
    if (cible === 1 && i.forme > 0.99) i.forme = 1;
    if (i.forme === 1 && i.pleinA < 0) i.pleinA = t;
    if (i.passe || (i.pleinA >= 0 && t - i.pleinA > 1.1)) i.lacheA = t;
    return;
  }
  const d = t - i.lacheA;
  i.morph = Math.min(d / 2.4, 1);
  i.souffle = Math.sin(Math.min(d / 1.3, 1) * Math.PI);
  i.regard = lisse(d / 2.4);
  if (d > 0.7) montrerPage();
  if (i.morph === 1) i.finie = true;
}
