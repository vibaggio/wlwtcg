-- R54. Uma única carteira: profiles.soft_currency e currency_ledger.
create schema wl_trilhas;
revoke all on schema wl_trilhas from public,anon,authenticated;
grant usage on schema wl_trilhas to authenticated;

create table wl_trilhas.acessorios (
  jogador uuid not null references public.profiles(id) on delete cascade,
  item text not null check(item in ('capa','rec','tenda','macro','tele')),
  comprado_em timestamptz not null default now(),
  primary key(jogador,item)
);
create table wl_trilhas.compras (
  jogador uuid not null references public.profiles(id) on delete cascade,
  pedido uuid not null,
  item text not null,
  custo integer not null check(custo>0),
  criado_em timestamptz not null default now(),
  primary key(jogador,pedido), unique(jogador,item)
);
-- Uma única saída corrente. Nenhum arquivo, coordenada ou informação de login é armazenado.
create table wl_trilhas.campo (
  jogador uuid primary key references public.profiles(id) on delete cascade,
  saida uuid not null, inicio timestamptz not null, trilha text not null,
  mochila jsonb not null, visor jsonb, fotos jsonb not null default '{}',
  publicada uuid, valor int
);
create table wl_trilhas.revista (
  jogador uuid not null references public.profiles(id) on delete cascade,
  semana date not null, especie text not null, vaga int not null check(vaga between 1 and 5),
  saida uuid not null, resumo text not null, publicado_em timestamptz not null default now(),
  primary key(jogador,semana,especie), unique(jogador,semana,vaga),
  unique(jogador,saida), unique(jogador,resumo)
);
alter table wl_trilhas.acessorios enable row level security;
alter table wl_trilhas.compras enable row level security;
alter table wl_trilhas.campo enable row level security;
alter table wl_trilhas.revista enable row level security;
create policy acesso_apenas_pela_funcao on wl_trilhas.acessorios for all to anon,authenticated using(false) with check(false);
create policy acesso_apenas_pela_funcao on wl_trilhas.compras for all to anon,authenticated using(false) with check(false);
create policy acesso_apenas_pela_funcao on wl_trilhas.campo for all to anon,authenticated using(false) with check(false);
create policy acesso_apenas_pela_funcao on wl_trilhas.revista for all to anon,authenticated using(false) with check(false);
revoke all on all tables in schema wl_trilhas from public,anon,authenticated;

