// Ambientes gerais de uso da espécie. Não definem ocorrência local nem probabilidades.
// A sincronização das 55 fichas com data/habitat-catalog-pilot.json é testada.
// As mamangavas também visitam cultivos de maracujá (referências na documentação).
globalThis.EmaeAmbientes=(()=>{
 'use strict'
 // Identificador estável, nome curto em cada idioma e desenho em 24 × 24.
 const types={
  forest:['Florestas','Forests','M12 21v-7m-5 3a5 5 0 0 1-1-10 6 6 0 0 1 12 0 5 5 0 0 1-1 10H7Zm5-3-3-3m3 3 3-4'],
  forest_edge:['Bordas de mata','Forest edges','M8 21v-8M5 16a4 4 0 0 1-1-7 4 4 0 0 1 8 0 4 4 0 0 1-1 7H5Zm12 5c0-5 2-8 4-9m-4 9-3-5M2 21h20'],
  gallery_forest:['Matas de galeria','Gallery forests','M6 15V9m12 6V9M2 11l4-9 4 9H2Zm12 0 4-9 4 9h-8ZM12 15c7 2-7 4 0 7M2 16h5m10 0h5'],
  savanna:['Savanas','Savannas','M11 21v-7l-4-4m4 4 6-5M4 11a3 3 0 0 1 1-6c4-4 8-4 12 0 6-1 7 6 2 6H4ZM2 21h20m-5 0 3-5'],
  open_grassland:['Campos abertos','Open grasslands','M2 21h20M6 21c0-6-2-9-4-11m9 11C11 11 8 7 6 5m6 16c0-8 2-15 6-18m-1 18c0-4 2-8 5-10'],
  wet_grassland:['Campos inundáveis','Flooded grasslands','M3 17q3-2 6 0t6 0 6 0M3 21h18M8 13 4 6m7 7L10 2m4 11 2-10m1 10 4-6'],
  wetland:['Áreas úmidas','Wetlands','M2 17q3-2 6 0t7 0 7 0M4 21q3-2 6 0t7 0M8 16V7m0 5-5-4m11 7V9m0 5 6-6M7 3h2v4H7zm6 2h2v4h-2z'],
  freshwater_open:['Rios, lagos e lagoas','Rivers, lakes and ponds','M2 6q3-3 7 0t7 0 6 0M2 12q3-3 7 0t7 0 6 0M2 18q3-3 7 0t7 0 6 0'],
  freshwater_margin:['Margens de água doce','Freshwater margins','M2 10h7c7 0 4 5 13 5M6 10 3 5m4 5 2-7M2 15q2-2 5 0t5 0M2 20q2-2 5 0t5 0 6 0'],
  shrubland:['Arbustais','Shrublands','M3 20h18M8 17c-9-1-6-10 0-8 0-8 10-8 9 1 6-2 7 7 0 7H8Zm4 3v-7m0 4-4-4m4 4 4-4'],
  rocky_outcrop:['Afloramentos rochosos','Rocky outcrops','m2 20 7-16 5 10 3-5 5 11H2Zm5-11 3 2 2-1m-1 10 3-6'],
  coastal_dunes:['Dunas costeiras','Coastal dunes','M2 15Q10 3 18 11l4 4M8 12q4 5 14 3M2 20q3-2 7 0t7 0 6 0M15 4h6M3 6h5'],
  modified_landscape:['Áreas modificadas','Modified landscapes','M3 21V8l6-5 6 5v13M9 21v-8m6 8h6V11h-6M2 21h20'],
  cropland:['Cultivos','Cropland','M12 21V10M4 5c0 6 2 9 8 9 0-6-2-9-8-9Zm8 6c0-6 2-9 8-9 0 6-2 9-8 9ZM2 21q10-6 20 0']
 }
 const records={
  'Tapirus terrestris':['forest','wetland','freshwater_margin'],
  'Pteronura brasiliensis':['freshwater_open','freshwater_margin'],
  'Hydropsalis torquata':['open_grassland','forest_edge','savanna'],
  'Aphantochroa cirrochloris':['forest','forest_edge'],
  'Thalurania furcata':['forest','forest_edge'],
  'Alouatta guariba clamitans':['forest'],
  'Hydrochoerus hydrochaeris':['wet_grassland','wetland','freshwater_margin'],
  'Caracara plancus':['open_grassland','savanna','shrubland'],
  'Monodelphis domestica':['savanna','forest','gallery_forest','rocky_outcrop','wet_grassland'],
  'Blastocerus dichotomus':['wet_grassland','wetland'],
  'Lutreolina crassicaudata':['open_grassland','wet_grassland','savanna','gallery_forest'],
  'Caluromys philander':['forest'],
  'Monodelphis dimidiata':['open_grassland','shrubland','wetland'],
  'Rhea americana':['open_grassland','savanna','wet_grassland','shrubland'],
  'Galictis cuja':['open_grassland','savanna','shrubland','forest'],
  'Didelphis marsupialis':['forest','gallery_forest','modified_landscape'],
  'Didelphis albiventris':['open_grassland','savanna','shrubland','forest','wetland'],
  'Leopardus geoffroyi':['open_grassland','savanna','shrubland','forest','wet_grassland','wetland'],
  'Leopardus wiedii':['forest'],
  'Busarellus nigricollis':['wetland','freshwater_open','forest'],
  'Buteo brachyurus':['forest','forest_edge','open_grassland'],
  'Leptodon cayanensis':['forest','forest_edge'],
  'Geranospiza caerulescens':['forest','savanna','shrubland','wetland'],
  'Buteogallus urubitinga':['forest_edge','gallery_forest','wetland','freshwater_margin','freshwater_open'],
  'Lycalopex gymnocercus':['open_grassland','shrubland','forest'],
  'Caiman yacare':['freshwater_open','wetland','wet_grassland'],
  'Herpailurus yagouaroundi':['forest','savanna','shrubland','wetland'],
  'Leopardus pardalis':['forest','savanna','shrubland','wetland'],
  'Conepatus semistriatus':['open_grassland','forest','shrubland'],
  'Boa constrictor':['forest','forest_edge','open_grassland','shrubland','savanna','freshwater_margin'],
  'Chrysocyon brachyurus':['open_grassland','savanna','shrubland','forest_edge','wetland','freshwater_margin'],
  'Sapajus cay':['forest','gallery_forest'],
  'Dendrocygna autumnalis':['wetland','freshwater_open'],
  'Spatula platalea':['wetland','freshwater_open'],
  'Spatula versicolor':['wetland','freshwater_open','wet_grassland'],
  'Callonetta leucophrys':['wetland','freshwater_open','forest'],
  'Oxyura vittata':['wetland','freshwater_open'],
  'Kerodon rupestris':['rocky_outcrop'],
  'Panthera onca':['forest','wetland','shrubland'],
  'Galea spixii':['shrubland','rocky_outcrop','modified_landscape'],
  'Puma concolor':['forest','open_grassland','shrubland','wetland'],
  'Thrichomys inermis':[],
  'Nasua nasua':['forest','gallery_forest','forest_edge','shrubland'],
  'Phaethornis eurynome':['forest'],
  'Akodon paranaensis':['forest','open_grassland','shrubland'],
  'Euryzygomatomys spinosus':['forest','open_grassland'],
  'Wiedomys pyrrhorhinos':['shrubland'],
  'Akodon azarae':['open_grassland','shrubland','wet_grassland','gallery_forest'],
  'Callithrix jacchus':['forest','forest_edge','shrubland','modified_landscape'],
  'Callithrix penicillata':['forest','gallery_forest'],
  'Sylvilagus brasiliensis':[],
  'Dasypus novemcinctus':['forest','shrubland','open_grassland','savanna','freshwater_margin'],
  'Ramphastos toco':['savanna','gallery_forest','forest_edge','forest'],
  'Ctenomys flamarioni':['coastal_dunes'],
  'Conepatus chinga':['open_grassland','shrubland','rocky_outcrop'],
  'Xylocopa frontalis':['cropland'],
  'Xylocopa grisescens':['cropland']
 }
 const normalize=name=>String(name||'').trim().toLowerCase().replace(/\s+/g,' ').replace(/^anas (platalea|versicolor)$/,'spatula $1')
 const index=new Map(Object.entries(records).map(([name,ids])=>[normalize(name),Object.freeze(ids)]))
 const empty=Object.freeze([])
 const get=name=>index.get(normalize(name))||empty
 const label=(key,en=false)=>types[key][en?1:0]
 function names(name,en=false){return get(name).map(key=>label(key,en)).join(' · ')}
 function options(cards,en=false){
  const active=new Set(cards.flatMap(card=>get(card.scientific_name)))
  return [...active].map(key=>[key,label(key,en)]).sort((a,b)=>a[1].localeCompare(b[1],en?'en':'pt-BR'))
 }
 function icon(h,key){
  return h('svg',{key,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.9,
   strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:types[key][2]}))
 }
 function badge(h,name,en=false){
  const ids=get(name)
  if(!ids.length)return null
  const title=(en?'Habitats · ':'Ambientes · ')+names(name,en)
  return h('span',{className:'ea-habitats',role:'img',title,'aria-label':title},
   ids.slice(0,3).map(key=>icon(h,key)),ids.length>3&&h('b',null,'+'+(ids.length-3)))
 }
 function list(h,name,en=false){
  const ids=get(name)
  if(!ids.length)return index.has(normalize(name))?(en?'Under review':'Em revisão'):null
  return h('span',{className:'ea-habitat-list'},ids.map(key=>
    h('span',{key},icon(h,key),label(key,en))))
 }
 return Object.freeze({get,names,options,badge,list})
})()
