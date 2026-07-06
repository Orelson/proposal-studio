# Proposal Studio

> Outil interne pour générer des propositions commerciales professionnelles à partir de notes de réunion prospect.

**Marché cible :** Côte d'Ivoire & Afrique francophone  
**Prix :** FCFA (Franc CFA)  
**Langue :** Français

---

## 🚀 Démarrage rapide

### Prérequis

- Node.js >= 18.x
- npm >= 9.x

### Installation

```bash
# Cloner le projet (si ce n'est pas déjà fait)
cd proposal-studio

# Installer les dépendances
npm install

# Lancer en mode développement
npm run dev
```

L'application sera disponible sur [http://localhost:3000](http://localhost:3000)

---

## 📁 Structure du projet

```
proposal-studio/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx                # Layout global (métadonnées, fonts)
│   │   ├── page.tsx                  # Page d'accueil
│   │   ├── globals.css               # Design system CSS
│   │   ├── api/
│   │   │   └── proposals/            # API locale de sauvegarde SQLite
│   │   └── proposals/
│   │       ├── page.tsx              # Liste des propositions
│   │       ├── [id]/
│   │       │   └── page.tsx          # Détail d'une proposition sauvegardée
│   │       └── new/
│   │           └── page.tsx          # Nouvelle proposition
│   │
│   ├── components/
│   │   ├── ui/                       # Composants UI réutilisables
│   │   │   ├── Button.tsx            # (à venir)
│   │   │   ├── Card.tsx              # (à venir)
│   │   │   ├── Badge.tsx             # (à venir)
│   │   │   └── Modal.tsx             # (à venir)
│   │   └── proposals/                # Composants métier
│   │       ├── ProspectForm.tsx      # (à venir)
│   │       ├── BriefPreview.tsx      # (à venir)
│   │       ├── ProposalEditor.tsx    # (à venir)
│   │       └── QualityScore.tsx      # (à venir)
│   │
│   ├── lib/
│   │   ├── db.ts                     # Client SQLite local
│   │   ├── repositories/
│   │   │   └── proposals-repository.ts # Accès historique propositions
│   │   ├── ai/                       # OpenAI SDK (étape 4)
│   │   │   ├── extract-brief.ts      # Extraction notes → brief
│   │   │   ├── recommend.ts          # Recommandation commerciale
│   │   │   ├── write-proposal.ts     # Rédaction proposition
│   │   │   ├── quality-check.ts      # Contrôle qualité
│   │   │   └── generate-email.ts     # Génération email
│   │   └── pdf/                      # Playwright (étape 5)
│   │       └── export.ts             # Export PDF A4
│   │
│   ├── types/
│   │   └── index.ts                  # ✅ Types TypeScript partagés
│   │
│   └── hooks/                        # Custom React hooks
│       └── useProposal.ts            # (à venir)
│
├── public/                           # Assets statiques
├── .env.local.example                # Variables d'environnement exemple
├── next.config.ts                    # Configuration Next.js
├── tailwind.config.ts                # Configuration Tailwind
├── tsconfig.json                     # Configuration TypeScript
└── README.md                         # Ce fichier
```

---

## 🗺️ Roadmap des fonctionnalités

| Étape | Fonctionnalité | Statut |
|-------|---------------|--------|
| 1 | Design System (Fond blanc, texte noir, Glassmorphisme, Bleu nuit & Or) | ✅ Fait |
| 2 | Import de document & Extraction de texte (.txt, .md, .pdf, .docx) | ✅ Fait |
| 3 | Analyse IA : Brief commercial structuré (DeepSeek API mode JSON) | ✅ Fait |
| 4 | Recommandation IA : Offre structurée et 3 options tarifaires en FCFA (DeepSeek) | ✅ Fait |
| 5 | Rédaction IA de la proposition commerciale complète éditable | ✅ Fait |
| 6 | Base de données SQLite & Historique des propositions | ✅ Fait |
| 7 | Export PDF A4 professionnel avec Playwright | ✅ Fait |

