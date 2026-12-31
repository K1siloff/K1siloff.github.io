import type { ReactNode } from 'react';
import { DISCORD, MAIL } from '../donnees';
import { ICONES, type NomIcone } from '../icones';

export const image = (nom: string) => `${import.meta.env.BASE_URL}images/${nom}`;

export const Icone = ({ nom }: { nom: NomIcone }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONES[nom]} /></svg>;
export const Fleche = () => <svg className="trait" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10M7 17 17 7" /></svg>;

export const Externe = ({ href, className, children, label }: { href: string; className?: string; children: ReactNode; label?: string }) =>
  <a href={href} className={className} target="_blank" rel="noopener" aria-label={label}>{children}</a>;

export const Apparait = ({ rang = 0, className = '', children }: { rang?: number; className?: string; children: ReactNode }) =>
  <div className={`entre cache ${className}`} style={{ '--i': rang }}>{children}</div>;

export const Contacts = () => (
  <div className="contacts">
    <Externe className="bouton" href={DISCORD}><Icone nom="discord" />Me contacter sur Discord</Externe>
    <p>ou par mail : <a href={`mailto:${MAIL}`}>{MAIL}</a></p>
  </div>
);
