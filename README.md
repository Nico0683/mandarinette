# Hanzi FR — apprendre le mandarin depuis le français

PWA mobile-first (React + TypeScript + Vite + Tailwind CSS v4), pensée pour une utilisation à une main.

## Fonctionnalités

| Onglet | Contenu |
| --- | --- |
| **Réviser** | Flashcards avec répétition espacée **SM-2** (`src/lib/sm2.ts`), sauvegardées dans `localStorage`. 10 nouvelles cartes par jour, cartes ratées remises en fin de session, sens 汉→FR ou FR→汉, audio zh-CN (Web Speech API). |
| **Écrire** | Tracé au doigt avec `hanzi-writer` sur grille 米字格 : animation de l'ordre des traits, indice, mode sans guide, comptage des erreurs, enchaînement des caractères d'un mot. N'importe quel autre caractère peut être tracé (via la 🔍). |
| **Dictionnaire** | Un seul champ : convertit le pinyin numéroté (`wo3 ai4 ni3` → `wǒ ài nǐ`, `nv3` → `nǚ`), donne le pinyin de caractères saisis (`pinyin-pro`), et filtre le lexique HSK 1 en français, pinyin (avec/sans tons) ou caractères. |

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
src/data/hsk1.ts         30 mots HSK 1 (ajoutez-en ici)
src/lib/sm2.ts           algorithme SM-2
src/lib/pinyin.ts        conversion pinyin numéroté → accents
src/lib/search.ts        recherche FR / pinyin / 汉字
src/lib/storage.ts       persistance localStorage
src/views/               Réviser, Écrire, Dictionnaire
scripts/copy-hanzi-data.mjs  copie les tracés des caractères du lexique dans public/ (hors-ligne)
scripts/make-icons.mjs       régénère les icônes PWA (nécessite Playwright)
```

Les données de traits des caractères du lexique sont embarquées (lancé automatiquement avant `dev`/`build`) ;
les autres caractères sont chargés depuis jsDelivr puis mis en cache par le service worker.

L'audio utilise les voix installées sur l'appareil : sur Android/iOS, une voix chinoise est généralement présente ;
sur ordinateur, il peut falloir l'installer dans les réglages du système.
