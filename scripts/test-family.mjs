// Aile özelliği RLS uçtan uca testi (SQL seviyesinde).
// GoTrue login akışını atlar; request.jwt.claims ile RLS'yi PostgREST'in
// yaptığı gibi doğrudan test eder. Çalıştırma: node scripts/test-family.mjs
import { readFileSync } from "node:fs";
import postgres from "postgres";

const envText = readFileSync(new URL("../.env", import.meta.url), "utf8");
const env = Object.fromEntries(
  envText.split(/\r?\n/).filter((l) => l.includes("=")).map((l) => {
    const i = l.indexOf("=");
    return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
  })
);

const ref = env.EXPO_PUBLIC_SUPABASE_URL.match(/https:\/\/(.+)\.supabase\.co/)?.[1];
const pw = encodeURIComponent(env.SUPABASE_DB_PASSWORD);

const REGIONS = ["eu-central-1", "eu-west-1", "eu-west-2", "us-east-1", "us-east-2", "us-west-1", "ap-southeast-1", "ap-south-1", "ap-northeast-1", "sa-east-1"];

async function connectDb() {
  for (const region of REGIONS) {
    const sql = postgres(`postgresql://postgres.${ref}:${pw}@aws-0-${region}.pooler.supabase.com:5432/postgres`, { ssl: "require", connect_timeout: 8, max: 1 });
    try {
      await sql`select 1`;
      return sql;
    } catch {
      await sql.end({ timeout: 1 }).catch(() => {});
    }
  }
  throw new Error("DB bağlantısı kurulamadı");
}

// RLS'yi belirli bir kullanıcı olarak test etmek için JWT iddialarını ayarla.
// PostgREST, isteği yapan kullanıcının kimliğini bu şekilde RLS'ye iletir.
// (SET parametre kabul etmediği için set_config kullanılır.)
async function asUser(sql, userId) {
  await sql`set role authenticated`;
  await sql`select set_config('request.jwt.claims', ${JSON.stringify({ sub: userId, role: "authenticated" })}, false)`;
}

