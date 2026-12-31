import { useEffect, useState } from 'react';
import { CHIFFRES, SECTIONS } from './donnees';
import { etat, reduit } from './moteur/etat';

export type Chiffres = typeof CHIFFRES;

export function useChiffres(): Chiffres {
  const [c, setC] = useState(CHIFFRES);
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}stats.json`, { cache: 'no-cache' }).then(r => r.json()).then((v: Partial<Chiffres>) => {
      if (v.membres! > 0 && v.evenements! > 0) setC({ membres: v.membres!, evenements: v.evenements! });
    }).catch(() => {});
  }, []);
  return c;
}

export function useDefilement(): number {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const racine = document.documentElement, sections = SECTIONS.map(s => document.getElementById(s.id)!), fixe = reduit();
    const titres = [...document.querySelectorAll<HTMLElement>('[data-glisse]')].map(t => ({ t, k: sections.indexOf(t.closest('section')!), sens: Number(t.dataset.glisse) }));
    let hauts: number[] = [], bas = 0, image = 0;
    etat.derniere = sections.length - 1;
    const lire = () => {
      image = 0;
      const y = scrollY;
      let i = 0;
      while (i < hauts.length - 2 && y >= hauts[i + 1]!) i++;
      const a = hauts[i]!, b = Math.min(hauts[i + 1]!, bas);
      etat.place = Math.min(i + Math.max(y - a, 0) / Math.max(b - a, 1), hauts.length - 1);
      const n = Math.round(etat.place);
      racine.dataset.cote = SECTIONS[n]!.cote;
      setActive(n);
      if (!fixe) for (const { t, k, sens } of titres) {
        const d = etat.place - k;
        if (Math.abs(d) < 1.2) t.style.transform = `translate3d(${d * -32 * sens}vw,0,0)`;
      }
    };
    const demander = () => { image ||= requestAnimationFrame(lire); };
    const mesurer = () => { hauts = sections.map(s => s.offsetTop); bas = racine.scrollHeight - innerHeight; demander(); };
    const taille = new ResizeObserver(mesurer);
    taille.observe(document.body);
    addEventListener('scroll', demander, { passive: true });
    addEventListener('resize', mesurer);
    mesurer();

    const vus = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('cache'); vus.unobserve(e.target); } }), { threshold: 0.15 });
    document.querySelectorAll('.cache').forEach(e => vus.observe(e));
    return () => { cancelAnimationFrame(image); taille.disconnect(); vus.disconnect(); removeEventListener('scroll', demander); removeEventListener('resize', mesurer); };
  }, []);
  return active;
}
