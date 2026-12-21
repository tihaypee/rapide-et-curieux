# Rapide & Curieux : mettre l'appli sur ton téléphone

L'appli est un site web. Une fois en ligne sur **GitHub Pages** (gratuit), elle marche partout, en wifi comme en 4G, sans ton PC.
Tu l'ajoutes ensuite à l'écran d'accueil du téléphone, et elle s'ouvre comme une vraie appli.

Il y a 4 étapes, environ 15 minutes en tout. Seules les étapes 1 et 4 sont obligatoires.

---

## Étape 1 : mettre l'appli en ligne (GitHub Pages)

1. Va sur **github.com** et crée un compte gratuit (ou connecte-toi).
2. En haut à droite, clique sur **+** puis **New repository**.
   - Nom : `rapide-et-curieux`
   - Coche **Public**.
   - Clique **Create repository**.
3. Sur la page qui s'ouvre, clique sur le lien **uploading an existing file**.
4. Glisse-dépose **ces fichiers et ce dossier**, depuis `Documents\Neketsu_Aventure_Godot\rapide_et_curieux` :
   - `index.html`, `style.css`, `cartes.js`, `config.js`
   - `manifest.webmanifest`, `sw.js`, `icon.svg`, `icon-192.png`, `icon-512.png`
   - le dossier **`js`** en entier (glisse le dossier, GitHub garde les fichiers dedans)

   Les autres fichiers (`serveur.gd`, `.bat`, `_ancienne_version`, ce guide…) sont inutiles en ligne.
5. En bas, clique **Commit changes**.
6. Va dans **Settings** (onglet du dépôt), puis **Pages** dans le menu de gauche.
   - Source : **Deploy from a branch**
   - Branch : **main**, dossier **/ (root)**
   - Clique **Save**.
7. Attends 1 à 2 minutes et rafraîchis la page. L'adresse de ton appli s'affiche, du genre :
   **`https://TON-PSEUDO.github.io/rapide-et-curieux/`**

C'est cette adresse qu'il faut ouvrir sur ton téléphone. Les QR codes générés par l'appli pointent automatiquement dessus.

> Pour mettre à jour plus tard : refais l'étape 3 avec les fichiers modifiés (GitHub remplace les anciens).

---

## Étape 2 (facultative) : préparer la synchro des cartes en ligne

Sans cette étape, l'appli marche, mais les cartes que tu crées restent sur le téléphone où tu les as créées.
Avec cette étape, tes cartes, catégories et parties préparées sont les mêmes sur tous tes appareils.

