# CASAVERA — Backend Supabase

Migration complète de Firebase/Firestore + Express vers **Supabase**.

```
supabase/
├── migrations/
│   ├── 0001_initial_schema.sql          # Tables, contraintes, RLS, RPC, triggers, bucket receipts
│   └── 0002_product_images_bucket.sql   # Bucket public 'product-images' (lecture publique, écriture admin)
├── functions/
│   ├── _shared/shared.ts                # CORS, rate limit, magic bytes, vérif admin
│   ├── receipt-upload/                  # Upload privé des justificants (invité)
│   ├── receipt-view/                    # Aperçu/téléchargement des justificants (admin)
│   └── notify/                          # Emails transactionnels + journal email_notifications
└── tests/
    ├── local_postgres_stub.sql          # Stubs auth/storage pour PostgreSQL vanilla
    └── smoke_test.sql                   # Invariants sécurité (RLS, RPC, immuabilité)
```

## Stockage

| Bucket | Public | Qui écrit | Usage |
|---|---|---|---|
| `receipts` | non | Edge Function uniquement (service role) | Justificants de virement (PII) |
| `product-images` | oui | Admins (via RLS `is_admin()`) | Photos produits uploadées depuis le panel admin |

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

> ⚠️ Si le compte owner (`gracaonesim@gmail.com`) existait **avant** la
> migration, le trigger de bootstrap ne s'est pas déclenché. Insérez alors
> manuellement sa ligne `admins` (voir requête en bas de page).

## 2. Auth Google

1. Dashboard → **Authentication → Sign In / Providers** → activer **Google**
   (client ID/secret d'un projet Google Cloud, OAuth consent screen configuré).
2. **Authentication → URL Configuration** :
   - Site URL : votre domaine de production (ou `http://localhost:5173` en dev).
   - Redirect URLs : ajouter votre domaine + `http://localhost:5173`.

Le premier utilisateur Google dont l'email correspond au compte owner obtient
automatiquement le rôle `superadmin` (trigger `on_auth_user_created_admin`).

## 3. Déployer les Edge Functions

```bash
supabase functions deploy receipt-upload
supabase functions deploy receipt-view
supabase functions deploy notify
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

## Rattrapage owner (si compte créé avant la migration)

```sql
insert into public.admins (id, email, name, role, active)
select id::text, email, 'Administrador CASAVERA', 'superadmin', true
from auth.users
where lower(email) = 'gracaonesim@gmail.com'
on conflict (id) do nothing;
```
