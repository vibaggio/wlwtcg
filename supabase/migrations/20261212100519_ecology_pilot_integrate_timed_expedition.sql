do $migration$
declare definition text; original text := $old$select s.id,s.common_name into species_key,animal from public.species s
   left join public.conservation_spawn_weights w on w.status=s.conservation_status
   where (lower(s.primary_biome)=lower(route->>'biome') or exists(select from public.species_biomes b where b.species_id=s.id and lower(b.biome)=lower(route->>'biome')))
   and exists(select from public.photos p where p.species_id=s.id and p.status='aprovada')
   order by power(random(),1.0/coalesce(nullif(w.weight,0),1)) desc limit 1;$old$; replacement text := $new$if coalesce((select alpha from wl_journal_private.ecology_pilot_config where singleton),0)>0 then
   select w.species_key,w.species_name into species_key,animal
   from wl_journal_private.ecology_pilot_weights(p_trail,route->>'biome',(select alpha from wl_journal_private.ecology_pilot_config where singleton)) w
   order by power(random(),1.0/w.effective_weight) desc limit 1;
   else
   select s.id,s.common_name into species_key,animal from public.species s
   left join public.conservation_spawn_weights w on w.status=s.conservation_status
   where (lower(s.primary_biome)=lower(route->>'biome') or exists(select from public.species_biomes b where b.species_id=s.id and lower(b.biome)=lower(route->>'biome')))
   and exists(select from public.photos p where p.species_id=s.id and p.status='aprovada')
   order by power(random(),1.0/coalesce(nullif(w.weight,0),1)) desc limit 1;
   end if;$new$;
begin
 select pg_get_functiondef('public.app_timed_expedition(text,uuid,text,text)'::regprocedure) into strict definition;
 if (length(definition)-length(replace(definition,original,'')))/length(original) <> 1 then raise exception 'Unexpected expedition definition; refusing to patch'; end if;
 execute replace(definition,original,replacement);
end $migration$;
