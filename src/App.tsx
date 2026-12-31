import { Carrousel } from './composants/Carrousel';
import { Externe, Icone, image } from './composants/Communs';
import { Intro } from './composants/Intro';
import { Accueil, Contact, Edith, Fps, Langages } from './composants/Sections';
import { useChiffres, useDefilement } from './crochets';
import { DISCORD, GITHUB, SECTIONS } from './donnees';

export function App() {
  const chiffres = useChiffres(), active = useDefilement();
  return (
    <>
      <Intro />
      <header className="entre">
        <a className="marque" href="#accueil"><img src={image('avatar.webp')} width={46} height={46} alt="" /><span><b>Kisiloff</b><span>Développeur, France</span></span></a>
        <nav className="liens" aria-label="Réseaux">
          <Externe href={GITHUB} label="GitHub"><Icone nom="github" /><span>GitHub</span></Externe>
          <Externe href={DISCORD} label="Discord"><Icone nom="discord" /><span>Discord</span></Externe>
        </nav>
      </header>
      <main>
        <Accueil chiffres={chiffres} />
        <Edith chiffres={chiffres} />
        <Fps />
        <section id="projets"><Carrousel /></section>
        <Langages />
        <Contact />
      </main>
      <nav className="barre entre" style={{ '--i': 7 }} aria-label="Sections">
        {SECTIONS.map((s, k) => <a key={s.id} href={`#${s.id}`} aria-label={s.nom} aria-current={k === active || undefined}>{k + 1}<span className="nom"><span>{s.nom}</span></span></a>)}
      </nav>
    </>
  );
}
