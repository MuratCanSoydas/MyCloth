// E-posta onayı bekleyen kullanıcıları doğrudan veritabanından onaylar.
// Supabase'in onay e-postası geciktiğinde/ulaşmadığında test akışını
// tıkanmadan sürdürmek için kullanılır.
// Kullanım:
//   node scripts/confirm-user.mjs                 -> onaysız TÜM kullanıcıları onaylar
//   node scripts/confirm-user.mjs kullanici@mail  -> yalnızca o e-postayı onaylar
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

const targetEmail = process.argv[2];

try {
  const { sql, label } = await pickConnection();
  console.log(`Baglanti: ${label}`);

  const result = targetEmail
    ? await sql`
        update auth.users
        set email_confirmed_at = coalesce(email_confirmed_at, now())
        where email = ${targetEmail}
        returning email, email_confirmed_at
      `
    : await sql`
        update auth.users
        set email_confirmed_at = coalesce(email_confirmed_at, now())
        where email_confirmed_at is null
        returning email, email_confirmed_at
      `;

  if (result.length === 0) {
    console.log(targetEmail ? `Onay bekleyen kullanici bulunamadi: ${targetEmail}` : "Onay bekleyen kullanici yok");
  } else {
    for (const row of result) {
      console.log(`ONAYLANDI: ${row.email} (${row.email_confirmed_at})`);
    }
  }

  await sql.end();
} catch (error) {
  console.error("HATA:", error.message);
  process.exit(1);
}
