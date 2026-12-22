// Crée la base « mille_plumes » et son utilisateur dans une base Postgres payante déjà en service.
// L'utilisateur créé n'a accès qu'à sa propre base. Rien n'est modifié dans les autres bases.
// Usage : ADMIN_DATABASE_URL=... node scripts/creer-base.js <fichier où écrire l'adresse>
// L'adresse de Mille Plumes n'est jamais affichée.
const fs = require("fs");
const crypto = require("crypto");
const { Client } = require("pg");
const NOM = "mille_plumes";

async function creerBase(adresseAdmin) {
  const url = new URL(adresseAdmin);
  if (!/^postgres(ql)?:$/.test(url.protocol)) throw new Error("Ce n'est pas l'adresse d'une base Postgres.");
  const local = /^(localhost|127\.0\.0\.1)$/.test(url.hostname);
  const c = new Client({ connectionString: url.href, ssl: local ? undefined : { rejectUnauthorized: true }, connectionTimeoutMillis: 15000 });
  await c.connect();
  try {
    const deja = await c.query("SELECT 1 FROM pg_database WHERE datname=$1 UNION ALL SELECT 1 FROM pg_roles WHERE rolname=$1", [NOM]);
    if (deja.rowCount) throw new Error(`« ${NOM} » existe déjà : je ne touche à rien.`);
    const passe = crypto.randomBytes(24).toString("hex");
    await c.query(`CREATE ROLE ${NOM} LOGIN PASSWORD '${passe}' NOSUPERUSER NOCREATEDB NOCREATEROLE CONNECTION LIMIT 15`);
    try {
      await c.query(`GRANT ${NOM} TO CURRENT_USER WITH SET TRUE`);
      await c.query(`CREATE DATABASE ${NOM} OWNER ${NOM} ENCODING 'UTF8' TEMPLATE template0`);
    } catch (e) { await c.query(`DROP ROLE ${NOM}`).catch(() => {}); throw e; }
    await c.query(`REVOKE CONNECT ON DATABASE ${NOM} FROM PUBLIC`);
    // Sur Render, l'adresse interne est l'hôte sans son suffixe public
    const hote = local ? url.host : url.hostname.split(".")[0];
    return `postgresql://${NOM}:${passe}@${hote}/${NOM}`;
  } finally { await c.end(); }
}
module.exports = { creerBase };

if (require.main === module) (async () => {
  const sortie = process.argv[2];
  if (!process.env.ADMIN_DATABASE_URL || !sortie) throw new Error("Il faut ADMIN_DATABASE_URL et le fichier de sortie.");
  if (fs.existsSync(sortie)) throw new Error("Le fichier de sortie existe déjà, je ne l'écrase pas.");
  fs.writeFileSync(sortie, (await creerBase(process.env.ADMIN_DATABASE_URL)) + "\n", { flag: "wx" });
  console.log(`Base « ${NOM} » créée. Adresse écrite dans ${sortie}`);
})().catch(e => { console.error("Arrêt :", e.message); process.exit(1); });
