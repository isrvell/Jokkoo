-- Real image uploads (project images and profile photos).
--
-- 1. A public "media" bucket in Supabase Storage. Anyone can view the
--    images, but each user can only add or delete files inside their own
--    folder (named after their user id): <user id>/projects/... and
--    <user id>/avatar/...
-- 2. The bucket only accepts JPEG, PNG and WebP up to 2 MB. The app shrinks
--    photos on the phone before sending them, so a normal upload is a few
--    hundred KB.
-- 3. projects.images and profiles.avatar_url can only point to the user's
--    own files in that bucket, so nobody can put a stock photo (or someone
--    else's work) on their portfolio again. At most 6 images per project.
--
-- Safe to run more than once.

-- ------------------------------------------------------------------ Bucket
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------- Policies
-- Public URLs work without a select policy because the bucket is public.
-- The select policy below only lets owners see their own files, which
-- Storage needs in order to delete them. Nobody can list other people's files.
drop policy if exists "media: owners read own files" on storage.objects;
create policy "media: owners read own files"
  on storage.objects for select to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "media: owners upload to own folder" on storage.objects;
create policy "media: owners upload to own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "media: owners update own files" on storage.objects;
create policy "media: owners update own files"
  on storage.objects for update to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "media: owners delete own files" on storage.objects;
create policy "media: owners delete own files"
  on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ------------------------------------------------------- URL validation
-- True when url is a public URL of a file that exists in the media bucket
-- under owner's folder. The host is not checked by name (so a custom domain
-- keeps working); the file itself must exist in this project's storage.
create or replace function public.is_own_media_url(url text, owner uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_path text;
begin
  if url is null or owner is null then
    return false;
  end if;
  v_path := substring(url from '^https://[A-Za-z0-9.-]+/storage/v1/object/public/media/([A-Za-z0-9/_.-]+)$');
  if v_path is null or v_path like '%..%' or split_part(v_path, '/', 1) <> owner::text then
    return false;
  end if;
  return exists (
    select 1 from storage.objects o
    where o.bucket_id = 'media' and o.name = v_path
  );
end;
$$;

-- Only answers "does this file exist", which a public bucket shows anyway.
-- The checks below run as the signed-in user, so they need to call it.
revoke all on function public.is_own_media_url(text, uuid) from public, anon;
grant execute on function public.is_own_media_url(text, uuid) to authenticated;

create or replace function public.check_project_images()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_owner uuid;
  v_url text;
begin
  -- Admin tools and the service role are trusted.
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  if tg_op = 'UPDATE' and new.images is not distinct from old.images then
    return new;
  end if;

  new.images := coalesce(new.images, '{}');
  if coalesce(array_length(new.images, 1), 0) > 6 then
    raise exception 'A project can have at most 6 images' using errcode = '22023';
  end if;

  v_owner := case when tg_op = 'UPDATE' then old.creator_id else new.creator_id end;
  foreach v_url in array new.images loop
    if not public.is_own_media_url(v_url, v_owner) then
      raise exception 'Project images must be uploaded by the project owner' using errcode = '22023';
    end if;
  end loop;
  return new;
end;
$$;

drop trigger if exists projects_check_images on public.projects;
create trigger projects_check_images
  before insert or update of images on public.projects
  for each row execute function public.check_project_images();

create or replace function public.check_profile_avatar()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_owner uuid;
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  if tg_op = 'UPDATE' and new.avatar_url is not distinct from old.avatar_url then
    return new;
  end if;

  new.avatar_url := coalesce(new.avatar_url, '');
  if new.avatar_url = '' then
    return new;
  end if;

  v_owner := case when tg_op = 'UPDATE' then old.id else new.id end;
  if not public.is_own_media_url(new.avatar_url, v_owner) then
    raise exception 'Profile photos must be uploaded by the profile owner' using errcode = '22023';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_check_avatar on public.profiles;
create trigger profiles_check_avatar
  before insert or update of avatar_url on public.profiles
  for each row execute function public.check_profile_avatar();
