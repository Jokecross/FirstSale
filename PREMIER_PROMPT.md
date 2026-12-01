# Premier message à donner à l'agent

À copier tel quel dans Claude Code, ouvert dans ce dossier.

---

Lis `CLAUDE.md`, puis `docs/PRODUIT.md`, `docs/PARCOURS.md` et `docs/CHARTE.md`. Ouvre aussi `reference/landing.html` et `reference/onboarding.html` : ce sont les maquettes à reproduire.

Ensuite :

1. Crée le projet Next.js (App Router, TypeScript, Tailwind CSS) dans ce dossier, sans toucher à `docs/`, `brand/`, `design/` et `reference/`. Utilise les dernières versions stables et vérifie la documentation officielle.
2. Installe Motion pour les animations.
3. Branche les polices Instrument Sans et Inter avec `next/font`, importe `design/tokens.css`, et place le composant de `brand/Logo.tsx` et le favicon.
4. Reproduis fidèlement la page d'accueil, d'abord à 390 px de large, puis sur grand écran.
5. Reproduis les cinq premières questions du parcours, avec une transition fluide entre les écrans. Les réponses sont gardées entre les écrans, et ce que le visiteur a écrit ou choisi sur la page d'accueil est repris dans la première question.
6. Lance le projet en local et vérifie le rendu sur téléphone et sur ordinateur.

Arrête-toi là et montre-moi le résultat. Ne branche ni Supabase ni paiement pour l'instant.
