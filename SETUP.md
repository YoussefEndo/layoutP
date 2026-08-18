# 🚀 LayoutFlow — Guide d'installation (SETUP)

> **Salut !** Hna kayn kolchi bach t runner **LayoutFlow** f machine dyalek (local). Instructions b **Darija + French** — ila 3ndek chi problème, rah section "Problèmes fréquents" f l'9an9a (ta3) l'akhir.

---

## 1️⃣ Chno khass t installer (Prérequis)

| Tool | Version | Lien |
|---|---|---|
| **Node.js** | **20.9.0 ou plus** (LTS préféré) | https://nodejs.org |
| **SQL Server** | Express (gratuit) ou full | https://www.microsoft.com/en-us/sql-server/sql-server-downloads |
| **SQL Server Management Studio (SSMS)** | Optionnel — bach tchouf la base | https://learn.microsoft.com/en-us/sql/ssms |
| **Git** | Dernière version | https://git-scm.com |

⚠️ **Next.js 16 mabghatch Node 18** — khass Node 20.9+ wla mashi ghadi tkhdem. Bach t vérifier:

```bash
node -v   # khass ykoun v20.9.0 ou plus
npm -v
```

---

## 2️⃣ Les dépendances (chno kayn f `package.json`)

**Dépendances principales (runtime):**

| Package | Version | Rôle |
|---|---|---|
| `next` | ^16.2.10 | Framework web |
| `react` / `react-dom` | ^19.2.4 | UI |
| `@prisma/client` | ^6.19.0 | ORM — accès base de données |
| `prisma` (CLI) | ^6.19.0 | Migrations / db push / seed |
| `bcryptjs` | ^3.0.3 | Hashage des mots de passe |
| `jose` | ^6.2.3 | JWT (authentification) |
| `dotenv` | ^16.6.1 | Charger le fichier `.env` |

**Dev dependencies:** `tailwindcss` ^4, `@tailwindcss/postcss`, `eslint` ^9, `eslint-config-next`, `babel-plugin-react-compiler`.

---

## 3️⃣ Installation étape par étape

### Étape 1 — Cloner le projet

```bash
git clone <URL-DYAL-LE-REPO>
cd layoutflow
```

### Étape 2 — Installer les dépendances

```bash
npm install
```

> ✅ `npm install` kay dir automatiquement `prisma generate` (via `postinstall` script). Ila ma tkhedemch 3ndek, dir `npx prisma generate` b yeddek (chouf Troubleshooting).

### Étape 3 — Créer le fichier `.env`

Le fichier `.env` **mashi kayn f le repo** (kayn f `.gitignore`) — khass t créer f la racine du projet (`layoutflow/.env`):

```env
# SQL Server Express — Windows Authentication (recommandé pour local)
DATABASE_URL="sqlserver://localhost\\SQLEXPRESS:1433;database=LayoutFlow;integratedSecurity=true;trustServerCertificate=true;encrypt=true;"

# Secret pour signer les JWT — KHASSE TKOUN 32 caractères 3la l9al !
JWT_SECRET="put-a-long-random-string-here-at-least-32-chars!!"
```

📌 **3la chno `JWT_SECRET`?** L'app kat signer les tokens d'authentification m3ah. Ila kan 9ser mn 32 caractères, l'app kat 9ra error (`JWT_SECRET environment variable must be set to a string of at least 32 characters`).

📌 **DATABASE_URL dyalek:** Ila 3ndek SQL Server b instance ou configuration khrin, beddel l'URL b la forme:
```
sqlserver://HOST:PORT;database=LayoutFlow;user=USER;password=PASSWORD;trustServerCertificate=true;encrypt=true;
```

### Étape 4 — Créer la base de données + les tables

```bash
npx prisma db push
```

> Had commande kat create la base `LayoutFlow` (ila ma kaynash) w les tables w les indexes. (Ma kayn 7ta dossier `prisma/migrations`, donc `db push` howa li khassna.)

### Étape 5 — Seeder la base (rôles + permissions + admin)

```bash
npm run seed
```

Hadi kat cree:
- **3 rôles:** `admin`, `operator`, `viewer`
- **19 permissions** (layouts.*, users.*, roles.*, import, export, audit...)
- **1 compte admin par défaut**

### Étape 6 — Lancer le serveur de dev 🎉

