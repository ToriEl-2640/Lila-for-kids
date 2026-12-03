// Headless smoke test: renders every route with a stubbed DOM and reports runtime errors.
// Run: node tests/smoke.mjs   (uses a temp copy of js/ with "type":"module")
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),tmp=path.join(here,'.tmp');
fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp);
for(const f of fs.readdirSync(path.join(here,'../js')))fs.copyFileSync(path.join(here,'../js',f),path.join(tmp,f));
fs.writeFileSync(path.join(tmp,'package.json'),'{"type":"module"}');

let html='';
const mk=()=>new Proxy(function(){},{get(t,k){if(k==='innerHTML')return html;if(k==='classList')return {add(){},remove(){},toggle(){},contains(){return false}};if(k===Symbol.toPrimitive)return()=>'';if(k==='dataset')return {};if(k==='style')return {};return mk()},set(t,k,v){if(k==='innerHTML')html=v;return true},apply(){return mk()}});
const store={};
globalThis.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]};
globalThis.sessionStorage={getItem(){return null},setItem(){},removeItem(){}};
globalThis.window=globalThis;globalThis.addEventListener=()=>{};globalThis.dispatchEvent=()=>{};globalThis.Event=class{};
globalThis.document={querySelector:()=>mk(),addEventListener(){},body:{classList:{toggle(){}},appendChild(){}},createElement:()=>mk(),hidden:false};
globalThis.location={hash:'',protocol:'file:'};globalThis.confirm=()=>true;globalThis.setInterval=()=>0;globalThis.setTimeout=()=>0;
Object.defineProperty(globalThis,'navigator',{value:{},configurable:true});
const U=f=>pathToFileURL(path.join(tmp,f)).href;
await import(U('main.js'));
const core=await import(U('core.js'));
const {S,render,newProfile}=core;
const errs=[];
const visit=h=>{location.hash='#'+h;html='';try{render()}catch(e){errs.push(h+' => '+e.stack.split('\n').slice(0,3).join(' | '))}return html||''};
for(const r of ['/','/welcome','/age','/help','/about','/privacy','/terms','/building'])visit(r);
S.draft={age:'3-4',name:'Ada',avatar:'kito',interests:['animals']};
for(const r of ['/profile-new','/interests','/ready'])visit(r);
S.profiles.push(newProfile({name:'Ada',age:'3-4',avatar:'kito',interests:['animals','art']}));S.activeId=S.profiles[0].id;S.onboarded=true;S.gateUntil=Date.now()+1e6;
const routes=['/home','/learn','/topic/animals','/topic/science','/quiz/animals','/letters','/letter/A','/letter/Z','/numbers','/number/1','/number/20','/play','/game/memory','/game/quiz','/game/odd','/game/sort','/game/splash','/game/puzzle','/library/stories','/library/audio','/library/songs','/library/videos','/library/saved','/story/turtle','/story/rainy','/audio/turtle','/song/hello','/video/v-abc','/video/zzz','/profile','/progress','/favorites','/rewards','/badges','/friends','/world/garden','/world/nature','/world/lab','/world/music','/world/story','/premium','/gate/%2Fparent','/parent','/parent/reports','/parent/time','/parent/content','/parent/plus','/parent/profiles','/settings','/nope'];
const empty=[];
for(const prem of [false,true]){S.parent.premium=prem;for(const r of routes){const h=visit(r);if(h.length<30)empty.push((prem?'Plus ':'Free ')+r)}}
// rewards logic
{const p=core.me();const r1=core.award('letter-A','Letter A');const r2=core.award('letter-A','Letter A');
 if(r1.stars!==3||r2.stars!==1)errs.push('star award wrong '+r1.stars+','+r2.stars);
 core.award('letter-B','B');core.award('topic-animals','Animals');
 if(!p.badges.includes('explorer'))errs.push('explorer badge missing');
 if(!p.badges.includes('nature'))errs.push('nature badge missing');
 if(p.stars!==3+1+3+3)errs.push('stars total '+p.stars);
 if(core.toggleFav('story-turtle')!==true||!core.isFav('story-turtle'))errs.push('fav failed');
 const persisted=JSON.parse(store['lila.state.v1']);if(persisted.profiles[0].stars!==p.stars)errs.push('not persisted');}
// content integrity
const {TOPICS,STORIES,SONGS}=await import(U('content.js'));
for(const t of TOPICS){if(t.items.length<3)errs.push('topic too small '+t.id);for(const i of t.items)if(!i.e||!i.t)errs.push('bad item in '+t.id)}
console.log(errs.length?'ERRORS:\n'+errs.join('\n'):'NO RUNTIME ERRORS');
console.log('Routes with little/no HTML (redirects expected for locked/placeholder):',empty.join(', ')||'none');
console.log('topics',TOPICS.length,'(premium',TOPICS.filter(t=>t.premium).length+')','stories',STORIES.length,'songs',SONGS.length);
fs.rmSync(tmp,{recursive:true,force:true});
