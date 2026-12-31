import { useEffect, useRef } from 'react';
import { etat, montrerPage } from '../moteur/etat';

export function Intro() {
  const canvas = useRef<HTMLCanvasElement>(null), pourcent = useRef<HTMLOutputElement>(null);
  const passer = () => { if (etat.intro.lacheA < 0) etat.intro.passe = true; };

  useEffect(() => {
    document.querySelectorAll('img').forEach(img => {
      etat.charge.total++;
      const fait = () => { etat.charge.fait++; };
      if (img.complete) fait();
      else { img.addEventListener('load', fait, { once: true }); img.addEventListener('error', fait, { once: true }); }
    });
    let arreter = () => {}, parti = false;
    import('../moteur/moteur').then(m => { if (!parti) arreter = m.demarrer(canvas.current!); }, e => { console.error(e); montrerPage(); });
    const suivi = setInterval(() => {
      pourcent.current!.textContent = `${Math.round(etat.intro.forme * 100)} %`;
      if (etat.intro.lacheA >= 0) clearInterval(suivi);
    }, 50);
    const touche = (e: KeyboardEvent) => { if (e.key === 'Escape') passer(); };
    addEventListener('keydown', touche);
    return () => { parti = true; arreter(); clearInterval(suivi); removeEventListener('keydown', touche); };
  }, []);

  return (
    <>
      <canvas id="bg" ref={canvas} aria-hidden="true" />
      <div className="voile" aria-hidden="true">{['a', 'g', 'd', 'b', 'p'].map(v => <i key={v} className={v} />)}</div>
      <div className="chargement">
        <output ref={pourcent} aria-label="Chargement">0 %</output>
        <button type="button" onClick={passer}>Passer l'intro</button>
      </div>
    </>
  );
}