let sql;
try {
  sql = await connectDb();

  // 1) İki kullanıcı + profilleri
  const idA = crypto.randomUUID();
  const idB = crypto.randomUUID();
  for (const [id, name] of [[idA, "Test A"], [idB, "Test B"]]) {
    await sql`
      insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
      values (${id}, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', ${`aile-${id.slice(0, 8)}@test.com`},
              crypt('Test123456!', gen_salt('bf', 10)), now(),
              ${sql.json({ provider: "email", providers: ["email"] })},
              ${sql.json({ name })}, now(), now())
    `;
    await sql`
      insert into auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
      values (${crypto.randomUUID()}, ${id}, ${sql.json({ sub: id, email: `aile-${id.slice(0, 8)}@test.com`, email_verified: true, phone_verified: false })}, 'email', ${id}, now(), now(), now())
    `;
    await sql`insert into public.profiles (id, name) values (${id}, ${name})`;
  }

  // 2) A aile kurar, kendini bağlar
  const joinCode = "T" + Math.random().toString(36).slice(2, 7).toUpperCase();
  const family = await sql`
    insert into public.families (name, join_code, created_by)
    values ('Test Ailesi', ${joinCode}, ${idA}) returning id
  `;
  const familyId = family[0].id;
  await sql`update public.profiles set family_id = ${familyId} where id = ${idA}`;

  // 3) B, join_family RPC ile katılır (henüz üye değilken)
  await asUser(sql, idB);
  const joined = await sql`select public.join_family(${joinCode}) as fid`;
  if (joined[0].fid !== familyId) throw new Error("join_family yanlış aile döndürdü");

  // 4) A bir kıyafet ekler
  await asUser(sql, idA);
  const cloth = await sql`
    insert into public.clothes (user_id, name, category, fabric_type, wash_condition, color_group, wears_before_wash, current_wear_count)
    values (${idA}, 'Test Tişört', 'ust', 'pamuk', '40', 'acik', 3, 3) returning id
  `;
  const clothId = cloth[0].id;

  // 5) B, A'nın kıyafetini görebilir mi? (ortak sepet)
  await asUser(sql, idB);
  const seenByB = await sql`select id from public.clothes where id = ${clothId}`;
  if (seenByB.length !== 1) throw new Error("B, A'nın kıyafetini göremedi (aile select)");

  // 6) B, A'nın kıyafetini GÜNCELLEYEMEZ mi? (sahip yazma izni)
  //    RLS, görünmeyen satırı sessizce atlar (hata fırlatmaz) — 0 satır etkilenmeli.
  const upd = await sql`update public.clothes set name = 'Hack' where id = ${clothId}`;
  if (upd.count !== 0) throw new Error("B, A'nın kıyafetini güncelleyebildi (RLS yazma koruması yok)");

  // 7) B, A'nın kıyafetini SİLEMEZ mi?
  const del = await sql`delete from public.clothes where id = ${clothId}`;
  if (del.count !== 0) throw new Error("B, A'nın kıyafetini silebildi (RLS silme koruması yok)");

  // 8) B, A'nın kıyafetini yıkanmış işaretleyebilir mi? (reset_wear_count RPC)
  await sql`select public.reset_wear_count(array[${clothId}::uuid])`;
  const afterReset = await sql`select current_wear_count from public.clothes where id = ${clothId}`;
  if (afterReset[0].current_wear_count !== 0) throw new Error("reset_wear_count aile üyesi için çalışmadı");

  // 9) B, aile üyelerini ve aileyi görebilir mi?
  const members = await sql`select id from public.profiles where family_id = ${familyId}`;
  if (members.length !== 2) throw new Error("B, aile üyelerini göremedi");
  const fam = await sql`select id from public.families where id = ${familyId}`;
  if (fam.length !== 1) throw new Error("B, aileyi göremedi");

  // 10) A, B'nin kıyafetini kendi listesinde göremez (dolap izolasyonu: user_id filtreli)
  await asUser(sql, idB);
  const clothB = await sql`
    insert into public.clothes (user_id, name, category, fabric_type, wash_condition, color_group, wears_before_wash, current_wear_count)
    values (${idB}, 'B Gömleği', 'ust', 'pamuk', '40', 'koyu', 3, 0) returning id
  `;
  const clothBId = clothB[0].id;
  await asUser(sql, idA);
  const ownListA = await sql`select id from public.clothes where user_id = ${idA}`;
  if (ownListA.some((r) => r.id === clothBId)) throw new Error("A, B'nin kıyafetini kendi listesinde gördü!");
  const familyListA = await sql`select id from public.clothes where user_id = ${idB}`;
  if (!familyListA.some((r) => r.id === clothBId)) throw new Error("A, B'nin kıyafetini aile listesinde göremedi!");

  // 11) Aileden ayrılma: B ayrılınca A'nın kıyafetini göremez
  await asUser(sql, idB);
  await sql`update public.profiles set family_id = null where id = ${idB}`;
  const afterLeave = await sql`select id from public.clothes where id = ${clothId}`;
  if (afterLeave.length !== 0) throw new Error("B ayrıldıktan sonra hâlâ A'nın kıyafetini görebiliyor!");

  console.log("OK: aile RLS akışı uçtan uca çalışıyor (kurma, katılma, ortak sepet, ortak yıkama, yazma koruması, dolap izolasyonu, ayrılma)");
} catch (error) {
  console.error("TEST BAŞARISIZ:", error.message);
  process.exitCode = 1;
} finally {
  if (sql) {
    try {
      await sql`delete from public.clothes where user_id in (select id from auth.users where email like 'aile-%@test.com')`;
      await sql`delete from public.profiles where id in (select id from auth.users where email like 'aile-%@test.com')`;
      await sql`delete from public.families where name = 'Test Ailesi'`;
      await sql`delete from auth.users where email like 'aile-%@test.com'`;
      console.log("Temizlik: test verileri silindi");
    } catch {}
    await sql.end({ timeout: 1 }).catch(() => {});
  }
}