create function wl_trilhas.wallet(p_profile uuid,p_action text,p_item text,p_request uuid,p_data jsonb)
returns jsonb language plpgsql security definer set search_path='' as $wl$
declare
  u uuid:=auth.uid(); t timestamptz; segunda date; saldo bigint; custo int; acesso jsonb;
  mostrar bool; comprar bool; itens text[]; recibo text; novo uuid; extra jsonb:='{}';
  pago int:=0; lista text[]; c wl_trilhas.campo%rowtype; foto jsonb;
  rota text:=p_data->>'trail'; bag jsonb:=p_data->'bag'; especie text:=p_data->>'species';
  catalogo constant jsonb:='{"river":["ariranha","bacurau-tesoura","beija-flor-tesoura-verde","capivara","carcara","cervo-do-pantanal","cuica-de-cauda-grossa","ema","furao-pequeno","gamba-de-orelha-branca","gato-maracaja","gaviao-belo","gaviao-de-cauda-curta","gaviao-gato","gaviao-pernilongo","gaviao-preto","jacare-do-pantanal","jaguarundi","jaguatirica","jiboia","macaco-prego-de-papo-amarelo","marreca-cabocla","marreca-colhereira","marreca-cricri","marreca-de-coleira","marreca-rabo-de-espinho","onca-pintada","puma","quati-de-cauda-anelada","tapiti","tatu-galinha","tucano-toco"],"forest":["ariranha","bacurau-tesoura","beija-flor-tesoura-verde","capivara","carcara","cervo-do-pantanal","cuica-de-cauda-grossa","ema","furao-pequeno","gamba-de-orelha-branca","gato-maracaja","gaviao-belo","gaviao-de-cauda-curta","gaviao-gato","gaviao-pernilongo","gaviao-preto","jacare-do-pantanal","jaguarundi","jaguatirica","jiboia","macaco-prego-de-papo-amarelo","marreca-cabocla","marreca-colhereira","marreca-cricri","marreca-de-coleira","marreca-rabo-de-espinho","onca-pintada","puma","quati-de-cauda-anelada","tapiti","tatu-galinha","tucano-toco"],"canopy":["anta","ariranha","beija-flor-tesoura-verde","capivara","cervo-do-pantanal","cuica-lanosa","gamba-comum","gato-maracaja","gaviao-belo","gaviao-de-cauda-curta","gaviao-gato","gaviao-pernilongo","gaviao-preto","jacare-do-pantanal","jaguarundi","jaguatirica","jaritataca","jiboia","marreca-cabocla","onca-pintada","puma","quati-de-cauda-anelada","tapiti","tatu-galinha"],"atlantic":["anta","beija-flor-cinza","beija-flor-tesoura-verde","bugio-ruivo","capivara","carcara","cuica-lanosa","furao-pequeno","gamba-comum","gamba-de-orelha-branca","gato-maracaja","gaviao-belo","gaviao-de-cauda-curta","gaviao-gato","gaviao-pernilongo","gaviao-preto","jaguarundi","jaguatirica","jaritataca","jiboia","marreca-cabocla","marreca-de-coleira","onca-pintada","puma","quati-de-cauda-anelada","rabo-branco-de-garganta-rajada","rato-de-chao","rato-de-espinho","sagui-de-tufos-branco","sagui-de-tufos-pretos","tapiti","tatu-galinha"],"savanna":["anta","bacurau-tesoura","beija-flor-cinza","beija-flor-tesoura-verde","capivara","carcara","catita","cervo-do-pantanal","ema","furao-pequeno","gamba-comum","gamba-de-orelha-branca","gato-maracaja","gaviao-belo","gaviao-de-cauda-curta","gaviao-gato","gaviao-pernilongo","gaviao-preto","jacare-do-pantanal","jaguarundi","jaguatirica","jaritataca","jiboia","lobo-guara","macaco-prego-de-papo-amarelo","marreca-cabocla","onca-pintada","puma","quati-de-cauda-anelada","rato-de-espinho","sagui-de-tufos-pretos","tapiti","tatu-galinha","tucano-toco"],"scrub":["bacurau-tesoura","beija-flor-cinza","carcara","catita","gamba-comum","gamba-de-orelha-branca","gaviao-preto","jaguarundi","jaguatirica","jaritataca","jiboia","marreca-cabocla","moco","prea","puma","punare","rato-de-fava","sagui-de-tufos-branco","sagui-de-tufos-pretos","tapiti","tatu-galinha"],"grassland":["bacurau-tesoura","capivara","carcara","cuica-de-cauda-grossa","cuica-marrom","ema","furao-pequeno","gamba-de-orelha-branca","gato-do-mato-grande","graxaim-do-campo","lobo-guara","marreca-colhereira","marreca-cricri","marreca-de-coleira","marreca-rabo-de-espinho","puma","rato-do-mato","tatu-galinha","tuco-tuco-das-dunas","zorrilho"]}';
  precos constant jsonb:='{"tripod":5,"monopod":5,"binoculars":5,"capa":75,"rec":100,"tenda":125,"macro":150,"tele":200}';
  pesos constant jsonb:='{"tripod":3,"monopod":2,"binoculars":2,"capa":1,"rec":1,"tenda":0,"macro":2,"tele":3,"guia":2}';
