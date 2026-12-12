# Hanzi FR — apprendre le mandarin depuis le français

PWA mobile-first (React + TypeScript + Vite + Tailwind CSS v4), pensée pour une utilisation à une main.

**Vocabulaire : 11 470 mots, tout le HSK 2.0 (niveaux 1-6, ~5 000 mots) et le HSK 3.0 (niveaux 1-9, ~11 000 mots), traduits en français.**
Chaque mot est disponible en caractères **simplifiés et traditionnels** (réglage « Écriture » : simplifié, traditionnel ou les deux).

## Fonctionnalités

| Onglet | Contenu |
| --- | --- |
| **Réviser** | Flashcards avec répétition espacée **SM-2** (`src/lib/sm2.ts`), sauvegardées dans `localStorage`. Programme (HSK 3.0 ou 2.0), niveaux et nombre de nouvelles cartes par jour réglables (bouton en haut à droite). Cartes ratées remises en fin de session, sens 汉→FR ou FR→汉, audio zh-CN (Web Speech API), autres lectures des polyphones. |
| **Écrire** | Tracé au doigt avec `hanzi-writer` sur grille 米字格 : animation de l'ordre des traits, indice, mode sans guide, comptage des erreurs, enchaînement des caractères d'un mot. Mots proposés : les derniers révisés ; la 🔍 accepte caractères, pinyin ou français. |
| **Dictionnaire** | Un seul champ : convertit le pinyin numéroté (`wo3 ai4 ni3` → `wǒ ài nǐ`, `nv3` → `nǚ`), donne le pinyin de caractères saisis (`pinyin-pro`), et cherche dans les 11 470 mots en français, pinyin (avec/sans tons) ou caractères. Filtre par niveau. |

## Démarrer

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build de production + service worker
npm run preview  # tester la PWA buildée
```

Pour tester sur un téléphone du même réseau : `npm run dev -- --host`.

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
