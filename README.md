# kisiloff

Mon portfolio, en ligne sur https://k1siloff.github.io

React, TypeScript et Vite. Les particules tournent en WebGL2, sans bibliothèque 3D.

```sh
pnpm install
pnpm dev      # développement
pnpm build    # vérifie les types et écrit le site dans dist/
```

- `src/donnees.ts` : les projets, les langages et les textes des listes.
- `src/moteur/` : les particules. La qualité baisse toute seule si l'ordinateur ne suit pas ; `?niveau=0` à `?niveau=5` force un niveau pour tester (5 = image fixe).
- `public/stats.json` : les chiffres publics d'Edith, relus chaque jour par [`site.yml`](.github/workflows/site.yml), qui publie aussi le site à chaque envoi.
