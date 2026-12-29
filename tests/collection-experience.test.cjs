'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const app=read('app.min.js'),field=read('field-journal.js'),notebook=read('field-notebook.js'),css=read('app-experience.css'),albumCss=read('field-journal.css'),html=read('index.html');
const main=app.slice(app.indexOf('function Main('),app.indexOf('function AuthCallback('));
const home=app.slice(app.indexOf('function HomeTab('),app.indexOf('async function encyclopediaCatalog()'));
const species=app.slice(app.indexOf('function SpeciesTab('),app.indexOf('function QuizTab('));
const cardFace=app.slice(app.indexOf('function CardFace('),app.indexOf('function CardBack('));
const cardModal=app.slice(app.indexOf('function CardModal('),app.indexOf('function Auth('));
const collection=notebook.slice(notebook.indexOf('function NotebookCollection('),notebook.indexOf('function notebookDetails('));
const album=field.slice(field.indexOf('function FieldAlbums('),field.indexOf('function calculateAlbumGoal('));
test('collection, album, encyclopedia and notebook scripts parse',()=>{
 for(const source of [app,field,notebook])new vm.Script(source);
});
test('the personal collection uses the existing card and the same specimen IDs',()=>{
 assert.match(main,/NotebookCollection,\{onPrepare:prepareDeck,client:db,userId:e\.user\.id,lang:t,key:e\.user\.id\}/);
 assert.match(main,/React\.createElement\(HomeTab/);
 assert.match(home,/React\.createElement\(Card,\{key:c\.card_id,c,manage:!0/);
 assert.match(home,/wl-collection-hero/);
 assert.match(home,/wl-collection-progress/);
 assert.match(home,/missingSpecies=Math\.max\(0,totalSpecies-ownedSpecies\)/);
 assert.match(home,/wl-collection-explore/);
 assert.match(home,/wl-collection-goal/);
 assert.match(home,/wl-collection-cards/);
 assert.match(home,/wl-collection-filters/);
 assert.match(home,/wl-rarity-legend/);
 assert.match(home,/activeFilterCount/);
 assert.doesNotMatch(home,/app_create_card|app_duplicate_card|\.insert\(|\.update\(|\.delete\(/);
});
test('Super Trunfo and Equilíbrio share the specimen and modal context',()=>{
 assert.match(collection,/lang='pt'/);
 assert.doesNotMatch(collection,/app_field_notebook|app_field_duel/);
 assert.match(collection,/localStorage\.setItem\(storageKey,next\)/);
 assert.match(collection,/equilibrio:true,lang/);
 assert.match(collection,/EmaeAcervo\.Shelf/);
 assert.match(cardFace,/EmaeAcervo\.stats\(e,i\)/);
 assert.match(notebook,/EmaeAcervo\.details\(card,view.lang\)/);
 assert.match(collection,/mode==='campo'&&globalThis.EmaeAcervo/);
 assert.match(cardFace,/React\.useContext\(NotebookView\)/);
 assert.doesNotMatch(cardFace,/notebookStats/);
 assert.match(cardModal,/React\.useContext\(NotebookView\)/);
 assert.match(cardModal,/notebookDetails\(notebookView,e\)/);
 assert.match(notebook,/function notebookDetails\(view,card\)/);
});
test('the sticker album keeps the existing deposit and replacement contracts',()=>{
 assert.match(album,/goalReadAll\("album_entries","species_id,biome,deposited_card"/);
 assert.match(album,/db\.rpc\("app_visit_stickers"/);
 const confirmation=read('emae/confirmacao-album-ra03.js');
 assert.match(confirmation,/client\.rpc\('app_paste_card',\{p_card:id\}/);
 assert.match(confirmation,/client\.rpc\('app_replace_album_card',\{p_card:id,p_previous:previous\}/);
 assert.doesNotMatch(confirmation,/\.insert\(|\.update\(|\.delete\(/);
 assert.match(album,/wl-album-hero/);
 assert.match(album,/wl-album-progress/);
 assert.match(album,/wl-album-grid/);
 assert.match(album,/data-state/);
 assert.doesNotMatch(album,/\.insert\(|\.update\(|\.delete\(/);
});
test('the species guide presents credited photos, sourced ecology and conservation separately from game rarity',()=>{
 const detail=read('emae/enciclopedia-ra04.js');
 assert.match(species,/EmaeEnciclopedia\.Detail/);
 assert.match(detail,/list=row\.photos/);
 assert.match(detail,/item\.credit/);
 assert.match(detail,/fieldNotebookEcologyProfileForCard\(row\)/);
 assert.match(detail,/row\.conservation_status/);
 assert.match(detail,/A raridade da carta não indica o risco de extinção da espécie/);
 assert.match(detail,/wl-species-science/);
 assert.doesNotMatch(detail,/\.insert\(|\.update\(|\.delete\(/);
 assert.match(species,/wl-species-filters/);
 assert.match(species,/type:"search"/);
 assert.doesNotMatch(species,/\.insert\(|\.update\(|\.delete\(/);
});
test('visual hierarchy and mobile breakpoints are scoped to collection, album and species',()=>{
 for(const token of ['wl-collection-hero','wl-collection-view','wl-collection-cards','wl-species-list','wl-species-thumb','wl-species-science'])assert.ok(css.includes(token),token);
 for(const token of ['wl-album-hero','wl-album-grid','wl-album-progress'])assert.ok(albumCss.includes(token),token);
 assert.match(css,/@media\(max-width:760px\)/);
 assert.match(css,/@media\(max-width:520px\)/);
 assert.match(albumCss,/@media\(max-width:360px\)/);
});
test('cache versions point to the new collection experience',()=>{
 for(const token of ['emae/enciclopedia-ra04.js?v=1','emae/enciclopedia-ra04.css?v=1','field-journal.css?v=naturalist-journey-1','field-notebook.css?v=collection-experience-1','app-experience.css?v=5-shop-experience-1','field-journal.js?v=naturalist-journey-1','field-notebook.js?v=ra01a2-collection-experience-1','app.min.js?v=ra01a2-collection-experience-1'])assert.ok(html.includes(token),token);
});

test('forest hero labels keep readable foreground and versioned CSS',()=>{
 assert.ok(css.includes('.revista-shell .revista-page :is(.wl-collection-hero,.wl-album-hero) .wl-eyebrow{color:#f0ffef}'));
 assert.ok(html.includes('app-experience.css?v=5-shop-experience-1'));
});
