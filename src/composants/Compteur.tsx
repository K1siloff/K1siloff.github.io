import { useEffect, useRef } from 'react';
import { quandVisible, reduit } from '../moteur/etat';

const couper = (n: number) => { const k = Math.floor(n / 1000); return k ? [String(k), String(n % 1000).padStart(3, '0')] : ['', String(n)]; };

export function Compteur({ valeur }: { valeur: number }) {
  const milliers = useRef<HTMLSpanElement>(null), unites = useRef<HTMLSpanElement>(null), but = useRef(valeur), compte = useRef(false);
  const ecrire = (n: number) => { [milliers.current!.textContent, unites.current!.textContent] = couper(Math.round(n)) as [string, string]; };
  useEffect(() => { but.current = valeur; if (compte.current) ecrire(valeur); }, [valeur]);
  useEffect(() => {
    let image = 0;
    const oter = quandVisible(() => {
      if (reduit()) { compte.current = true; return; }
      const debut = performance.now() + 450;
      const pas = (n: number) => {
        const p = Math.min(Math.max((n - debut) / 1800, 0), 1);
        ecrire(but.current * (1 - (1 - p) ** 4));
        if (p < 1) image = requestAnimationFrame(pas); else compte.current = true;
      };
      image = requestAnimationFrame(pas);
    });
    return () => { oter(); cancelAnimationFrame(image); };
  }, []);
  const depart = useRef(couper(valeur)).current;
  return <span className="nombre"><span ref={milliers}>{depart[0]}</span><span ref={unites} className="fin">{depart[1]}</span></span>;
}
