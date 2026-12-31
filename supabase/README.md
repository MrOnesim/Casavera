# CASAVERA — Backend Supabase

Migration complète de Firebase/Firestore + Express vers **Supabase**.

```
supabase/
├── migrations/
│   ├── 0001_initial_schema.sql          # Tables, contraintes, RLS, RPC, triggers, bucket receipts
│   ├── 0002_product_images_bucket.sql   # Bucket public 'product-images' (lecture publique, écriture admin)
│   └── 0003_remove_email_bootstrap.sql  # Supprime le trigger bootstrap lié à l'ancien modèle email
├── functions/
│   ├── _shared/shared.ts                # CORS, rate limit, magic bytes, session admin (JWT HMAC)
│   ├── receipt-upload/                  # Upload privé des justificants (invité)
│   ├── receipt-view/                    # Aperçu/téléchargement des justificants (admin)
│   ├── notify/                          # Emails transactionnels + journal email_notifications
│   ├── admin-login/                     # Connexion admin par mot de passe unique (aucun compte)
│   └── admin-api/                       # Toutes les opérations admin (session vérifiée, service role)
└── tests/
    ├── local_postgres_stub.sql          # Stubs auth/storage pour PostgreSQL vanilla
    └── smoke_test.sql                   # Invariants sécurité (RLS, RPC, immuabilité)
```

## Stockage

| Bucket | Public | Qui écrit | Usage |
|---|---|---|---|
| `receipts` | non | Edge Function uniquement (service role) | Justificants de virement (PII) |
| `product-images` | oui | Admin-api (service role, session mot de passe) | Photos produits uploadées depuis le panel admin |

Les photos produits bundled dans `src/assets/images/` (réelles, licences dans
`CREDITS.md`) sont servies statiquement ; l'upload admin sert les images
ajoutées/modifiées depuis le panel.

## Adresse du dépôt / société

Modifiable dans le panel admin → **Configuración general** → « Dirección del
almacén / domicilio social » (champ `companyAddress`). Affichée dans le pied
de page, la page Contact et l'Aviso legal.

## 1. Créer le projet

1. Créez un projet sur [supabase.com](https://supabase.com).
2. Appliquez la migration : **SQL Editor** → coller
   `migrations/0001_initial_schema.sql` → Run.
   (Ou via CLI : `supabase link` puis `supabase db push`.)

> ℹ️ L'accès admin se fait par **mot de passe unique** (§2) — aucun compte utilisateur à créer.

## 2. Accès admin — mot de passe unique (aucun compte)

Il n'y a **aucun utilisateur admin** dans Supabase Auth et **aucun email** dans le système. L'accès au panel se fait par un seul mot de passe, vérifié côté serveur :

1. Choisissez un mot de passe fort et calculez son SHA-256 (hex).
2. Déposez le hash dans le secret Supabase : `supabase secrets set ADMIN_PASSWORD_HASH=<sha256-hex>`
   (et/ou la variable Vercel `VITE_ADMIN_PASSWORD_HASH` — le site embarque un hash par défaut).
3. L'écran admin ne demande que le mot de passe. `admin-login` le vérifie et émet un JWT de session (12 h) ; `admin-api` le re-vérifie à chaque opération et exécute avec le service role.
4. Aucune inscription publique n'est possible : il n'y a pas de compte à créer.
5. URL Configuration (pour les liens courriel) : Site URL = votre domaine de production, Redirect URLs = domaine + `http://localhost:5173`.

## 3. Déployer les Edge Functions

```bash
supabase functions deploy receipt-upload --no-verify-jwt
supabase functions deploy receipt-view --no-verify-jwt
supabase functions deploy notify --no-verify-jwt
supabase functions deploy admin-login --no-verify-jwt
supabase functions deploy admin-api --no-verify-jwt
supabase secrets set ADMIN_PASSWORD_HASH=<sha256-hex-du-mot-de-passe-admin>
```

Secrets SMTP (optionnels — sans SMTP, les notifications sont journalisées
en `registrado` au lieu d'être envoyées) :

```bash
supabase secrets set SMTP_HOST=smtp.example.com SMTP_PORT=587 SMTP_SECURE=false \
  SMTP_USER=... SMTP_PASS=... SMTP_FROM="CASAVERA <pedidos@casavera.es>"
```

## 4. Configurer le frontend

Copiez `.env.example` → `.env` et renseignez :

```
VITE_SUPABASE_URL="https://VOTRE-PROJET.supabase.co"
VITE_SUPABASE_ANON_KEY="cle-anon-publique"
```

Puis `npm install && npm run dev`.

## 5. Amorcer la boutique

Connectez-vous au panel admin (onglet **Productos**) → **« Inicializar catálogo »**
upsert les 6 catégories, ~30 produits et 2 promotions depuis `src/data/catalog.ts`.
Renseignez ensuite **Configuración bancaria** (IBAN) et **Configuración general**.

## Vérification rapide (SQL editor)

```sql
-- Un invité ne doit rien voir des commandes :
select count(*) from orders;          -- 0 rows visibles (RLS)
-- Le suivi public fonctionne par code exact :
select public.get_order_tracking('CV-2027-TESTCODE');  -- null si inexistant
```

## Tests de fumée en local (PostgreSQL vanilla + Docker)

`tests/local_postgres_stub.sql` simule l'environnement Supabase (auth.users,
auth.uid(), storage.buckets, rôles anon/authenticated/service_role) et
`tests/smoke_test.sql` vérifie toutes les invariants : tarification côté
serveur (tampering de prix ignoré), RLS (zéro PII visible), RPC de suivi,
idempotence, gardes d'immuabilité (audit_logs, order_code, reviews),
politiques invité (reseñas non approuvées, newsletter avec consentement)
et interdiction non-admin.

```bash
docker run -d --name casavera-pgtest -e POSTGRES_PASSWORD=postgres postgres:16-alpine
# attendre pg_isready, puis :
docker cp supabase/tests/local_postgres_stub.sql casavera-pgtest:/tmp/stub.sql
docker cp supabase/migrations/0001_initial_schema.sql casavera-pgtest:/tmp/schema.sql
docker cp supabase/tests/smoke_test.sql casavera-pgtest:/tmp/smoke.sql
docker exec casavera-pgtest psql -U postgres -v ON_ERROR_STOP=1 -f /tmp/stub.sql
docker exec casavera-pgtest psql -U postgres -v ON_ERROR_STOP=1 -f /tmp/schema.sql
docker exec casavera-pgtest psql -U postgres -v ON_ERROR_STOP=0 -f /tmp/smoke.sql
# Chercher « UNEXPECTED » dans la sortie : toute ligne = régression.
docker rm -f casavera-pgtest
```

## Accès admin (rappel)

Aucun compte `auth.users` n'est utilisé : supprimez tout utilisateur créé par erreur dans Authentication → Users — le panel fonctionne uniquement avec le mot de passe unique (voir §2). La migration `0003` supprime l'ancien trigger de bootstrap lié à l'email.