```bash
npm run dev
```

Open **http://localhost:3000** f ton navigateur. 🎊

---

## 4️⃣ Compte admin par défaut

| Champ | Valeur |
|---|---|
| **Email** | `admin@layoutflow.com` |
| **Mot de passe** | `admin1234` |

> ⚠️ **Changer le mot de passe** mn ba3d l'premier login — c'est un compte par défaut !

---

## 5️⃣ Scripts npm disponibles

| Commande | Chno katdir |
|---|---|
| `npm run dev` | Lancer le serveur de dev (http://localhost:3000) |
| `npm run build` | Build de production |
| `npm start` | Lancer le serveur de production (mn ba3d build) |
| `npm run lint` | Vérifier le code avec ESLint |
| `npm run seed` | Seeder la base de données |
| `npx prisma db push` | Créer/mettre à jour le schéma sans migration |

---

## 6️⃣ Problèmes fréquents (Troubleshooting)

### ❌ `JWT_SECRET environment variable must be set...`
→ Le `.env` ma kaynash wla `JWT_SECRET` 9ser. Crée `.env` w khallih **32+ caractères**.

### ❌ `Can't reach database server at localhost\SQLEXPRESS`
→ SQL Server Express mashi installé wla mashi khdam. Vérifie:
- SQL Server Express kayn installé ✅
- Le service kay khdem (SSMS → Services, wla `net start MSSQL$SQLEXPRESS`)
- Le nom d'instance correct (`localhost\SQLEXPRESS` par défaut)

### ❌ Problème m3a Windows Authentication (`integratedSecurity=true`)
→ Ila kan l'connexion ma khdamch m3a Windows Auth (service SQL mashi b Windows Auth, wla 3ndek SQL b login SQL bghiti), sta3mel **SQL Authentication** f `.env`:
```env
DATABASE_URL="sqlserver://localhost\\SQLEXPRESS:1433;database=LayoutFlow;user=sa;password=TON_PASSWORD;trustServerCertificate=true;encrypt=true;"
```

### ❌ `prisma generate` / db push kayfoutch mn ba3d `npm install`
→ Ila npm dyalek kay blocker les `postinstall` scripts, dir hadou b yeddik:
```bash
npx prisma generate
npx prisma db push
```

### ❌ `EADDRINUSE :::3000`
→ Port 3000 machghoul. Change le port: `npm run dev -- -p 3001`

### ❌ Login kaykhdemch / 401
→ Rje3 verify `.env` (DATABASE_URL + JWT_SECRET), re-run `npx prisma db push` + `npm run seed`, w restart le serveur.

### 🛡️ CrowdStrike / Antivirus d'entreprise
Le code de l'app **n'utilise aucun script suspect** (pas de `child_process`, `eval`, ...). Les seuls points de friction possibles sont les **binaires natifs** installés par npm (Prisma engines, sharp) et les scripts `postinstall`:
- Ila `npm install` wla `npx prisma generate` tblockaw → demande à l'IT une **exclusion CrowdStrike** pour le dossier du projet (ou `node_modules/@prisma`, `node_modules/.prisma`).
- **sharp** : l'app n'utilise plus `next/image` (remplacé par `<img>`), donc sharp n'est plus chargé au runtime. Pour ne même pas l'installer : `npm install --omit=optional`.
- Ila Prisma engine ma khdamch (`PrismaClientInitializationError` → query engine could not be loaded) → exécute `npx prisma generate` à la main, puis redémarre le serveur.

---

## 7️⃣ Structure rapide du projet

```
layoutflow/
├── prisma/
│   ├── schema.prisma      # Modèle de données (SQL Server)
│   └── seed.js            # Seeder (rôles, permissions, admin)
├── src/
│   ├── app/               # Pages (App Router) + API routes
│   ├── components/        # Composants React partagés
│   ├── context/           # AuthContext (état utilisateur)
│   ├── lib/               # auth, jwt, rbac, prisma, audit, xlsx...
│   └── middleware.js      # Protection des routes (JWT cookie)
├── package.json
├── next.config.mjs
└── SETUP.md               # ← Hna
```

---

Bonne chance ! Ila 3ndek chi question, rah le README w les guides (`migration-guide.html`, `migration-to-mariadb-guide.html`) kaynin f le repo. 💪
