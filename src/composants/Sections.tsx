import { AUSSI, GITHUB, OUTILS, PRINCIPAUX } from '../donnees';
import type { Chiffres } from '../crochets';
import type { NomIcone } from '../icones';
import { Apparait, Contacts, Externe, Fleche, Icone, image } from './Communs';
import { Compteur } from './Compteur';
import { Film } from './Film';

const nb = (n: number) => n.toLocaleString('fr-FR');
const EDITH = 'https://edithbot.fr/';

export const Accueil = ({ chiffres }: { chiffres: Chiffres }) => (
  <section id="accueil">
    <h1 className="entre" style={{ '--i': 2 }}>Je crée des bots, des applications et des jeux, de l'idée à la mise en ligne.</h1>
    <div className="preuve entre" style={{ '--i': 4 }}>
      <Compteur valeur={chiffres.membres} />
      <p>personnes déjà impactées par mes projets.</p>
      <Contacts />
    </div>
  </section>
);

export const Edith = ({ chiffres }: { chiffres: Chiffres }) => (
  <section id="edith">
    <div className="contenu">
      <h2 className="titre" data-glisse="1">Edith</h2>
      <Apparait><Externe className="visuel" href={EDITH}><img src={image('edith.webp')} width={1200} height={630} alt="Edith, le bot Discord qui veille sur ton serveur" /></Externe></Apparait>
      <Apparait rang={1}><p className="texte">Bot Discord tout-en-un, gratuit et en français : modération, anti-raid, tickets, niveaux et alertes de live.</p></Apparait>
      <Apparait rang={2}>
        <dl className="chiffres">
          <div><dt>membres</dt><dd>{nb(chiffres.membres)}</dd></div>
          <div><dt>événements traités</dt><dd>{nb(chiffres.evenements)}</dd></div>
        </dl>
      </Apparait>
      <Apparait rang={3}><p className="client"><img src={image('ap_r0se.webp')} width={36} height={36} alt="" /><span>Utilisé par <b>AP_R0se</b>, 7 888 membres</span></p></Apparait>
      <Apparait rang={4} className="action"><Externe className="bouton" href={EDITH}>Voir Edith <Fleche /></Externe></Apparait>
    </div>
  </section>
);

export const Fps = () => (
  <section id="sbox" className="droite">
    <div className="contenu">
      <h2 className="titre" data-glisse="-1">FPS s&box</h2>
      <Apparait><div className="visuel"><Film video="sbox.mp4" affiche="sbox.webp" label="Extrait d'une partie sur la carte Firing Range" controle /></div></Apparait>
      <Apparait rang={1}><p className="texte">Un FPS multijoueur sur le moteur s&box, codé en C# : classes, séries d'éliminations, kill cam, carrière et classement. Projet de fan avec les armes et les cartes de Call of Duty, en développement et pas encore public.</p></Apparait>
      <Apparait rang={2}>
        <dl className="chiffres">
          <div><dt>modes de jeu</dt><dd>18</dd></div>
          <div><dt>cartes</dt><dd>19</dd></div>
          <div><dt>armes à feu</dt><dd>125</dd></div>
        </dl>
      </Apparait>
    </div>
  </section>
);

const Liste = ({ titre, rang, elements }: { titre: string; rang: number; elements: [NomIcone, string][] }) => (
  <Apparait rang={rang}>
    <h3 className="rang">{titre}</h3>
    <ul className="autres">{elements.map(([icone, nom]) => <li key={nom}><Icone nom={icone} />{nom}</li>)}</ul>
  </Apparait>
);

export const Langages = () => (
  <section id="langages" className="droite">
    <div className="contenu">
      <h2 className="titre" data-glisse="-1">Langages</h2>
      <Apparait>
        <h3 className="rang">Les plus utilisés</h3>
        <ul className="langages">{PRINCIPAUX.map(l => <li key={l.nom}><Icone nom={l.icone} /><div><h3>{l.nom}</h3><p>{l.texte}</p></div></li>)}</ul>
      </Apparait>
      <Liste titre="Aussi" rang={1} elements={AUSSI} />
      <Liste titre="Outils" rang={2} elements={OUTILS} />
      <Apparait rang={3} className="action"><Externe className="bouton" href={GITHUB}><Icone nom="github" />Voir mon GitHub</Externe></Apparait>
    </div>
  </section>
);

export const Contact = () => (
  <section id="contact">
    <div className="contenu">
      <Apparait><h2>Une idée de bot, d'appli ou de jeu ?</h2></Apparait>
      <Apparait rang={1}><Contacts /></Apparait>
    </div>
  </section>
);
