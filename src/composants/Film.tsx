import { useEffect, useRef } from 'react';
import { reduit } from '../moteur/etat';
import { image } from './Communs';

export function Film({ video, affiche, label, controle }: { video: string; affiche: string; label?: string; controle?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const film = ref.current!;
    if (reduit()) { film.controls = !!controle; return; }
    const oeil = new IntersectionObserver(l => { l.at(-1)!.isIntersecting ? film.play().catch(() => {}) : film.pause(); }, { threshold: 0.4 });
    oeil.observe(film);
    return () => oeil.disconnect();
  }, [controle]);
  return <video ref={ref} src={image(video)} poster={image(affiche)} width={960} height={540} muted loop playsInline preload="none" aria-label={label} />;
}