1. Va sur **supabase.com**, clique **Start your project** et crée un compte gratuit.
2. Clique **New project** :
   - Nom : `rapide-et-curieux`
   - Mot de passe de la base : invente-en un (tu n'en auras plus besoin)
   - Région : **West EU (Paris)** ou la plus proche
   - Clique **Create new project** et attends environ 1 minute.
3. Menu de gauche, **SQL Editor**, puis **New query**.
   Ouvre le fichier `supabase.sql` (avec le Bloc-notes), copie tout, colle-le, puis clique **Run**. Le message « Success » doit s'afficher.
4. Menu de gauche, **Project Settings** (roue crantée), puis **API** (ou **Data API** / **API Keys**). Note deux choses :
   - **Project URL** : `https://xxxxxxxx.supabase.co`
   - la clé **anon public** : une longue suite de caractères qui commence souvent par `eyJ…`.
     Prends bien la clé **anon / public**, **jamais** la clé `service_role` (celle-là est secrète).

## Étape 3 (facultative) : brancher Supabase dans l'appli

1. Ouvre `config.js` avec le Bloc-notes.
2. Colle tes deux valeurs entre les apostrophes :
   ```js
   window.RC_SUPABASE = {
     url: 'https://xxxxxxxx.supabase.co',
     key: 'eyJhbGciOi...ta-clé-anon...'
   };
   ```
3. Enregistre, puis renvoie **`config.js`** sur GitHub (refais l'étape 1, point 3, avec ce seul fichier).

Ensuite, dans l'appli : **Mes cartes**, puis **⚙️ Synchro & sauvegarde**.
- Ton **code de bibliothèque** s'affiche (ex : `k3xm-p9ad`).
- Sur un autre téléphone ou sur le PC, ouvre la même page et entre ce code dans « Utiliser le code d'un autre appareil ».
- Toutes tes cartes arrivent. Chaque modification est ensuite envoyée en ligne automatiquement.

> Garde ce code pour toi : quelqu'un qui le connaît peut voir et modifier tes cartes.

---

## Étape 4 : installer l'appli sur le téléphone

Ouvre l'adresse GitHub Pages (étape 1, point 7) sur ton téléphone :

- **iPhone (Safari)** : bouton **Partager** (carré avec une flèche), puis **Sur l'écran d'accueil**.
- **Android (Chrome)** : menu **⋮**, puis **Ajouter à l'écran d'accueil** (ou **Installer l'application**).

L'icône **R&C** apparaît. Le mode **Face à face (un seul téléphone)** marche même sans réseau, une fois l'appli ouverte au moins une fois.

---

## Comment on joue

### Entre potes
Tu crées la partie. Les autres scannent le QR code (ou tapent le code de 4 lettres) avec leur propre téléphone, en 4G ou en wifi.

Il y a deux modes :
- **🎯 Devine** : à chaque carte, un joueur répond en secret et les autres devinent son choix. +1 point par bonne réponse.
- **🗳️ Réponds** : tout le monde répond, puis on voit qui a choisi quoi. À la fin, l'appli affiche les duos les plus compatibles.

### La partie (à deux)
À chaque carte, chacun choisit **pour lui**, puis **devine ce que l'autre a choisi**. +1 point par bonne devinette. À la fin, l'appli affiche le **% de complicité** (même choix) et toutes vos réponses côte à côte.

Il y a trois façons de jouer :
- **📱 Face à face, un seul téléphone** : l'écran se coupe en deux. Ta moitié est en bas ; celle de l'autre est en haut, retournée, de son côté. Pose le téléphone à plat entre vous.
- **📲 Chacun son téléphone** : l'autre scanne le QR code, ça marche en 4G.
- **🤫 Seul(e) l'autre joue** : tu as répondu à l'avance (voir ci-dessous). L'autre répond et devine tes choix, et à la fin tes réponses s'affichent.

### Préparer une partie
Accueil, puis **📝 Préparer une partie** :
1. **+ Partie à deux** (ou **Entre potes**).
2. Choisis les cartes une par une, ou **+10 au hasard**. Tu peux aussi écrire une carte directement depuis cet écran.
3. Dans l'onglet **Ma sélection**, range l'ordre avec ▲ ▼, ou mélange-le.
4. Pour une partie à deux : **🤫 Répondre à l'avance**, puis réponds à chaque carte en secret.
5. **Jouer ▶** : choisis face à face, chacun son téléphone, ou seul(e) l'autre joue.

Dans une partie en ligne, tu peux aussi choisir une partie préparée dans le salon d'attente (menu « Partie préparée »).

### Mes cartes
- Chaque catégorie a une couleur, un type (« A ou B » ou « Possible ? OUI/NON ») et les parcours où elle apparaît (Entre potes et/ou Partie).
- **+ Nouvelle catégorie** : crée la tienne.
- **📥 À classer** : un endroit pour écrire des cartes « génériques ». Elles ne sortent dans aucune partie tant que tu ne les as pas rangées. Le bouton **⇄** déplace une carte d'une catégorie à l'autre.
- **⚙️ Synchro & sauvegarde** : synchro en ligne, export et import d'un fichier de sauvegarde, et retour aux cartes de base.

---

## Tester depuis le PC (facultatif)
Double-clique `lancer_rapide_et_curieux.bat`, puis ouvre l'adresse affichée (même wifi que le PC). C'est seulement pour tester : pour jouer partout, utilise l'adresse GitHub Pages.
