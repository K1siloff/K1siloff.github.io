import type { NomIcone } from './icones';

export const DISCORD = 'https://discord.gg/rBDD2upXmq';
export const GITHUB = 'https://github.com/K1siloff';
export const MAIL = 'kisiloff@gmail.com';

export interface Projet {
  nom: string;
  texte: string;
  etat: 'En ligne' | 'En développement' | 'Code ouvert' | 'Bientôt';
  image: string;
  video?: string;
  lien?: string;
}

export const PROJETS: Projet[] = [
  { nom: 'FPS s&box', texte: 'Jeu de tir multijoueur en C#', etat: 'En développement', image: 'sbox.webp', video: 'sbox.mp4', lien: '#sbox' },
  { nom: 'Rush', texte: 'Un logiciel et un site pour les streamers', etat: 'Bientôt', image: 'rush.webp' },
  { nom: 'OnFit', texte: 'Une application de sport et de nutrition', etat: 'Bientôt', image: 'onfit.webp' },
  { nom: 'Optimizer', texte: 'Une application pour Windows', etat: 'Bientôt', image: 'optimizer-bientot.webp' },
  { nom: 'Silent', texte: 'Serveur roleplay FiveM sur mon propre moteur Lua', etat: 'Bientôt', image: 'silent.webp' },
  { nom: 'SvelteFX', texte: 'Fork de Svelte 5 pour les interfaces FiveM', etat: 'Code ouvert', image: 'sveltefx.webp', lien: 'https://github.com/K1siloff/SvelteFX' },
  { nom: 'Edith', texte: 'Bot Discord tout-en-un, gratuit et en français', etat: 'En ligne', image: 'edith.webp', lien: '#edith' },
];

export const PRINCIPAUX: { icone: NomIcone; nom: string; texte: string }[] = [
  { icone: 'rust', nom: 'Rust', texte: "Le moteur d'Edith." },
  { icone: 'typescript', nom: 'TypeScript', texte: "Le panneau web d'Edith et ce site." },
  { icone: 'lua', nom: 'Lua', texte: 'Mes scripts FiveM et le pont de SvelteFX.' },
  { icone: 'svelte', nom: 'Svelte', texte: 'SvelteFX et mes interfaces de jeu.' },
  { icone: 'csharp', nom: 'C#', texte: 'Tout le code de mon FPS s&box.' },
  { icone: 'python', nom: 'Python', texte: "Mes scripts de conversion et d'outillage." },
];

export const AUSSI: [NomIcone, string][] = [['javascript', 'JavaScript'], ['kotlin', 'Kotlin'], ['openjdk', 'Java'], ['c', 'C'], ['cplusplus', 'C++'], ['html5', 'HTML'], ['css3', 'CSS']];
export const OUTILS: [NomIcone, string][] = [['react', 'React'], ['nodedotjs', 'Node.js'], ['tailwindcss', 'Tailwind'], ['postgresql', 'PostgreSQL'], ['docker', 'Docker'], ['linux', 'Linux']];

export const SECTIONS = [
  { id: 'accueil', nom: 'Accueil', cote: 'a' },
  { id: 'edith', nom: 'Edith', cote: 'g' },
  { id: 'sbox', nom: 'FPS s&box', cote: 'd' },
  { id: 'projets', nom: 'Projets', cote: 'p' },
  { id: 'langages', nom: 'Langages', cote: 'd' },
  { id: 'contact', nom: 'Contact', cote: 'b' },
] as const;

export const CHIFFRES = { membres: 8721, evenements: 28441 };
