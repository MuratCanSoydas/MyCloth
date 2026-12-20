// Supabase şemasını (tablolar + RLS + RPC fonksiyonları + storage bucket)
// kuran tek seferlik kurulum script'i. Çalıştırmak için:
//   node scripts/supabase-setup.mjs
// DB şifresini .env dosyasındaki SUPABASE_DB_PASSWORD alanından okur.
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
if (!dbPassword) {
  console.error("HATA: .env icinde SUPABASE_DB_PASSWORD yok");
  process.exit(1);
}

// Proje ref'i URL'den cikarilir: https://<ref>.supabase.co -> db.<ref>.supabase.co
const projectRef = env.EXPO_PUBLIC_SUPABASE_URL.match(/https:\/\/(.+)\.supabase\.co/)?.[1];
if (!projectRef) {
  console.error("HATA: EXPO_PUBLIC_SUPABASE_URL gecersiz");
  process.exit(1);
}

const dbPasswordEncoded = encodeURIComponent(dbPassword);

// Yeni Supabase projelerinde dogrudan baglanti (db.<ref>.supabase.co) yalnizca
// IPv6 uzerinden cozulebiliyor; IPv4 icin Session Pooler kullaniliyor.
// Pooler yonlendirme kullanici adindaki proje ref'ine gore yapildigindan
// bolgeyi tahmin etmek yeterli — ilk baglantiyi kabul eden bolge kullanilir.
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
    const client = postgres(candidate.url, { ssl: "require", connect_timeout: 8, max: 1 });
    try {
      await client`select 1`;
      console.log(`Baglanti basarili: ${candidate.label}`);
      return client;
    } catch (error) {
      console.log(`Denendi (${candidate.label}): ${error.message.split("\n")[0]}`);
      await client.end({ timeout: 1 }).catch(() => {});
    }
  }
  return null;
}

const sql = await pickConnection();
if (!sql) {
  console.error("HATA: Hicbir baglanti yontemi calisamadi");
  process.exit(1);
}

