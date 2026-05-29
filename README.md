# JAGWARI Luxury Fashion Store

Statik açılabilen lüks erkek giyim mağazası web sitesi ve Supabase'e hazır admin paneli.
Vitrin t-shirt, ayakkabı, gömlek ve aksesuar koleksiyonları için hazırlandı.

## Kullanım

`index.html` dosyasını tarayıcıda açın. Supabase bilgileri girilmediyse admin panel demo modda çalışır ve ürünleri tarayıcı `localStorage` alanına kaydeder.

## Supabase

`app.js` içinde şu alanları doldurun:

```js
const SUPABASE_URL = "https://PROJECT_ID.supabase.co";
const SUPABASE_ANON_KEY = "PUBLIC_ANON_KEY";
```

`products` tablosu:

```sql
create table products (
  id text primary key,
  name text not null,
  category text not null,
  price text not null,
  image text not null,
  description text,
  created_at timestamptz default now()
);
```

Demo panel herkese açık olduğu için canlı projede Supabase Auth ve Row Level Security politikaları ekleyin.
