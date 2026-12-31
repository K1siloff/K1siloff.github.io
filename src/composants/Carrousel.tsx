import { useEffect, useRef, useState } from 'react';
import { PROJETS, type Projet } from '../donnees';
import { reduit } from '../moteur/etat';
import { Fleche, image } from './Communs';
import { Film } from './Film';

const VITESSE = 0.16;
const COPIES = Math.ceil(12 / PROJETS.length);
const CARTES = Array.from({ length: COPIES }, (_, c) => PROJETS.map(p => ({ p, copie: c > 0 }))).flat();
const N = CARTES.length;
const autour = (d: number) => ((((d + N / 2) % N) + N) % N) - N / 2;

function Carte({ p, copie }: { p: Projet; copie: boolean }) {
  const contenu = (
    <>
      <span className="image">{p.video && !copie ? <Film video={p.video} affiche={p.image} /> : <img src={image(p.image)} alt="" width={960} height={540} decoding="async" draggable={false} />}</span>
      <span className="bas"><b>{p.nom}</b><span className="etat">{p.etat}{p.lien && <Fleche />}</span><span className="quoi">{p.texte}</span></span>
    </>
  );
  if (!p.lien) return <div className="carte">{contenu}</div>;
  const externe = !p.lien.startsWith('#');
  return <a className="carte" href={p.lien} tabIndex={copie ? -1 : undefined} {...(externe && { target: '_blank', rel: 'noopener' })}>{contenu}</a>;
}

export function Carrousel() {
  const galerie = useRef<HTMLUListElement>(null);
  const actions = useRef({ decaler: (_: number) => {}, arreter: (_: boolean) => {} });
  const [arret, setArret] = useState(false);

  useEffect(() => {
    const ul = galerie.current!, cartes = [...ul.querySelectorAll<HTMLElement>('.carte')], fixe = reduit();
    const fin = new AbortController(), o = { signal: fin.signal };
    let pos = 0, but: number | null = null, repos = 0, elan = 0, avant = 0, pas = 1, image = 0;
    let survol = false, arrete = fixe, glisse = false;
    let prise: { x: number; pos: number; t: number } | null = null;
    setArret(fixe);

    const mesurer = () => { pas = cartes[0]!.offsetWidth + (innerWidth > 860 ? 26 : 16); };
    const poser = () => {
      const bord = innerWidth / 2 / pas + 0.8;
      cartes.forEach((c, k) => {
        const d = autour(k - pos), vue = Math.abs(d) < bord, a = fixe ? 0 : Math.max(-2.4, Math.min(2.4, d));
        c.style.visibility = vue ? '' : 'hidden';
        if (vue) c.style.transform = `translate3d(${d * pas}px,0,0) perspective(1300px) translateZ(${a * a * 22 - 20}px) rotateY(${a * -15}deg)`;
      });
    };
    const tourner = (n: number) => {
      image = requestAnimationFrame(tourner);
      const dt = Math.min((n - avant) / 1000, 0.05); avant = n;
      if (prise) { if (!glisse) return; }
      else if (but !== null) {
        pos += (but - pos) * (fixe ? 1 : 1 - Math.exp(-dt * 7));
        if (Math.abs(but - pos) < 0.002) { pos = but; but = null; repos = n + 2500; elan = 0; }
      } else if (!arrete && !survol && n > repos) { elan = Math.min(elan + dt * 0.2, VITESSE); pos += elan * dt; }
      else { elan = 0; return; }
      poser();
    };
    const aller = (p: number) => { but = p; };
    const decaler = (s: number) => aller(Math.round(but ?? pos) + s);
    actions.current = { decaler, arreter: v => { arrete = v; repos = 0; setArret(v); } };

    const oeil = new IntersectionObserver(l => {
      cancelAnimationFrame(image);
      if (l.at(-1)!.isIntersecting) { avant = performance.now(); image = requestAnimationFrame(tourner); }
    });
    oeil.observe(ul);
    ul.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') survol = !!(e.target as Element).closest('.carte'); }, o);
    ul.addEventListener('pointerleave', () => { survol = false; }, o);
    ul.addEventListener('dragstart', e => e.preventDefault(), o);
    ul.addEventListener('pointerdown', e => { if (e.button === 0) { prise = { x: e.clientX, pos, t: performance.now() }; but = null; glisse = false; } }, o);
    addEventListener('pointermove', e => {
      if (!prise) return;
      const dx = e.clientX - prise.x;
      if (!glisse && Math.abs(dx) > 6) { glisse = true; ul.classList.add('tenue'); }
      if (glisse) pos = prise.pos - dx / pas;
    }, { passive: true, ...o });
    const lacher = (e: PointerEvent) => {
      if (!prise) return;
      if (glisse) {
        const dx = (e.clientX - prise.x) / pas, vif = performance.now() - prise.t < 350 && Math.abs(dx) > 0.08 && Math.abs(dx) < 0.5;
        aller(e.type === 'pointerup' && vif ? Math.round(prise.pos) - Math.sign(dx) : Math.round(pos));
      }
      prise = null; ul.classList.remove('tenue');
    };
    addEventListener('pointerup', lacher, o); addEventListener('pointercancel', lacher, o);
    ul.addEventListener('click', e => { if (glisse) { e.preventDefault(); glisse = false; } }, { capture: true, ...o });
    ul.addEventListener('focusin', e => {
      const k = cartes.indexOf(e.target as HTMLElement);
      if (k >= 0 && cartes[k]!.matches(':focus-visible')) { survol = true; aller(pos + autour(k - pos)); }
    }, o);
    ul.addEventListener('focusout', () => { survol = false; }, o);
    ul.addEventListener('keydown', e => { const s = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (s) { e.preventDefault(); decaler(s); } }, o);
    addEventListener('resize', () => { mesurer(); poser(); }, o);
    mesurer(); poser();
    return () => { cancelAnimationFrame(image); oeil.disconnect(); fin.abort(); };
  }, []);

  return (
    <>
      <div className="tete">
        <h2 className="titre" data-glisse="1">Projets</h2>
        <div className="fleches entre cache">
          <button type="button" className="pause" aria-label={arret ? 'Relancer le défilement' : 'Arrêter le défilement'} onClick={() => actions.current.arreter(!arret)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={arret ? 'm8 5 11 7-11 7z' : 'M9 5v14M15 5v14'} /></svg>
          </button>
          <button type="button" aria-label="Projet précédent" onClick={() => actions.current.decaler(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg></button>
          <button type="button" aria-label="Projet suivant" onClick={() => actions.current.decaler(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></button>
        </div>
      </div>
      <ul className="galerie entre cache" ref={galerie} tabIndex={0} aria-label="Tous mes projets">
        {CARTES.map(({ p, copie }, k) => <li key={k} aria-hidden={copie || undefined}><Carte p={p} copie={copie} /></li>)}
      </ul>
    </>
  );
}