const SCHEMA_SQL = `
create table if not exists public.clothes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  image_uri text,
  category text not null,
  fabric_type text not null,
  wash_condition text not null,
  color_group text not null,
  wears_before_wash integer not null default 3,
  current_wear_count integer not null default 0,
  -- Sepetten geçici olarak çıkarılmış (ertelenmiş) kıyafetler. Sayaç sıfırlanmaz;
  -- kullanıcı istediğinde tekrar sepete alabilir.
  deferred boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.outfit_items (
  outfit_id uuid not null references public.outfits(id) on delete cascade,
  cloth_id uuid not null references public.clothes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (outfit_id, cloth_id)
);

create table if not exists public.daily_wears (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  wear_date date not null,
  cloth_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  unique (user_id, wear_date)
);

-- Aile (hane) tablosu: aynı evde yaşayan kullanıcıların ortak çamaşır sepeti.
create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  join_code text not null unique,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Profiller: auth.users'taki ad/fotoğraf bilgisinin uygulama tarafında
-- sorgulanabilir kopyası. family_id doluysa kullanıcı o ailenin üyesidir.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  avatar_url text,
  family_id uuid references public.families(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists clothes_user_idx on public.clothes(user_id);
create index if not exists outfits_user_idx on public.outfits(user_id);
create index if not exists outfit_items_user_idx on public.outfit_items(user_id);
create index if not exists daily_wears_user_idx on public.daily_wears(user_id);
create index if not exists profiles_family_idx on public.profiles(family_id);

-- Ekleme yapilirsa user_id otomatik olarak giris yapmis kullaniciya ayarlansin
alter table public.clothes alter column user_id set default auth.uid();
alter table public.outfits alter column user_id set default auth.uid();
alter table public.outfit_items alter column user_id set default auth.uid();
alter table public.daily_wears alter column user_id set default auth.uid();

alter table public.clothes enable row level security;
alter table public.outfits enable row level security;
alter table public.outfit_items enable row level security;
alter table public.daily_wears enable row level security;
alter table public.families enable row level security;
alter table public.profiles enable row level security;

-- Aile üyeliği yardımcı fonksiyonları (security definer: RLS'siz okur,
-- böylece profiles politikasında sonsuz özyineleme oluşmaz).
create or replace function public.my_family_id()
returns uuid language sql stable security definer as $$
  select family_id from public.profiles where id = auth.uid();
$$;

create or replace function public.user_family_id(p_user_id uuid)
returns uuid language sql stable security definer as $$
  select family_id from public.profiles where id = p_user_id;
$$;

-- auth.uid() kullanıcısı, p_user_id kullanıcısıyla aynı ailede mi?
create or replace function public.is_family_member_of(p_user_id uuid)
returns boolean language sql stable security definer as $$
  select public.my_family_id() is not null
     and public.my_family_id() = public.user_family_id(p_user_id);
$$;

drop policy if exists clothes_owner_all on public.clothes;
create policy clothes_owner_all on public.clothes
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Aile üyeleri birbirinin kıyafetlerini OKUYABİLİR (ortak çamaşır sepeti için).
-- Yazma (ekleme/güncelleme/silme) yalnızca sahibine aittir.
-- Aile üyeliği kontrolü security definer fonksiyonlarla yapılır (RLS'siz okur,
-- böylece profiles politikasında sonsuz özyineleme oluşmaz).
drop policy if exists clothes_family_select on public.clothes;
create policy clothes_family_select on public.clothes
  for select to authenticated
  using (public.is_family_member_of(user_id));

drop policy if exists outfits_owner_all on public.outfits;
create policy outfits_owner_all on public.outfits
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists outfit_items_owner_all on public.outfit_items;
create policy outfit_items_owner_all on public.outfit_items
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists daily_wears_owner_all on public.daily_wears;
create policy daily_wears_owner_all on public.daily_wears
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- families: üyeler okuyabilir, kuran kişi yönetir.
drop policy if exists families_member_select on public.families;
create policy families_member_select on public.families
  for select to authenticated
  using (public.my_family_id() = families.id);

-- Kuran kişi, üyelik bağlanmadan önce de (insert sonrası select) ailesini görebilir.
-- Bu olmadan createFamily'deki insert().select() RLS yüzünden boş döner ve
-- "Aile oluşturulamadı" hatası alınır.
drop policy if exists families_creator_select on public.families;
create policy families_creator_select on public.families
  for select to authenticated
  using (created_by = auth.uid());

drop policy if exists families_creator_insert on public.families;
create policy families_creator_insert on public.families
  for insert to authenticated
  with check (created_by = auth.uid());

drop policy if exists families_creator_update on public.families;
create policy families_creator_update on public.families
  for update to authenticated
  using (created_by = auth.uid())
  with check (created_by = auth.uid());

drop policy if exists families_creator_delete on public.families;
create policy families_creator_delete on public.families
  for delete to authenticated
  using (created_by = auth.uid());

-- profiles: kullanıcı kendi satırını yönetir, aile üyeleri birbirini okuyabilir.
drop policy if exists profiles_self_all on public.profiles;
create policy profiles_self_all on public.profiles
  for all to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists profiles_family_select on public.profiles;
create policy profiles_family_select on public.profiles
  for select to authenticated
  using (family_id is not null and family_id = public.my_family_id());

-- Aileye katılma: kodla aile bulunur ve kullanıcının profili o aileye bağlanır.
-- security definer (RLS'yi aşar) çünkü kullanıcı henüz o ailenin üyesi değil.
create or replace function public.join_family(p_code text)
returns uuid language plpgsql security definer as $$
declare
  v_family_id uuid;
begin
  select id into v_family_id from public.families where upper(join_code) = upper(p_code);
  if v_family_id is null then
    raise exception 'Aile bulunamadı';
  end if;
  update public.profiles set family_id = v_family_id where id = auth.uid();
  return v_family_id;
end;
$$;

-- Hesap silme: kullanıcı kendi auth.users satırını siler. Tüm ilişkili veriler
-- (kıyafetler, kombinler, giyim geçmişi, profil) on delete cascade ile temizlenir.
-- security definer: normal kullanıcı auth.users'a erişemez.
create or replace function public.delete_my_account()
returns void language plpgsql security definer as $$
begin
  delete from auth.users where id = auth.uid();
end;
$$;

-- Giyim sayacı RPC'leri. security definer: RLS'yi aşar ama WHERE koşulu
-- yalnızca sahibin veya aile üyesinin kıyafetlerini güncellemeye izin verir.
create or replace function public.increment_wear_count(p_ids uuid[])
returns void language plpgsql security definer as $$
begin
  update public.clothes
  set current_wear_count = current_wear_count + 1
  where id = any(p_ids)
    and (user_id = auth.uid() or public.is_family_member_of(user_id));
end;
$$;

create or replace function public.reset_wear_count(p_ids uuid[])
returns void language plpgsql security definer as $$
begin
  update public.clothes
  set current_wear_count = 0
  where id = any(p_ids)
    and (user_id = auth.uid() or public.is_family_member_of(user_id));
end;
$$;

create or replace function public.decrement_wear_count(p_ids uuid[])
returns void language plpgsql security definer as $$
begin
  update public.clothes
  set current_wear_count = greatest(current_wear_count - 1, 0)
  where id = any(p_ids)
    and (user_id = auth.uid() or public.is_family_member_of(user_id));
end;
$$;

insert into storage.buckets (id, name, public)
values ('clothes', 'clothes', true)
on conflict (id) do nothing;

drop policy if exists "mycloth clothes folder" on storage.objects;
create policy "mycloth clothes folder" on storage.objects
  for all to authenticated
  using (bucket_id = 'clothes' and auth.uid()::text = (storage.foldername(name))[1])
  with check (bucket_id = 'clothes' and auth.uid()::text = (storage.foldername(name))[1]);
`;

try {
  await sql.unsafe(SCHEMA_SQL);
  console.log("OK: supabase semasi kuruldu (tablolar + RLS + rpc + storage bucket)");
  await sql.end();
} catch (error) {
  console.error("HATA:", error.message);
  await sql.end().catch(() => {});
  process.exit(1);
}
