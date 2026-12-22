# Mille Plumes

Plateforme d'écriture et de lecture anonyme, imaginée par Roxane.

## Ce qu'il y a dedans
- `server.js` : serveur Node/Express + API (`/api/...`). Comptes par pseudo (sans e-mail), mot de passe chiffré (bcrypt), session en cookie.
- `db/schema.sql` : tables Postgres (comptes, histoires, chapitres, avis, abonnements, blog, signalements). Appliqué au démarrage.
- `public/` : le site (installable sur téléphone).
- `test/api.test.js` : test de bout en bout (`npm test`, avec `DATABASE_URL` vers une base de test).

## Règles de sécurité
- Filtre de mots interdits (`lib/filter.js`) : pseudos, bios, blogs, titres partout ; textes et avis en Jeunesse.
- Code de secours donné à l'inscription (pas d'e-mail) pour récupérer son compte.
- Comptes 18+ validés à la main par un modérateur avant d'accéder à la section Adulte.
- Charte, confidentialité et mentions légales dans `public/legal.js` (passages [À COMPLÉTER] à remplir).
- Moins de 15 ans : case d'accord parental obligatoire à l'inscription.
- Section Adulte : visible et publiable seulement par les comptes de 18 ans et plus.
- E-mails, numéros de téléphone et comptes de réseaux sociaux bloqués dans les textes.
- Signalements traités par les pseudos listés dans `ADMIN_PSEUDOS` (page « Modération »).

## Variables d'environnement
`DATABASE_URL`, `SESSION_SECRET`, `ADMIN_PSEUDOS` (pseudos séparés par des virgules), `NODE_ENV=production`.
E-mails (confirmation, mot de passe oublié) : `SMTP_USER` + `SMTP_PASS` (Gmail avec mot de passe d'application) ou `BREVO_API_KEY` + `MAIL_FROM`. Sans eux, l'e-mail reste obligatoire mais n'est pas confirmé. `CANONICAL_URL` sur un ancien service redirige vers l'adresse officielle.

## Base de données
Ne pas utiliser une base Render gratuite : elle expire après 30 jours, puis elle est effacée avec tous les textes.
`node scripts/creer-base.js` crée la base `mille_plumes` et son utilisateur dans une base Postgres payante (`ADMIN_DATABASE_URL`).
L'adresse à mettre dans `DATABASE_URL` est écrite dans un fichier local, jamais affichée.

## En local
```
npm install
DATABASE_URL=postgresql://user:pass@localhost/roxane npm start
```
