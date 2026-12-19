# WikiVoice-Africa

Assistant de contribution vocale hors-ligne pour Wikipédia, Wiktionnaire et Wikimedia Commons — Hackathon Innov-A-Thon 2026 (Catégorie Innov-A-Thon).

## Présentation

WikiVoice-Africa est une Progressive Web App (PWA) légère permettant d'enregistrer par la voix des prononciations, de courtes définitions ou des ébauches d'articles encyclopédiques en mode 100 % hors-ligne. Les enregistrements et leurs métadonnées (langue ISO, auteur, licence libre CC-BY-SA-4.0) sont conservés localement dans le navigateur. Dès le retour de la connexion, l'utilisateur peut transcrire l'audio, générer automatiquement un bloc Wikitexte conforme et exporter les fichiers prêts pour Wikimedia Commons.

Le projet répond aux freins identifiés par l'enquête African Technical Needs Survey : barrière linguistique/contrainte de saisie et connectivité intermittente/coût des données.

## Fonctionnalités clés (MVP)

| Fonctionnalité | Description |
|---|---|
| Indicateur d'état réseau | Badge visuel permanent (En ligne / Mode hors-ligne actif) |
| Enregistreur vocal natif | Commande « Appuyer pour parler » avec minuteur en temps réel et lecteur de réécoute avant sauvegarde |
| Formulaire de métadonnées rapide | Sélection de la langue (code ISO Wikimedia), titre, catégorie, nom d'utilisateur Wikimedia, licence CC-BY-SA-4.0 |
| File d'attente et export | Téléchargement du fichier audio normalisé (ex. `Sw-Jambo-Utilisateur.ogg`) et copie instantanée du bloc Wikitexte pré-rempli |
| Stockage hors-ligne | Persistance fiable des blobs audio et métadonnées via IndexedDB |

## Parcours utilisateur (3 étapes)

1. **Enregistrer** — Sélecteur de langue, bouton central proéminent avec visualisation d'onde sonore, minuteur en temps réel.
2. **Vérifier** — Lecteur audio minimaliste, saisie du mot/sujet, catégorie, brouillon de transcription, auteur, case d'acceptation de la licence CC-BY-SA-4.0.
3. **Synchroniser** — Liste des enregistrements sauvegardés localement avec exportation individuelle ou groupée.

## Architecture technique

| Couche | Technologie | Rôle |
|---|---|---|
| Frontend & Cache | Next.js 16 (App Router), Tailwind CSS, MUI v5, Service Worker | Interface mobile-first, cache des ressources statiques hors-ligne |
| Capture Audio | API navigateur `MediaRecorder` | Enregistrement natif `.webm` / `.ogg` (codec Opus) |
| Stockage Hors-ligne | IndexedDB | Persistance des blobs audio et métadonnées |
| Transcription & Wikitexte | Web Speech API, générateur maison | Brouillon de texte et formatage Wikitexte (`{{Information}}`, `{{self\|cc-by-sa-4.0}}`) |
| PWA | `manifest.json`, `sw.js` | Installation, mise en cache, hors-ligne |
| Hébergement | Vercel ou GitHub Pages | Déploiement continu, HTTPS obligatoire |

## Modèle de données (IndexedDB)

Chaque contribution est structurée selon le schéma JSON suivant :

```json
{
   "id": "uuid-v4",
   "title": "Mot ou sujet encyclopédique",
   "language_code": "sw",
   "language_name": "Kiswahili",
   "category": "pronunciation | definition | article_stub",
   "audio_blob": "Blob (audio/ogg)",
   "duration_sec": 12,
   "transcript_draft": "Texte transcrit ou résumé saisi",
   "author": "NomUtilisateurWikimedia",
   "license": "CC-BY-SA-4.0",
   "status": "offline_pending | ready_to_export",
   "created_at": "2026-12-16T10:30:00Z"
}
```

## Installation locale

### Prérequis
- Node.js 18+
- npm, yarn, pnpm ou bun

### 3 commandes

```bash
# 1. Installer les dépendances
npm install

# 2. Lancer le serveur de développement
npm run dev

# 3. Ouvrir l'application
# http://localhost:3000 (accueil) ou http://localhost:3000/voice-africa (enregistreur)
```

### Scripts disponibles

```bash
npm run dev      # Serveur de développement
npm run build    # Build de production
npm run start    # Serveur de production
npm run lint     # Vérification ESLint
```

## Déploiement

Déployable sur Vercel ou GitHub Pages. HTTPS obligatoire pour l'accès au microphone et aux Service Workers.

## Langues supportées

Swahili (sw), English (en), Hausa (ha), Yorùbá (yo), Wolof (wo), Lingala (ln), Luganda (lg), Igbo (ig), Zulu (zu), Xhosa (xh), Amharique (am), Français (fr).

## Licence

CC-BY-SA-4.0

## Équipe

3 à 5 personnes (Code, UI/UX, Doc) — WMA End-of-Year Hack Challenge 2026
