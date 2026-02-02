# 🎯 ICE 2026 Dashboard - Application d'Évaluation des Sessions

Tableau de bord moderne pour l'analyse des évaluations de session ICE 2026. Application Next.js 16 avec TypeScript, intégrant l'API Kobotoolbox en temps réel.

## 🌟 Fonctionnalités

- **📊 Vue Globale**: 20 KPIs calculés dynamiquement avec graphiques interactifs
- **🔍 Analyse par Session**: Évaluation détaillée de chaque session avec pagination
- **📈 Visualisations**: Graphiques BarChart avec Recharts
- **🎨 Design System**: Palette de couleurs personnalisée avec shadcn/ui
- **📱 Responsive**: Interface mobile-first avec mode sombre
- **⚡ Temps Réel**: Intégration API Kobotoolbox sans cache
- **🔒 Sécurisé**: TypeScript strict avec validation des données

## 🛠️ Stack Technique

- **Framework**: Next.js 16 avec App Router
- **Langage**: TypeScript 5
- **Styling**: Tailwind CSS 4 + shadcn/ui
- **ORM**: Prisma avec SQLite
- **Charts**: Recharts
- **State**: Zustand + TanStack Query
- **UI Components**: shadcn/ui (New York style)
- **Icons**: Lucide React

## 🚀 Installation Locale

```bash
# Installer les dépendances
bun install

# Initialiser Prisma
bun run db:push

# Lancer le serveur de développement
bun run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) pour voir l'application.

## 📦 Scripts Disponibles

```bash
bun run dev          # Serveur de développement
bun run build        # Build de production
bun run start        # Serveur de production
bun run lint         # ESLint
bun run db:push      # Pousser le schéma Prisma
bun run db:generate  # Générer le client Prisma
```

## 🚀 Déploiement sur Vercel

### Prérequis

- Compte Vercel (https://vercel.com)
- Repository Git (GitHub, GitLab, ou Bitbucket)
- Projet synchronisé avec Vercel

### Étape 1: Configuration des Variables d'Environnement

Dans le dashboard Vercel, configurez les variables d'environnement suivantes:

```bash
DATABASE_URL="file:./db/prisma.db"
NEXT_PUBLIC_APP_NAME="ICE 2026 Dashboard"
NEXT_PUBLIC_APP_URL="https://your-app.vercel.app"
NODE_ENV="production"
```

### Étape 2: Déploiement Automatique

Le fichier `vercel.json` est déjà configuré. Le déploiement est automatique lors de chaque push sur votre repository.

### Étape 3: Vérifier le Build

Vercel exécutera automatiquement:
1. `bun install` - Installation des dépendances
2. `bun run build` - Build de l'application (inclut `prisma generate`)
3. Déploiement de l'application

### Déploiement Manuel via CLI

```bash
# Installer Vercel CLI
bun install -g vercel

# Se connecter à Vercel
vercel login

# Déployer
vercel

# Déployer en production
vercel --prod
```

## 📁 Structure du Projet

```
├── prisma/
│   └── schema.prisma          # Schéma de base de données
├── public/
│   └── logo_aaea.jpg          # Logo de l'application
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── dashboard/     # API endpoints
│   │   │       ├── kobotoolbox/
│   │   │       │   ├── route.ts
│   │   │       │   └── session/
│   │   │       │       └── route.ts
│   │   │       └── evaluations/
│   │   │           └── route.ts
│   │   ├── layout.tsx         # Layout avec ThemeProvider
│   │   ├── page.tsx           # Dashboard principal
│   │   └── globals.css        # Styles globaux
│   ├── components/
│   │   └── ui/                # Composants shadcn/ui
│   └── lib/
│       ├── db.ts              # Client Prisma
│       └── utils.ts           # Utilitaires
├── vercel.json                # Configuration Vercel
├── .env.example               # Exemple variables d'environnement
└── package.json               # Dépendances et scripts
```

## 🎨 Design System

```typescript
const COLOR_BLEU_NUIT = '#2D338F'      // Titres, bordures
const COLOR_VERT_MENTHE = '#039A5A'    // Meilleure Session, badges positifs
const COLOR_BLEU_CERULEEN = '#00AEEF'  // Volume de réponses
const COLOR_NOIR = '#000000'           // Texte noir
const COLOR_SESSION_A_AMELIORER = '#F08080' // Session à améliorer
```

## 📊 API Endpoints

### `/api/dashboard/kobotoolbox`
Retourne tous les KPIs globaux

**Response:**
```json
{
  "globalKPIs": { ... },
  "criteriaDetail": [ ... ],
  "sessionStats": [ ... ],
  "bestSession": { ... },
  "worstSession": { ... },
  "excellentSessions": [ ... ],
  "responseDistribution": [ ... ]
}
```

### `/api/dashboard/kobotoolbox/session?sessionId=X`
Retourne les détails d'une session spécifique

### `/api/dashboard/evaluations?page=1&pageSize=10`
Retourne les évaluations avec pagination

## 🔧 Configuration Vercel

Le fichier `vercel.json` inclut:

- **Commandes de build optimisées**: Utilisation de Bun
- **Headers personnalisés**: Cache-Control pour l'API
- **Rewrites**: Configuration des routes API
- **Région**: Déploiement optimisé pour iad1

## 🌐 Configuration CORS

L'application est configurée pour autoriser les requêtes cross-origin avec les headers:

```json
{
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "no-store, no-cache, must-revalidate"
}
```

## 📝 Variables d'Environnement

Copiez `.env.example` vers `.env.local` pour le développement:

```bash
cp .env.example .env.local
```

## 🔒 Sécurité

- Validation des données côté serveur
- Conversion sécurisée des types (string → number)
- Protection contre les injections SQL avec Prisma
- Cache-Control approprié pour les données en temps réel
- TypeScript strict pour la sécurité des types

## 🧪 Tests (Optionnel)

Pour ajouter des tests:

```bash
# Installer les dépendances de test
bun install -D @testing-library/react @testing-library/jest-dom jest

# Exécuter les tests
bun run test
```

## 🐛 Dépannage

### Erreur de build sur Vercel

1. Vérifiez que `DATABASE_URL` est configuré
2. Assurez-vous que Prisma est généré: `prisma generate`
3. Vérifiez les logs de build dans le dashboard Vercel

### Problèmes avec l'API Kobotoolbox

- L'API est appelée côté serveur uniquement
- Cache désactivé pour les données en temps réel
- Vérifiez la connectivité réseau sur Vercel

## 📚 Ressources

- [Next.js Documentation](https://nextjs.org/docs)
- [Vercel Deployment Guide](https://vercel.com/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [shadcn/ui Components](https://ui.shadcn.com)

## 🤝 Contribution

1. Fork le projet
2. Créez une branche (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT.

---

**Développé avec ❤️ pour ICE 2026**
