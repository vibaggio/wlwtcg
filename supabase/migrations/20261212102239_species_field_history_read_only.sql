create function wl_journal_private.read_species_field_history(p_offset integer,p_limit integer)
returns jsonb language plpgsql stable security definer set search_path='' as $fn$
declare uid uuid:=auth.uid(); result jsonb;
begin
 if uid is null or not exists(select 1 from public.profiles where id=uid and nda_accepted_at is not null) then raise exception 'Acesso indisponivel' using errcode='42501'; end if;
 if p_offset is null or p_offset<0 or p_offset>10000 or p_limit is null or p_limit<1 or p_limit>50 then raise exception 'Filtro invalido' using errcode='22023'; end if;
 with photos as (
 select r.species_key as sid,r.field_day as day,r.trail
 from public.expedition_runs r where r.player_id=uid and r.revealed_at is not null and r.success is true and r.card_id is not null
 union all
 select c.species_id,l.field_day,l.trail from public.expedition_log l left join public.card_instances c on c.id=l.card_id
 where l.player_id=uid and l.card_id is not null
 ), mapped as (
 select p.sid,p.day,case p.trail when 'river' then 'Pantanal' when 'forest' then 'Pantanal' when 'canopy' then 'Amazônia' when 'atlantic' then 'Mata Atlântica' when 'savanna' then 'Cerrado' when 'scrub' then 'Caatinga' when 'grassland' then 'Pampa' end as biome,s.id as known
 from photos p left join public.species s on s.id=p.sid
 ), grouped as (
 select m.sid,s.common_name,s.scientific_name,count(*) as photographs,min(m.day) as first_day,max(m.day) as last_day,
 coalesce(array_agg(distinct m.biome order by m.biome) filter(where m.biome is not null),array[]::text[]) as biomes,
 exists(select 1 from public.album_entries a where a.user_id=uid and a.species_id=m.sid and a.deposited_card is not null) as in_album
 from mapped m join public.species s on s.id=m.sid group by m.sid,s.common_name,s.scientific_name
 ), page as (
 select * from grouped order by last_day desc,sid offset p_offset limit p_limit
 )
 select jsonb_build_object('total',(select count(*) from grouped),'unresolved',(select count(*) from mapped where known is null),'items',coalesce((select jsonb_agg(jsonb_build_object('species_id',sid,'common_name',common_name,'scientific_name',scientific_name,'photographs',photographs,'first_day',first_day,'last_day',last_day,'biomes',biomes,'in_album',in_album) order by last_day desc,sid) from page),'[]'::jsonb)) into result;
 return result;
end $fn$;
revoke all on function wl_journal_private.read_species_field_history(integer,integer) from public,anon,authenticated,service_role;
grant execute on function wl_journal_private.read_species_field_history(integer,integer) to authenticated;
create function public.app_species_field_history(p_offset integer default 0,p_limit integer default 20)
returns jsonb language sql stable security invoker set search_path='' as $fn$
 select wl_journal_private.read_species_field_history(p_offset,p_limit)
$fn$;
revoke all on function public.app_species_field_history(integer,integer) from public,anon,authenticated,service_role;
grant execute on function public.app_species_field_history(integer,integer) to authenticated;
