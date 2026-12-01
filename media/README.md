# Guide d’intégration des médias — H@CKERBOY Portfolio 2.0

Ce répertoire accueille les **captures d’écran**, **démonstrations vidéo** et **photographies** du portfolio de **Drissa Diarra (H@CKERBOY)**.

Tous les composants d’étude de cas (`projects/*.html`) et la page `about.html` intègrent déjà des **emplacements réservés intelligents (`[data-media-slot]`)**. Tant qu’un fichier n’est pas présent, le site affiche un cadre réservé propre sans image cassée, sans lecteur vidéo vide et sans erreur réseau `404`.

Dès que tu ajoutes un fichier au chemin exact ci-dessous et que tu exécutes `node scripts/validate-site.mjs`, le manifeste local (`js/media-manifest.js`) est synchronisé automatiquement et le site affiche immédiatement la capture (avec zoom plein écran au clic) ou le lecteur vidéo HTML5 à chargement différé — **sans modifier le HTML**.

---

## 1. Structure exacte des dossiers et fichiers attendus

```text
media/
  README.md
  portrait/
    README.md
    drissa-diarra.webp               (optionnel — portrait professionnel)
  projects/
    zerocode/
      screenshots/
        01-workspace.webp            (Interface TUI Textual & explorateur de dépôt)
        02-terminal.webp             (Session CLI, outils d’inspection et diagnostics)
        03-permissions.webp          (Contrôle d’approbation des écritures et hooks)
      videos/
        demo.mp4                     (Démonstration vidéo d’une session ZeroCode)
        demo-poster.webp             (Image d’aperçu 16:9 du lecteur vidéo)

    diamond-block/
      screenshots/
        01-homepage.webp             (Accueil éditorial de la boutique Diamond Block)
        02-catalogue.webp            (Catalogue, filtres et recherche produits)
        03-product.webp              (Page produit détaillée et parcours WhatsApp)
        04-mobile.webp               (Vue mobile responsive de la marketplace)
      videos/
        demo.mp4                     (Parcours complet : navigation → panier → commande)
        demo-poster.webp             (Image d’aperçu 16:9 du lecteur vidéo)

    hackerboy-gpt/
      screenshots/
        01-interface.webp            (Écran d’accueil et sélection des modes IA)
        02-conversation.webp         (Échange technique avec blocs de code formatés)
      videos/
        demo.mp4                     (Démonstration d’une conversation en direct)
        demo-poster.webp             (Image d’aperçu 16:9 du lecteur vidéo)

    hope/
      screenshots/
        01-interface.webp            (Interface principale et indicateur d’état API)
        02-conversation.webp         (Session d’aide au code et historique local)
      videos/
        demo.mp4                     (Démonstration du flux question → API → réponse)
        demo-poster.webp             (Image d’aperçu 16:9 du lecteur vidéo)

    fable-5/
      screenshots/
        01-interface.webp            (Interface sombre orientée agents de programmation)
        02-workflow.webp             (Étapes progressives et journal d’exécution)
      videos/
        demo.mp4                     (Démonstration des états intermédiaires d’un agent)
        demo-poster.webp             (Image d’aperçu 16:9 du lecteur vidéo)
```

---

## 2. Formats et dimensions recommandés

| Type de média | Format principal | Format secondaire | Ratio & dimensions conseillés | Poids cible |
|---|---|---|---|---|
| **Capture desktop** | `.webp` | `.png` / `.jpg` | `16:10` ou `16:9` (`1600×1000` ou `1920×1080`) | `< 280 Ko` |
| **Capture mobile** | `.webp` | `.png` | `16:10` encadré ou `9:16` (`1200×900` ou `1080×1920`) | `< 220 Ko` |
| **Poster vidéo** | `.webp` | `.jpg` | `16:9` (`1600×900` ou `1280×720`) | `< 180 Ko` |
| **Démonstration vidéo** | `.mp4` (H.264 / AAC) | `.webm` (VP9) | `16:9` (`1280×720` ou `1920×1080`, 30 fps) | `< 12 Mo` (30–60 s) |
| **Portrait** | `.webp` | `.jpg` | `4:5` (`960×1200`) | `< 200 Ko` |

---

## 3. Procédure d’ajout ou de remplacement d’un média

1. Copie tes fichiers aux chemins exacts listés ci-dessus (en respectant les minuscules et les tirets).
2. À la racine du dépôt, lance le script de validation et de synchronisation :
   ```bash
   node scripts/validate-site.mjs
   ```
3. Le script :
   - vérifie la signature binaire de chaque image (`.webp`, `.png`, `.jpg`) et la présence des vidéos (`.mp4`, `.webm`) ;
   - met à jour automatiquement `js/media-manifest.js` avec la liste des médias réellement présents dans `media/` ;
   - active instantanément l’affichage des captures (avec zoom lightbox) et des lecteurs vidéo HTML5 correspondants.
4. Ouvre `http://127.0.0.1:4173/` pour vérifier le rendu, puis commite les nouveaux fichiers avec Git.
