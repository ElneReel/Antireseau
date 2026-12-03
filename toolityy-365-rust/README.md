# Toolityy Suite — Suite Bureautique & Multimédia Locale (Version Bêta)

**Toolityy Suite** est une suite bureautique et multimédia 100 % gratuite, hors-ligne, multi-plateforme (**Windows, macOS, Linux**), distribuée sous **licence MIT**.

## Modules inclus
- **Bureautique (moteur OOXML natif)** : Traitement de texte (`.docx`), Tableur (`.xlsx` avec formules Excel FR/EN), Diaporama (`.pptx`) et Éditeur PDF Pro.
- **Messagerie & Organisation** : Client IMAP/SMTP temps réel, Calendrier (`.ics`), Contacts (`.vcf`), Notes & Tâches.
- **Multimédia & Studio** : Studio Photo & Calques (détourage 1 clic, effets texte, modèles), Lecteur Vidéo universel (codecs embarqués hors-ligne, multi-fenêtres, mini-lecteur détachable), Lecteur Musique Hi-Fi 10 bandes avec crossfade, Explorateur Mes Clouds et Serveur TV & Maison (DLNA/UPnP + interface web locale).
- **Sécurité locale** : Chiffrement AES-256-GCM protégé par Windows DPAPI, assainissement HTML DOMPurify, vérification SHA-256 des mises à jour.

## Prise en charge des formats
- **Formats bureautiques complets (lecture & écriture)** : `.docx`, `.xlsx`, `.pptx`, `.pdf`, `.csv`, `.txt`, `.md`, `.rtf`
- **Formats hérités associés à l’ouverture (support partiel / non garanti)** : `.doc`, `.xls`, `.ppt` (anciens formats binaires Microsoft Office : l’association système permet l’ouverture mais seul le standard moderne OOXML `.docx`/`.xlsx`/`.pptx` est entièrement pris en charge).
- **Messagerie & Agenda** : `.eml`, `.ics`, `.vcf`
- **Images, Vidéo & Audio** : `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.bmp`, `.svg`, `.ico`, `.avif`, `.mp4`, `.mkv`, `.webm`, `.avi`, `.mov`, `.mp3`, `.wav`, `.flac`, `.ogg`, `.m4a`, `.aac`, `.opus`
- **Coffre chiffré** : `.t365enc`

## Compiler depuis le code source
```bash
npm install
npm run build        # Vérifie TypeScript (tsc) + compile le frontend Vite
npm run tauri:dev    # Lance l'application en développement avec rechargement à chaud
npm run tauri:build  # Compile les installeurs natifs (.exe NSIS + .msi WiX sur Windows)
```

## Licence
Distribué sous **Licence MIT Open Source** — voir [LICENSE](./LICENSE).
