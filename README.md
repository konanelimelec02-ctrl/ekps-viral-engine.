# EKPS VIRAL ENGINE AI — Starter technique 0.1.0

## Ce que contient cette première base
- Interface Web responsive jaune/noir.
- API Cloudflare Worker.
- Analyse éditoriale locale (heuristiques, sans API payante).
- Suggestions d'accroches, mots-clés et hashtags.
- Historique stocké dans Cloudflare D1.
- Base de données des performances prête à être étendue.

## Ce que cette version ne fait PAS encore
- Elle ne publie pas automatiquement sur Facebook.
- Elle ne récupère pas les tendances privées ou les données personnelles des internautes.
- Elle ne contient pas de modèle IA hébergé : les suggestions initiales sont déterministes.
- Elle ne garantit ni vues, ni abonnés, ni viralité.

## Déploiement

1. Créer un compte Cloudflare.
2. Installer Node.js et Wrangler :
   `npm install -g wrangler`
3. Se connecter :
   `wrangler login`
4. Créer la base D1 :
   `wrangler d1 create ekps-viral-engine`
5. Copier le `database_id` renvoyé dans `wrangler.toml`.
6. Appliquer le schéma :
   `wrangler d1 migrations apply ekps-viral-engine --remote`
7. Déployer :
   `wrangler deploy`

## Facebook — étape suivante
Pour publier sur une Page Facebook, créer une application Meta, obtenir les autorisations adaptées et un Page Access Token. Les permissions usuelles documentées pour publier sur une Page incluent `pages_manage_posts`, `pages_read_engagement` et `pages_show_list`, selon le cas et l'examen d'accès Meta.

Ne jamais placer un token Meta dans le code public, le navigateur, GitHub ou ce ZIP. Le stocker comme secret Worker :
`wrangler secret put META_PAGE_ACCESS_TOKEN`

L'intégration Facebook doit être ajoutée après vérification du type de Page, des autorisations accordées et des conditions Meta.

## Modèles des six pays
Ne pas embarquer six modèles lourds dans Cloudflare Workers : ce runtime n'est pas conçu pour héberger de grands LLM. Utiliser une architecture d'adaptateurs optionnels vers des modèles compatibles, après vérification de la licence exacte de chaque modèle, de la disponibilité d'une API gratuite et de ses quotas. Les modèles ouverts peuvent être exécutés sur un appareil ou une machine externe compatible, mais l'inférence n'est pas automatiquement gratuite.

## Sécurité à ajouter avant un usage public
- Authentification et contrôle d'accès.
- Protection CSRF / CORS restrictive.
- Limitation de débit.
- Validation renforcée des entrées.
- Politique de confidentialité et sauvegardes.
- Gestion sécurisée des tokens Meta.
