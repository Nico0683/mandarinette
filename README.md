# Mandarinette 小桔 — le chinois, un quartier à la fois

PWA mobile-first (React + TypeScript + Vite + Tailwind CSS v4), pensée pour une utilisation à une main.

**Vocabulaire : 11 470 mots, tout le HSK 2.0 (niveaux 1-6, ~5 000 mots) et le HSK 3.0 (niveaux 1-9, ~11 000 mots), traduits en français.**
Chaque mot est disponible en caractères **simplifiés et traditionnels** (réglage « Écriture » : simplifié, traditionnel ou les deux).

## Fonctionnalités

| Onglet | Contenu |
| --- | --- |
| **Réviser** | Répétition espacée **SM-2** (`src/lib/sm2.ts`), en **cartes** ou en **QCM** (bonne réponse = « Bien », erreur = « À revoir »). Sens 汉→FR ou FR→汉, audio zh-CN, autres lectures des polyphones. Programme (HSK 3.0 ou 2.0), niveaux, nouvelles cartes par jour et écriture (simplifiée, traditionnelle, les deux) réglables. |
| **Scanner** | Dans le Dictionnaire : caméra en direct ou photo, texte chinois (pinyin et sens) ou français (mots chinois, `src/lib/frzh.ts`) → lecture sur l'appareil (PaddleOCR via ONNX Runtime Web, `src/lib/ocr.worker.ts`), découpage en mots (`src/lib/segment.ts`) avec le vocabulaire HSK et un dictionnaire étendu (`public/dict/`, `scripts/build-cfdict.mjs`). |
| **Pratiquer** | Séries de 10 exercices sur vos mots étudiés (les plus fragiles d'abord) : QCM sens, QCM caractères, QCM tons, pinyin au clavier, **oral** (enregistrement et analyse des tons sur l'appareil), **phrases** à remettre dans l'ordre, **écriture** de mémoire (`hanzi-writer`), ou mélange. Plus le tracé libre avec modèle et animation. |
| **Dictionnaire** | Un seul champ : convertit le pinyin numéroté (`wo3 ai4 ni3` → `wǒ ài nǐ`), donne le pinyin de caractères saisis, et cherche dans les 11 470 mots en français, pinyin ou caractères (simplifiés ou traditionnels). Filtre par niveau. |
| **Progrès** | Niveau estimé, série de jours, mots étudiés et maîtrisés, activité des 14 derniers jours, progression par niveau, taux de réussite par compétence. |

Identité visuelle : voir `docs/charte-graphique.html` et les logos dans `docs/brand/`
(`node scripts/make-brand.mjs` puis `node scripts/make-charte.mjs` pour les régénérer).

## Démarrer

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build de production + service worker
npm run preview  # tester la PWA buildée
```

Pour tester sur un téléphone du même réseau : `npm run dev -- --host`.

## Mise en ligne (GitHub Pages)

Chaque envoi sur la branche `main` construit et publie l'application avec le workflow
`.github/workflows/deploy.yml`, à l'adresse `https://<utilisateur>.github.io/<dépôt>/`
(le sous-dossier est passé à Vite par la variable `BASE_PATH`).
Sur le téléphone : ouvrir l'adresse puis « Ajouter à l'écran d'accueil ».

## Organisation

```
public/data/hsk.json         vocabulaire généré (ne pas modifier à la main)
src/data/vocab.ts            chargement et types du vocabulaire
src/lib/sm2.ts               algorithme SM-2
src/lib/queue.ts             file de révision (cartes dues + nouvelles)
src/lib/pinyin.ts            conversion pinyin numéroté → accents
src/lib/search.ts            recherche FR / pinyin / 汉字
src/lib/storage.ts           persistance localStorage (+ migration v1)
src/views/                   Réviser, Écrire, Dictionnaire
scripts/build-hsk.mjs        génère public/data/hsk.json à partir des sources
scripts/manual-fr.json       traductions ajoutées à la main (mots absents de CFDICT)
scripts/pinyin-overrides.json  corrections de la lecture principale de mots polyphones
scripts/copy-hanzi-data.mjs  copie les tracés des 3 034 caractères dans public/ (lancé avant dev/build)
scripts/make-icons.mjs       régénère les icônes PWA (nécessite Playwright)
```

Les tracés sont mis en cache par le service worker au fur et à mesure (ils ne sont pas préchargés : ~8,5 Mo).

L'audio utilise les voix installées sur l'appareil : sur Android/iOS, une voix chinoise est généralement présente ;
sur ordinateur, il peut falloir l'installer dans les réglages du système.

## Régénérer le vocabulaire

```bash
npm run data:fetch   # télécharge les sources (versions figées, ~55 Mo) dans scripts/sources/
npm run data:build   # reconstruit public/data/hsk.json
```

Pour corriger une traduction ou une lecture : `scripts/manual-fr.json` ou `scripts/pinyin-overrides.json`, puis `npm run data:build`.

## Sources et licences des données

- Listes HSK 2.0 / 3.0 : [drkameleon/complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary) (MIT).
- Lecture usuelle des mots HSK 2.0 : [clem109/hsk-vocabulary](https://github.com/clem109/hsk-vocabulary) (MIT).
- Traductions françaises : **CFDICT** © Chine Informations, [chine.in](https://chine.in/mandarin/dictionnaire/CFDICT/) (CC BY-SA 3.0),
  et, pour ~500 entrées absentes, les compléments générés de [CxDICT](https://github.com/licryle/CxDICT) (CC BY-SA 4.0).
  `public/data/hsk.json` est donc une œuvre dérivée sous **CC BY-SA 4.0**.
- Tracés des caractères : [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data) / Make Me a Hanzi (Arphic Public License, copie dans `public/hanzi-data/ARPHICPL.TXT`).
