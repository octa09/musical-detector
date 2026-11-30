-- Detector de notas: tabla y archivos privados por usuario.
-- Cópialo completo en Supabase → SQL Editor → New query → Run.

-- Canciones guardadas (cada fila pertenece a un usuario)
create table if not exists public.canciones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nombre text not null,
  ruta text not null,
  duracion real,
  notas jsonb,
  letra jsonb,
  creado timestamptz not null default now()
);
alter table public.canciones enable row level security;

-- Cada persona solo ve, crea, cambia y borra lo suyo
drop policy if exists "ver mis canciones" on public.canciones;
drop policy if exists "crear mis canciones" on public.canciones;
drop policy if exists "editar mis canciones" on public.canciones;
drop policy if exists "borrar mis canciones" on public.canciones;
create policy "ver mis canciones" on public.canciones for select to authenticated using (auth.uid() = user_id);
create policy "crear mis canciones" on public.canciones for insert to authenticated with check (auth.uid() = user_id);
create policy "editar mis canciones" on public.canciones for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "borrar mis canciones" on public.canciones for delete to authenticated using (auth.uid() = user_id);

-- Carpeta privada de archivos (máximo 50 MB por archivo)
insert into storage.buckets (id, name, public, file_size_limit)
values ('canciones', 'canciones', false, 52428800)
on conflict (id) do nothing;

-- Cada persona solo accede a su propia carpeta: canciones/<su id>/...
drop policy if exists "leer mis archivos" on storage.objects;
drop policy if exists "subir mis archivos" on storage.objects;
drop policy if exists "borrar mis archivos" on storage.objects;
create policy "leer mis archivos" on storage.objects for select to authenticated
  using (bucket_id = 'canciones' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "subir mis archivos" on storage.objects for insert to authenticated
  with check (bucket_id = 'canciones' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "borrar mis archivos" on storage.objects for delete to authenticated
  using (bucket_id = 'canciones' and (storage.foldername(name))[1] = auth.uid()::text);
