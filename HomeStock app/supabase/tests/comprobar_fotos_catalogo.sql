-- Solo lectura. Devuelve los productos del catálogo cuya imagen falta en Storage: 0 filas = correcto.
select p.name, p.image_path
from public.catalog_products p
where not exists (select 1 from storage.objects o where o.bucket_id = 'catalog-images' and o.name = p.image_path)
order by p.name;
