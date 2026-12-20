// Supabase auth.config tablosundaki e-posta onayı ayarını gösterir/günceller.
// Kullanım:
//   node scripts/auth-config.mjs            -> mevcut ayarı gösterir
//   node scripts/auth-config.mjs off        -> e-posta onayını kapatır (anında giriş)
//   node scripts/auth-config.mjs on         -> e-posta onayını açar
import { readFileSync } from "node:fs";
import postgres from "postgres";

const envText = readFileSync(new URL("../.env", import.meta.url), "utf8");
const env = Object.fromEntries(
  envText
    .split(/\r?\n/)
    .filter((line) => line.includes("="))
    .map((line) => {
      const idx = line.indexOf("=");
      return [line.slice(0, idx).trim(), line.slice(idx + 1).trim()];
    })
);

const dbPassword = env.SUPABASE_DB_PASSWORD;
const projectRef = env.EXPO_PUBLIC_SUPABASE_URL.match(/https:\/\/(.+)\.supabase\.co/)?.[1];
if (!dbPassword || !projectRef) {
  console.error("HATA: .env icinde SUPABASE_DB_PASSWORD veya EXPO_PUBLIC_SUPABASE_URL yok");
  process.exit(1);
}

const dbPasswordEncoded = encodeURIComponent(dbPassword);
const POOLER_REGIONS = [
  "eu-central-1",
  "eu-west-1",
  "eu-west-2",
  "us-east-1",
  "us-east-2",
  "us-west-1",
  "ap-southeast-1",
  "ap-south-1",
  "ap-northeast-1",
  "sa-east-1",
];

async function pickConnection() {
  const candidates = [
    {
      label: `direct db.${projectRef}.supabase.co`,
      url: `postgresql://postgres:${dbPasswordEncoded}@db.${projectRef}.supabase.co:5432/postgres`,
    },
    ...POOLER_REGIONS.map((region) => ({
      label: `pooler ${region}`,
      url: `postgresql://postgres.${projectRef}:${dbPasswordEncoded}@aws-0-${region}.pooler.supabase.com:5432/postgres`,
    })),
  ];

  for (const candidate of candidates) {
    try {
      const sql = postgres(candidate.url, { max: 1, connect_timeout: 8 });
      await sql`select 1`;
      return { sql, label: candidate.label };
    } catch {
      // bu bolge yanit vermedi, siradakini dene
    }
  }
  throw new Error("Hicbir baglanti noktasi yanit vermedi");
}

const action = process.argv[2] ?? "show";

try {
  const { sql, label } = await pickConnection();
  console.log(`Baglanti: ${label}`);

  // auth.config tablosunun kolonlarini kesfet (Supabase surumune gore degisir)
  const columns = await sql`
    select column_name from information_schema.columns
    where table_schema = 'auth' and table_name = 'config'
    order by ordinal_position
  `;
  const colNames = columns.map((c) => c.column_name);
  console.log("auth.config kolonlari:", colNames.join(", "));

  const hasMailerAutoconfirm = colNames.includes("mailer_autoconfirm");
  const hasConfirmEmail = colNames.includes("confirm_email");

  if (action === "show") {
    if (hasMailerAutoconfirm) {
      const rows = await sql`select mailer_autoconfirm from auth.config`;
      console.log("mailer_autoconfirm =", rows[0]?.mailer_autoconfirm);
    }
    if (hasConfirmEmail) {
      const rows = await sql`select confirm_email from auth.config`;
      console.log("confirm_email =", rows[0]?.confirm_email);
    }
    console.log("(mailer_autoconfirm=true veya confirm_email=false => onay kapali, aninda giris)");
  } else if (action === "off") {
    if (hasMailerAutoconfirm) {
      await sql`update auth.config set mailer_autoconfirm = true`;
      console.log("mailer_autoconfirm = true (onay KAPALI)");
    }
    if (hasConfirmEmail) {
      await sql`update auth.config set confirm_email = false`;
      console.log("confirm_email = false (onay KAPALI)");
    }
    if (!hasMailerAutoconfirm && !hasConfirmEmail) {
      console.error("HATA: auth.config icinde onay kolonu bulunamadi");
      process.exit(1);
    }
  } else if (action === "on") {
    if (hasMailerAutoconfirm) {
      await sql`update auth.config set mailer_autoconfirm = false`;
      console.log("mailer_autoconfirm = false (onay ACIK)");
    }
    if (hasConfirmEmail) {
      await sql`update auth.config set confirm_email = true`;
      console.log("confirm_email = true (onay ACIK)");
    }
  } else {
    console.error("Bilinmeyen komut. Kullanim: show | off | on");
    process.exit(1);
  }

  await sql.end();
} catch (error) {
  console.error("HATA:", error.message);
  process.exit(1);
}
