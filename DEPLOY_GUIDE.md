# Guide de Déploiement - Habiba Home Deco

## Prérequis
- Compte GitHub
- Compte Vercel (gratuit) : https://vercel.com
- Compte Neon (gratuit) : https://neon.tech

---

## ÉTAPE 1 : Créer la Base PostgreSQL sur Neon

1. Aller sur https://neon.tech et créer un compte gratuit
2. Créer un nouveau projet nommé `habiba-home-deco`
3. Copier la **Connection string** (format : `postgresql://...`)
4. **Important** : Ajouter `?sslmode=require` à la fin de l'URL

> Conservez cette URL, elle sera utilisée dans les étapes suivantes.

---

## ÉTAPE 2 : Pousser le Code sur GitHub

```bash
cd HabibaHomeDeco
git init
git add .
git commit -m "Initial commit - Habiba Home Deco"
git remote add origin https://github.com/VOTRE_USER/HabibaHomeDeco.git
git push -u origin main
```

---

## ÉTAPE 3 : Déployer le Backend sur Vercel

1. Aller sur https://vercel.com/new
2. Importer le repository GitHub `HabibaHomeDeco`
3. **Root Directory** : sélectionner `backend`
4. **Framework Preset** : `Other`
5. **Build Command** : laisser vide (ou `echo "done"`)
6. **Output Directory** : laisser vide

### Variables d'environnement (Backend)
Ajouter ces variables dans les settings Vercel :

| Variable | Valeur |
|----------|--------|
| `DATABASE_URL` | *(votre URL Neon complète)* |
| `JWT_SECRET` | *(générer un secret fort)* |
| `ADMIN_EMAIL` | `admin@habibahomedecore.com` |
| `ADMIN_PASSWORD` | `admin123` |
| `NODE_ENV` | `production` |

7. Cliquer **Deploy**
8. Notez l'URL du backend (ex: `https://habiba-home-deco-xxx.vercel.app`)

### Initialiser la base de données
Une fois déployé, appeler une fois l'endpoint health pour initializer les tables :
```
GET https://VOTRE-URL-VERCEL.app/api/health
```

Ou exécuter localement avec la DATABASE_URL de Neon :
```bash
cd backend
DATABASE_URL="votre-url-neon" node seed.js
```

---

## ÉTAPE 4 : Déployer le Frontend sur Vercel

1. Aller sur https://vercel.com/new
2. Importer le **même repository** GitHub `HabibaHomeDeco`
3. **Root Directory** : sélectionner `frontend`
4. **Framework Preset** : `Vite`
5. **Build Command** : `npm run build`
6. **Output Directory** : `dist`

### Variables d'environnement (Frontend)

| Variable | Valeur |
|----------|--------|
| `VITE_API_URL` | `https://VOTRE-URL-BACKEND.vercel.app` |

7. Cliquer **Deploy**

---

## ÉTAPE 5 : Vérification

1. Ouvrir l'URL du frontend
2. Tester la connexion admin : `/admin`
3. Créer un produit avec image
4. Passer une commande

---

## Notes Importantes

### Images
En mode serverless (Vercel), les uploads d'images sur le filesystem local ne persistent pas. Pour un site en production, il faut :

- **Option 1 (Recommandé)** : Utiliser **Cloudinary** (gratuit jusqu'à 25k images)
  - Créer un compte sur https://cloudinary.com
  - Remplacer le multer diskStorage par cloudinary storage
  - Les images seront servies directement par Cloudinary

- **Option 2** : Utiliser **Vercel Blob** (intégré à Vercel)
  - Stockage simple et rapide
  - Limité aux plans payants Vercel Pro

### Variables d'environnement
- **Backend** : `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
- **Frontend** : `VITE_API_URL` (pointe vers le backend Vercel)

### Migration SQLite → PostgreSQL
Le code a été migré de SQLite (sql.js) vers PostgreSQL (pg) :
- `db.prepare().get()` → `await db.get()` 
- `db.prepare().all()` → `await db.all()`
- `db.prepare().run()` → `await db.run()`
- `?` placeholders → `$1, $2, ...`
- `db.transaction()` → `db.transaction(async (client) => { ... })`
- Les routes sont maintenant `async`