begin
  if u is null or p_profile is distinct from u or not coalesce(public.pack_purchase_eligible(),false) then
    raise exception 'session'; end if;
  if p_action is null or p_data is null or jsonb_typeof(p_data)<>'object' or octet_length(p_data::text)>1024 then
    raise exception 'invalid'; end if;
  perform pg_advisory_xact_lock(hashtextextended('expedition:'||u::text,0));
  if exists(select from public.expedition_runs where player_id=u and revealed_at is null) then raise exception 'outing'; end if;
  if p_action in ('buy','publish') then
    select soft_currency into strict saldo from public.profiles where id=u for update;
  else
    select soft_currency into strict saldo from public.profiles where id=u;
  end if;
  t:=clock_timestamp();
  segunda:=date_trunc('week',t at time zone 'America/Sao_Paulo')::date;
  acesso:=public.app_my_access();
  mostrar:=coalesce((acesso->>'show_purchases')::bool,false);
  comprar:=mostrar and coalesce((acesso->>'allow_purchases')::bool,false) and coalesce(public.app_child_allowed('allow_purchases'),false);
  itens:=array(select item from public.expedition_equipment where player_id=u
    union select item from wl_trilhas.acessorios where jogador=u order by 1);
  lista:=array(select rr.especie from wl_trilhas.revista rr where jogador=u and semana=segunda order by vaga);
  if p_action='buy' then
    custo:=(precos->>p_item)::int;
    if custo is null or p_request is null or p_data->'price' is distinct from to_jsonb(custo) then raise exception 'quote'; end if;
    select item into recibo from wl_trilhas.compras where jogador=u and pedido=p_request;
    if recibo is not null and recibo<>p_item then raise exception 'request'; end if;
    if not p_item=any(itens) then
      if not comprar then raise exception 'restricted'; end if;
      if saldo<custo then raise exception 'funds'; end if;
      if p_data->'balance' is distinct from to_jsonb(saldo) then raise exception 'quote'; end if;
      if p_item in ('tripod','monopod','binoculars') then
        perform public.app_timed_expedition('buy',null,null,p_item);
        if not exists(select from public.expedition_equipment where player_id=u and item=p_item) or
           (select soft_currency from public.profiles where id=u) is distinct from saldo-custo then raise exception 'quote'; end if;
      else
        update public.profiles set soft_currency=soft_currency-custo where id=u and soft_currency>=custo;
        if not found then raise exception 'funds'; end if;
        insert into wl_trilhas.acessorios(jogador,item) values(u,p_item);
        insert into public.currency_ledger(user_id,amount,reason) values(u,-custo,'trilhas:'||p_item);
      end if;
      insert into wl_trilhas.compras(jogador,pedido,item,custo) values(u,p_request,p_item,custo);
      itens:=array_append(itens,p_item);
      saldo:=saldo-custo;
    end if;
  elsif p_action='start' then
    if not coalesce(catalogo ? rota,false) or jsonb_typeof(bag) is distinct from 'array' then raise exception 'invalid'; end if;
    if jsonb_array_length(bag)<>(select count(distinct k) from jsonb_array_elements_text(bag) b(k))
      or exists(select from jsonb_array_elements_text(bag) b(k) where not (pesos ? k and (k='guia' or k=any(itens))))
      or (select sum((pesos->>k)::int) from jsonb_array_elements_text(bag) b(k))>6 then raise exception 'gear'; end if;
    novo:=gen_random_uuid();
    insert into wl_trilhas.campo(jogador,saida,inicio,trilha,mochila) values(u,novo,t,rota,bag)
    on conflict(jogador) do update set saida=excluded.saida,inicio=excluded.inicio,trilha=excluded.trilha,
      mochila=excluded.mochila,visor=null,fotos='{}',publicada=null,valor=null;
    return jsonb_build_object('run',novo);
  elsif p_action in ('sight','capture','publish') then
    select * into c from wl_trilhas.campo where jogador=u and saida=p_request for update;
    if not found or (c.publicada is not null and p_action<>'publish') then raise exception 'expired'; end if;
    if p_action<>'publish' and t>c.inicio+interval '190 seconds' then raise exception 'expired'; end if;
    if p_action='sight' then
      if not coalesce((catalogo->c.trilha) ? especie,false) or not coalesce((p_data->>'subject')~'^[0-9]{1,5}$',false)
        or coalesce((p_data->>'kit') in ('basic','tripod','monopod','binoculars') and
           (p_data->>'kit'='basic' or c.mochila ? (p_data->>'kit')),false) is not true then raise exception 'invalid'; end if;
      novo:=gen_random_uuid();
      update wl_trilhas.campo set visor=jsonb_build_object('ticket',novo,'species',especie,'subject',p_data->>'subject','at',t) where jogador=u;
      return jsonb_build_object('ticket',novo);
    elsif p_action='capture' then
      if c.visor is null or p_data->>'ticket' is distinct from c.visor->>'ticket' or
         t>(c.visor->>'at')::timestamptz+interval '60 seconds' or
         not coalesce((p_data->>'digest')~'^[a-f0-9]{64}$',false) or
         not coalesce((p_data->>'score')~'^(100|[1-9][0-9]?)$',false) or
         not coalesce((p_data->>'ms')~'^[0-9]{1,6}$',false) or (p_data->>'ms')::int>180000 or
         abs(extract(epoch from (t-c.inicio))*1000-(p_data->>'ms')::int)>10000 or
         (select count(*) from jsonb_object_keys(c.fotos))>=64 then raise exception 'invalid'; end if;
      novo:=gen_random_uuid();
      update wl_trilhas.campo set fotos=c.fotos||jsonb_build_object(novo::text,
        jsonb_build_object('species',c.visor->>'species','digest',p_data->>'digest')),visor=null where jogador=u;
      return jsonb_build_object('photo',novo);
    end if;
    foto:=c.fotos->(p_data->>'photo');
    if foto is null or t>c.inicio+interval '15 minutes' or segunda<>date_trunc('week',c.inicio at time zone 'America/Sao_Paulo')::date then
      raise exception 'expired'; end if;
    if c.publicada is not null then
      if c.publicada::text<>p_data->>'photo' then raise exception 'used'; end if;
      pago:=c.valor;
    else
      especie:=foto->>'species';
      if not especie=any(lista) and cardinality(lista)<5 then
        insert into wl_trilhas.revista(jogador,semana,especie,vaga,saida,resumo)
          values(u,segunda,especie,cardinality(lista)+1,c.saida,foto->>'digest') on conflict do nothing;
        if found then
          pago:=5;
          update public.profiles set soft_currency=soft_currency+pago where id=u returning soft_currency into saldo;
          insert into public.currency_ledger(user_id,amount,reason) values(u,pago,'trilhas:revista');
          lista:=array_append(lista,especie);
        end if;
      end if;
      update wl_trilhas.campo set publicada=(p_data->>'photo')::uuid,valor=pago where jogador=u;
    end if;
    extra:=jsonb_build_object('award',pago);
  elsif p_action<>'status' then raise exception 'invalid';
  end if;
  return extra||jsonb_build_object('balance',saldo,'owned',itens,'paid',lista,'showShop',mostrar,
    'canBuy',comprar,'prices',precos,'week',segunda);
end $wl$;

create function public.app_trilhas_wallet(p_profile uuid,p_action text default 'status',p_item text default null,
  p_request uuid default null,p_data jsonb default '{}')
returns jsonb language sql security invoker set search_path='' as $wl$
  select wl_trilhas.wallet(p_profile,p_action,p_item,p_request,p_data);
$wl$;
revoke execute on function wl_trilhas.wallet(uuid,text,text,uuid,jsonb) from public,anon,authenticated;
revoke execute on function public.app_trilhas_wallet(uuid,text,text,uuid,jsonb) from public,anon,authenticated;
grant execute on function wl_trilhas.wallet(uuid,text,text,uuid,jsonb) to authenticated;
grant execute on function public.app_trilhas_wallet(uuid,text,text,uuid,jsonb) to authenticated;
notify pgrst, 'reload schema';
