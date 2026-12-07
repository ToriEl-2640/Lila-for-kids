// Builds a Playwright script that serves the app from memory and screenshots key screens.
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..'));
const files={};const walk=d=>{for(const f of fs.readdirSync(d)){const p=path.join(d,f);if(['tests','node_modules','README.md','.git','.github','resources','apk','www'].includes(f))continue;if(fs.statSync(p).isDirectory())walk(p);else if(!p.endsWith('.png'))files['/'+path.relative('.',p)]=fs.readFileSync(p,'utf8')}};walk('.');
const seed={onboarded:true,activeId:'p1',draft:{},gateUntil:Date.now()+9e5,profiles:[{id:'p1',name:'Ada',age:'3-4',avatar:'lila',interests:['animals','art'],stars:14,badges:['explorer','alphabet'],done:{'letter-A':1,'letter-B':1,'topic-animals':1,'game-memory':1},favs:['story-turtle'],history:[{id:'letter-E',label:'Letter E',t:Date.now()}],minutes:{},art:[],progress:{}}],parent:{premium:false,limit:0,snooze:0,disabled:[],blockVideos:true,saveArt:true,settings:{sound:true,narration:true,captions:true,largeText:false,notifications:false,language:'English'}}};
const list=process.argv.slice(2).map(a=>a.split('='));
fs.writeFileSync('/projects/sandbox/.kiro/artifacts/screenshots/shots.js',`async (page)=>{
const files=${JSON.stringify(files)};const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webmanifest':'application/json'};
await page.context().route('http://lila.test/**',r=>{let u=r.request().url().replace('http://lila.test','').split('?')[0].split('#')[0];if(u==='/')u='/index.html';const b=files[u];if(b===undefined)return r.fulfill({status:404,body:'nf'});r.fulfill({status:200,contentType:T[u.slice(u.lastIndexOf('.'))]||'text/plain',body:b})});
const errs=[];page.on('pageerror',e=>errs.push(String(e)));await page.setViewportSize({width:390,height:800});
await page.goto('http://lila.test/index.html#/welcome');
await page.evaluate(s=>localStorage.setItem('lila.state.v1',JSON.stringify(s)),${JSON.stringify(seed)});await page.reload();
for(const [n,h] of ${JSON.stringify(list)}){await page.evaluate(h=>{location.hash='#'+h},h);await page.waitForTimeout(450);await page.screenshot({path:'/projects/sandbox/.kiro/artifacts/screenshots/'+n+'.png'})}
return {errs};}`);
