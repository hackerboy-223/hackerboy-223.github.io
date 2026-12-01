# Drissa Diarra (H@CKERBOY) — Portfolio Professionnel 2.0 & Laboratoire Technique

[![Site en production](https://img.shields.io/badge/site-en%20production-3b9cff?style=flat-square)](https://hackerboy-223.vercel.app/)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-compatible-111827?style=flat-square&logo=github)](https://hackerboy-223.github.io/)
[![Langue](https://img.shields.io/badge/contenu-français-16a34a?style=flat-square)](https://hackerboy-223.vercel.app/)

**Drissa Diarra**, connu sous le pseudonyme **H@CKERBOY**, est un développeur web full-stack, créateur d’outils logiciels et étudiant en génie électronique au **Lycée Technique de Bamako** (Mali).

Ce dépôt contient l’architecture complète du **Portfolio Professionnel 2.0**, organisée autour de deux espaces complémentaires :
- **ESPACE A — Portfolio Professionnel** (`index.html`, `projects.html`, `projects/*.html`, `exploits.html`, `about.html`, `cv.html`, `cv-drissa-diarra.pdf`) : vitrine destinée aux recruteurs, ingénieurs, partenaires techniques et jurys.
- **ESPACE B — Laboratoire Technique** (`lab.html`, `posts/post1..8.html`, `posts/hackerboy.html`) : espace d’apprentissage francophone réunissant 8 modules progressifs, 4 mini-laboratoires interactifs, des quiz et 9 articles techniques.

Le site est déployé en production sur [hackerboy-223.vercel.app](https://hackerboy-223.vercel.app/) et reste intégralement compatible avec [GitHub Pages](https://hackerboy-223.github.io/).

---

## 01. Projets & études de cas (structure 15 sections)

Chaque projet dispose d’une étude de cas complète en **15 sections** (`01. Présentation` à `15. Liens vers les ressources publiques`) qui distingue explicitement ce qui est **développé**, ce qui est **expérimental** et ce qui est **envisagé**, sans aucune métrique inventée :

| Priorité | Projet | Catégorie & Stack | Statut vérifiable | Liens publics |
|---|---|---|---|---|
| **01 · Phare** | [**ZeroCode**](https://hackerboy-223.vercel.app/projects/zerocode.html) | Agent de programmation Python CLI / TUI (`Python 3.10+`, `Textual`, `Rich`, `httpx`, `AST`, `pytest`) | Version 1.0.0 · 18 outils · 17 fichiers de tests `pytest` · Licence MIT | [Dépôt GitHub](https://github.com/hackerboy-223/zerocode) · [Étude de cas](https://hackerboy-223.vercel.app/projects/zerocode.html) |
| **02 · Phare** | [**Diamond Block**](https://hackerboy-223.vercel.app/projects/diamond-block.html) | Plateforme e-commerce mobile-first (`Next.js`, `TypeScript`, `Supabase`, `PostgreSQL`, `Vercel`) | En production sur Vercel · Commande directe WhatsApp · Fondation multi-vendeurs | [Application live](https://drissa-fashion.vercel.app/) · [Étude de cas](https://hackerboy-223.vercel.app/projects/diamond-block.html) |
| **03 · Prioritaire** | [**H@CKERBOY GPT**](https://hackerboy-223.vercel.app/projects/hackerboy-gpt.html) | Interface conversationnelle Web & PWA (`JavaScript ES6+`, `HTML5`, `CSS3`, `API IA`, `Netlify`) | Prototype public déployé sur Netlify | [Démo publique](https://hackerboy-gpt.netlify.app) · [Étude de cas](https://hackerboy-223.vercel.app/projects/hackerboy-gpt.html) |
| **04 · Laboratoire** | [**HOPE!**](https://hackerboy-223.vercel.app/projects/hope.html) | Assistant orienté programmation (`JavaScript`, `Serverless Functions`, `REST API`) | Prototype documenté (relais API côté serveur & état du service) | [Étude de cas](https://hackerboy-223.vercel.app/projects/hope.html) |
| **05 · Laboratoire** | [**Fable 5**](https://hackerboy-223.vercel.app/projects/fable-5.html) | Interface d’observation pour agents (`HTML5`, `CSS3`, `JavaScript`, `Serverless`) | Prototype documenté (messages progressifs & états d’exécution) | [Étude de cas](https://hackerboy-223.vercel.app/projects/fable-5.html) |

---

## 02. Architecture technique du dépôt

Le site conserve une architecture **100 % statique, rapide et sans dépendance d’exécution** (aucun framework client lourd, polices système locales, icônes SVG vectorielles auto-hébergées) :

| Fichier / Dossier | Rôle dans le Portfolio 2.0 |
|---|---|
| `index.html` | **Espace A** — Hero professionnel, présentation personnelle, projets hiérarchisés, matrice de compétences honnête (5 catégories), distinctions MaliBots 2025, parcours/CV, passerelle vers le Laboratoire et contact. |
| `projects.html` & `projects/*.html` | Catalogue filtrable des réalisations et les **5 études de cas en 15 sections**. |
| `exploits.html` | Documentation vérifiable de la **Médaille d’or au MaliBots Challenge 2025** (catégorie Développement Web) avec certificats officiels et photos. |
| `about.html` | Histoire personnelle, formation en génie électronique au Lycée Technique de Bamako, méthode de travail et emplacement portrait (`media/portrait/`). |
| `cv.html`, `data/cv.json` & `cv-drissa-diarra.pdf` | Page CV dédiée en 10 sections avec mise en page d’impression A4, source de données structurée JSON et fichier **PDF A4 téléchargeable** généré via `scripts/generate-cv-pdf.mjs`. |
| `lab.html` & `posts/*.html` | **Espace B (Laboratoire Technique)** — Sous-navigation dédiée, parcours débutant en 8 modules, 4 mini-laboratoires interactifs, quiz et 9 articles techniques. |
| `media/` & `media/README.md` | Arborescence prête à accueillir les captures d’écran (`.webp`), démonstrations vidéo (`.mp4` + poster `.webp`) et le portrait professionnel (`media/portrait/drissa-diarra.webp`). |
| `styles/styles.css` & `styles/diamond-editorial.css` | Système de design sombre/clair, typographie fluide, composants `[data-media-slot]`, navigation principale à 8 entrées et feuille d’impression A4 (`@media print`). |
| `js/site.js` & `js/experience.js` | Thème sombre/clair, recherche/filtres, palette de commandes (`Ctrl/⌘ + K`), icônes SVG, moteur intelligent `[data-media-slot]` (zéro erreur 404 quand un média est absent, lightbox/lecteur vidéo automatique dès qu’il est présent) et progression locale des cours. |
| `scripts/validate-site.mjs` | Suite de validation hors-ligne (plus de 1 650 assertions sur les 21 pages HTML, liens, images, JSON-LD, CSS, JS, études de cas, médias et PDF). |
| `scripts/generate-cv-pdf.mjs` | Générateur sans dépendance du fichier `cv-drissa-diarra.pdf` au format A4 à partir de `data/cv.json`. |

---

## 03. Système d’emplacements médias (`media/`)

Les études de cas et la page `À propos` intègrent des composants intelligents `[data-media-slot]` :
1. **Tant qu’un fichier média n’a pas encore été déposé dans `media/`**, l’emplacement affiche une carte d’attente propre (`[ APERÇU DU PROJET ]`, `[ LECTEUR VIDÉO ]` ou `[ EMPLACEMENT PHOTO ]`) avec le chemin exact attendu et un bouton **« Copier le chemin cible »**, sans déclencher aucune requête 404.
2. **Dès qu’un fichier réel est ajouté dans `media/`** et que `node scripts/validate-site.mjs` est exécuté, la liste `window.HB_AVAILABLE_MEDIA` est synchronisée automatiquement et le site affiche l’image (avec zoom plein écran au clic) ou le lecteur vidéo HTML5 à chargement différé.

Consultez [`media/README.md`](./media/README.md) et [`media/portrait/README.md`](./media/portrait/README.md) pour la liste exacte des noms de fichiers et les dimensions recommandées.

---

## 04. Lancer, mettre à jour et vérifier le projet localement

### Démarrer un serveur de prévisualisation local

```bash
git clone https://github.com/hackerboy-223/hackerboy-223.github.io.git
cd hackerboy-223.github.io
python3 -m http.server 4173
```

Ouvrez ensuite [http://127.0.0.1:4173/](http://127.0.0.1:4173/).

### Régénérer le CV PDF A4 après modification de `data/cv.json`

```bash
node scripts/generate-cv-pdf.mjs
```

### Exécuter la suite de validation complète

```bash
node scripts/validate-site.mjs
```

---

## 05. Références publiques

- **Site en production** : [https://hackerboy-223.vercel.app/](https://hackerboy-223.vercel.app/)
- **Dépôt ZeroCode** : [https://github.com/hackerboy-223/zerocode](https://github.com/hackerboy-223/zerocode)
- **Diamond Block (Production)** : [https://drissa-fashion.vercel.app/](https://drissa-fashion.vercel.app/)
- **H@CKERBOY GPT (Démo)** : [https://hackerboy-gpt.netlify.app](https://hackerboy-gpt.netlify.app)
- **GitHub** : [https://github.com/hackerboy-223](https://github.com/hackerboy-223)
- **LinkedIn** : [https://www.linkedin.com/in/drissa-diarra-4171ab430](https://www.linkedin.com/in/drissa-diarra-4171ab430)

---

Construit et documenté par **Drissa Diarra (H@CKERBOY)** depuis Bamako, Mali.
