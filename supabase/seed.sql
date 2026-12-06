insert into public.categories (slug, title, description, sort_order, is_published)
values
  ('arac-ve-ulasim', 'Araç ve Ulaşım', 'Araç sahipliği ve ulaşım maliyetleri.', 1, true),
  ('ev-ve-yasam', 'Ev ve Yaşam', 'Ev kurma ve günlük yaşam maliyetleri.', 2, true),
  ('seyahat', 'Seyahat', 'Tatil ve seyahat bütçeleri.', 3, true),
  ('alisveris', 'Alışveriş', 'Alışveriş ve cihaz maliyetleri.', 4, true),
  ('ozel-gunler', 'Özel Günler', 'Düğün ve özel gün bütçeleri.', 5, true),
  ('egitim-ve-kariyer', 'Eğitim ve Kariyer', 'Eğitim ve kariyer maliyetleri.', 6, true),
  ('hobiler-ve-projeler', 'Hobiler ve Projeler', 'Hobi ve proje başlangıç bütçeleri.', 7, true)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  sort_order = excluded.sort_order,
  is_published = excluded.is_published;

insert into public.calculators (category_id, slug, title, description, status)
values
  ((select id from public.categories where slug = 'arac-ve-ulasim'), 'arac-sahipligi', 'Araba sahipliği maliyeti', 'Bir arabanın aylık ve yıllık toplam masrafı.', 'published'),
  ((select id from public.categories where slug = 'arac-ve-ulasim'), 'yakit-maliyeti', 'Yakıt maliyeti', 'Yolculuk ve kilometre başı yakıt gideri.', 'published'),
  ((select id from public.categories where slug = 'arac-ve-ulasim'), 'elektrikli-mi-benzinli-mi', 'Elektrikli mi, benzinli mi?', 'Elektrikli ve benzinli araçların toplam maliyet karşılaştırması.', 'published'),
  ((select id from public.categories where slug = 'ev-ve-yasam'), 'tek-basina-yasam', 'Tek başına yaşamanın maliyeti', 'Aylık yaşam bütçesi.', 'published'),
  ((select id from public.categories where slug = 'ev-ve-yasam'), 'ev-kurma', 'Ev kurma maliyeti', 'Eşya ve ev kurma bütçesi.', 'published'),
  ((select id from public.categories where slug = 'ev-ve-yasam'), 'elektrik-faturasi', 'Elektrik faturası', 'Tahmini elektrik faturası.', 'published'),
  ((select id from public.categories where slug = 'ev-ve-yasam'), 'dogalgaz-maliyeti', 'Doğalgaz maliyeti', 'Tahmini yıllık ve aylık doğalgaz maliyeti.', 'published'),
  ((select id from public.categories where slug = 'seyahat'), 'tatil-maliyeti', 'Tatil maliyeti', 'Ulaşım, konaklama ve tatil harcamaları.', 'published'),
  ((select id from public.categories where slug = 'ozel-gunler'), 'dugun-maliyeti', 'Düğün maliyeti', 'Düğün giderlerinin tahmini toplamı.', 'published'),
  ((select id from public.categories where slug = 'egitim-ve-kariyer'), 'ehliyet-maliyeti', 'Ehliyet maliyeti', 'Ehliyet kursu, sınav ve belge giderleri.', 'published')
on conflict (slug) do update set
  category_id = excluded.category_id,
  title = excluded.title,
  description = excluded.description,
  status = excluded.status;

insert into public.price_sources (name, source_type, is_published)
select 'KaçaPatlar? örnek demo verisi', 'demo', true
where not exists (
  select 1 from public.price_sources where name = 'KaçaPatlar? örnek demo verisi'
);

insert into public.price_data (
  calculator_id, price_type, value, unit, city, source_id, source_name, source_url,
  valid_from, verification_status, is_demo, is_published, notes
)
select calculator.id, demo.price_type, demo.value, demo.unit, demo.city, source.id,
  source.name, null, current_date, 'unverified', true, true,
  'Yalnızca şema ve arayüz geliştirme amaçlı örnek; gerçek/güncel fiyat değildir.'
from (values
  ('yakit-maliyeti', 'fuel_gasoline', 48.00::numeric, '₺/L', null::text),
  ('elektrik-faturasi', 'electricity_unit', 3.25::numeric, '₺/kWh', null::text),
  ('dogalgaz-maliyeti', 'natural_gas_unit', 8.50::numeric, '₺/m³', null::text)
) as demo(calculator_slug, price_type, value, unit, city)
cross join public.price_sources as source
join public.calculators as calculator on calculator.slug = demo.calculator_slug
where source.name = 'KaçaPatlar? örnek demo verisi'
  and not exists (
    select 1 from public.price_data existing
    where existing.price_type = demo.price_type and existing.is_demo
  );