---

## ⚙️ Variables d'environnement

Copiez le modèle `.env.example` en un fichier `.env.local` à la racine du projet (le fichier `.env.local` est ignoré par Git et ne doit **jamais** être commité) :

```bash
cp .env.example .env.local
```

Contenu requis (Configuration DeepSeek API via OpenAI SDK) :
```env
DEEPSEEK_API_KEY=votre_cle_deepseek_ici
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_FAST_MODEL=deepseek-v4-flash
DEEPSEEK_WRITING_MODEL=deepseek-v4-pro
DEEPSEEK_REVIEW_MODEL=deepseek-v4-pro

AUTH_USERNAME=admin
AUTH_PASSWORD=change_me
AUTH_SECRET=replace_with_a_long_random_secret
```

Répartition des modèles :
- `DEEPSEEK_FAST_MODEL` : analyse du brief et recommandation d'offre.
- `DEEPSEEK_WRITING_MODEL` : rédaction de la proposition.
- `DEEPSEEK_REVIEW_MODEL` : contrôle qualité avant export.

Authentification :
- `AUTH_USERNAME` : utilisateur de connexion, `admin` par défaut.
- `AUTH_PASSWORD` : mot de passe obligatoire. L'application refuse les placeholders comme `change_me`.
- `AUTH_SECRET` : secret de signature des sessions. Utilisez une valeur longue et aléatoire.

---

## 🛠️ Scripts disponibles

| Commande | Description |
|----------|-------------|
| `npm run dev` | Lance le serveur de développement sur le port 3000 |
| `npm run build` | Compile l'application pour la production |
| `npm run start` | Lance l'application en mode production |
| `npm run lint` | Vérifie le code avec ESLint |

---

## Export PDF

L'export PDF utilise Playwright Chromium côté serveur. Après installation des dépendances, installez le navigateur requis :

```bash
npx playwright install chromium
```

Le bouton de téléchargement est disponible uniquement après un contrôle qualité validé.

---

## Sauvegarde locale SQLite

Les propositions sont sauvegardées localement dans `data/proposal-studio.db` via SQLite. Le dossier `data/` contient uniquement des données privées de travail et reste ignoré par Git, sauf son fichier `.gitignore`.

L'historique est disponible dans l'application via `/proposals`. Chaque dossier peut être recherché, filtré par statut, ouvert en détail, mis à jour, puis exporté à nouveau en PDF lorsque la proposition sauvegardée contient un contenu valide.

---

## 🎨 Design System

L'application adopte une esthétique sobre, claire et premium :
- **Fond & Texte :** Blanc sur Noir pour une lisibilité maximale et une relecture facile
- **Couleurs d'accent :** Bleu Nuit (`#0f1f3d`) pour l'autorité commerciale & Or (`#c9973a`) pour le prestige
- **Style :** Glassmorphisme subtil, cartes épurées, micro-animations douces
- **Devise :** Tous les tarifs et budgets sont gérés et affichés en **FCFA** pour le marché ivoirien et africain francophone.

---

## 📦 Stack technique

| Technologie | Version | Usage |
|-------------|---------|-------|
| Next.js | 16.x | Framework React (App Router + Node.js runtime) |
| TypeScript | 5.x | Typage statique & schémas stricts |
| Tailwind CSS | 4.x | Utilitaires CSS & thémification |
| DeepSeek API (OpenAI SDK) | 4.x | Génération IA (Mode JSON avec validation stricte serveur) |
| pdf-parse / mammoth | 1.x | Extraction de texte PDF et DOCX côté serveur |
| SQLite / better-sqlite3 | 12.x | Stockage local de l'outil privé |
| Playwright | 1.x | Export PDF A4 haute précision |

---

*Outil interne — Usage privé · 🇨🇮 Abidjan, Côte d'Ivoire*
