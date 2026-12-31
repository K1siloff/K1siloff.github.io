export const NIVEAUX = [
  { part: 1, finesse: 1.5 },
  { part: 0.6, finesse: 1.25 },
  { part: 0.35, finesse: 1 },
  { part: 0.18, finesse: 0.85 },
  { part: 0.09, finesse: 0.7 },
] as const;

const CLE = 'kisiloff-niveau';
const TROP_LENT = 21;
const LENTEUR_MAX = 34;

function depart(tactile: boolean): number {
  const demande = new URLSearchParams(location.search).get('niveau');
  if (demande !== null) return Math.min(Math.max(+demande || 0, 0), NIVEAUX.length);
  try {
    const garde = sessionStorage.getItem(CLE);
    if (garde !== null) return +garde;
  } catch {}
  const memoire = (navigator as { deviceMemory?: number }).deviceMemory ?? 8;
  return tactile || memoire <= 4 || navigator.hardwareConcurrency <= 4 ? 2 : 1;
}

export class Qualite {
  niveau: number;
  private somme = 0;
  private nombre = 0;
  private rapides = 0;
  private readonly fixe = new URLSearchParams(location.search).has('niveau');

  constructor(tactile: boolean) { this.niveau = depart(tactile); }

  mesurer(ms: number): boolean {
    if (this.fixe || ms > 400) return false;
    this.somme += ms;
    if (++this.nombre < 40 && this.somme < 1200) return false;
    const moyenne = this.somme / this.nombre;
    this.somme = this.nombre = 0;
    const avant = this.niveau;
    if (moyenne > TROP_LENT) {
      this.rapides = -Infinity;
      this.niveau = Math.min(this.niveau + (moyenne > LENTEUR_MAX ? 2 : 1), moyenne > LENTEUR_MAX ? NIVEAUX.length : NIVEAUX.length - 1);
    } else if (moyenne < 9 && ++this.rapides > 8 && this.niveau > 0) {
      this.niveau--;
      this.rapides = 0;
    }
    if (this.niveau === avant) return false;
    try { sessionStorage.setItem(CLE, String(this.niveau)); } catch {}
    return true;
  }
}
