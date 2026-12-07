import {load,save,reset as resetStore} from './store.js';
import {BADGES} from './content.js';
export let S=load();
export const persist=()=>save(S);
export const me=()=>S.profiles.find(p=>p.id===S.activeId)||null;
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const $=(s,r=document)=>r.querySelector(s);
export const today=()=>new Date().toISOString().slice(0,10);
export const dayIndex=()=>Math.floor(Date.now()/864e5);
export const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const newProfile=(d)=>({id:'p'+Date.now().toString(36),name:d.name,age:d.age,avatar:d.avatar,interests:d.interests||[],stars:0,badges:[],done:{},favs:[],history:[],minutes:{},art:[],progress:{}});
export function resetAll(){resetStore();S=load();}

// ---------- Router ----------
const routes=[];
export function route(pattern,fn,opts={}){routes.push({re:new RegExp('^'+pattern.replace(/:\w+/g,'([^/]+)')+'$'),fn,opts});}
export const go=h=>{location.hash='#'+h};
let cleanup=null;
export const onLeave=f=>{cleanup=f};
export function render(){
 if(cleanup){try{cleanup()}catch(e){}cleanup=null}
 stopTTS();
 let path=location.hash.slice(1)||'/';
 let m,r;
 for(r of routes){m=path.match(r.re);if(m)break}
 if(!m){path='/home';r=routes.find(x=>x.re.test(path));m=path.match(r.re)}
 if(!S.onboarded&&!r.opts.public){return go('/welcome')}
 if(r.opts.parent&&Date.now()>S.gateUntil){return go('/gate/'+encodeURIComponent(path))}
 const out=r.fn(...m.slice(1).map(decodeURIComponent));
 if(out===undefined)return; // route redirected
 const [html,mount]=Array.isArray(out)?out:[out];
 const el=$('#screen');el.innerHTML=html;el.scrollTop=0;
 el.className=r.opts.theme||'';
 renderNav(r.opts.nav);
 document.body.classList.toggle('large',!!S.parent.settings.largeText);
 if(mount)mount(el);
}
function renderNav(active){
 const n=$('#nav');
 if(!active){n.hidden=true;return}
 const items=[['home','🏠','Home'],['learn','📚','Learn'],['play','🎮','Play'],['library','📖','Library'],['profile','🙂','Profile']];
 n.hidden=false;
 n.innerHTML=items.map(([k,e,l])=>`<a href="#/${k}" class="${k===active?'on':''}" aria-label="${l}"><span>${e}</span>${l}</a>`).join('');
}
// ---------- Delegated actions ----------
const actions={};
export const act=(n,f)=>{actions[n]=f};
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-act]');
 if(a&&actions[a.dataset.act]){actions[a.dataset.act](a.dataset,a,e);return}
 const g=e.target.closest('[data-go]');
 if(g){go(g.dataset.go)}
});
// ---------- Speech (native Android TTS when available, else the browser voice) ----------
const nativeTTS=()=>{try{return window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()?window.Capacitor.registerPlugin('TextToSpeech'):null}catch(e){return null}};
export const ttsAvailable=()=>!!(nativeTTS()||window.speechSynthesis);
export function stopTTS(){const n=nativeTTS();try{n?n.stop():window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}}
export function playTTS(text,rate=.85,pitch=1.1,onend){
 const n=nativeTTS();
 if(n){n.speak({text,lang:'en-US',rate,pitch,volume:1,category:'ambient'}).then(()=>onend&&onend()).catch(()=>onend&&onend());return}
 if(!window.speechSynthesis)return onend&&onend();
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=rate;u.pitch=pitch;if(onend)u.onend=onend;speechSynthesis.speak(u);
}
export function speak(text){if(!S.parent.settings.narration||!ttsAvailable())return;stopTTS();playTTS(text,.85,1.15)}
// ---------- Sound effects (generated, no audio files needed) ----------
let actx;
const SFX={tap:[[700,0,.06,'sine',.05]],pop:[[800,0,.07,'sine',.07]],good:[[659,0,.12,'sine',.1],[880,.11,.2,'sine',.1]],again:[[330,0,.16,'triangle',.08],[294,.15,.22,'triangle',.08]],star:[[523,0,.1,'sine',.1],[659,.1,.1,'sine',.1],[784,.2,.1,'sine',.1],[1047,.3,.35,'sine',.1]]};
export function sfx(name){
 if(!S.parent.settings.sound)return;
 try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();
  const t0=actx.currentTime;
  for(const [f,off,dur,type,vol] of SFX[name]||[]){const o=actx.createOscillator(),g=actx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t0+off);g.gain.linearRampToValueAtTime(vol,t0+off+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+off+dur);o.connect(g);g.connect(actx.destination);o.start(t0+off);o.stop(t0+off+dur+.02)}
 }catch(e){}
}
document.addEventListener('click',e=>{if(e.target.closest('button,a'))sfx('tap')},true);
// ---------- Premium / locks / parent controls ----------
export const isLocked=x=>!!x.premium&&!S.parent.premium;
export const isDisabled=id=>S.parent.disabled.includes(id);
export function open(item,to,id){
 if(id&&isDisabled(id))return toast('A grown-up turned this off for now.');
 if(isLocked(item))return go('/premium');
 go(to);
}
export const lockBadge=x=>x.premium&&!S.parent.premium?'<span class="lock" title="Lila Plus">🔒</span>':(x.premium?'<span class="plus">PLUS</span>':'');
// ---------- Progress & rewards ----------
export function award(id,label,stars=null){
 const p=me();if(!p)return {stars:0,badges:[]};
 const first=!p.done[id];
 const gain=stars??(first?3:1);
 p.done[id]=(p.done[id]||0)+1;
 p.stars+=gain;
 p.history.unshift({id,label,t:Date.now()});p.history=p.history.slice(0,30);
 const nb=BADGES.filter(b=>!p.badges.includes(b.id)&&b.test(p));
 nb.forEach(b=>p.badges.push(b.id));
 persist();
 if(!id.startsWith('challenge-'))setTimeout(()=>window.dispatchEvent(new Event('lila:done')));
 return {stars:gain,badges:nb};
}
export const toggleFav=id=>{const p=me();const i=p.favs.indexOf(id);i>=0?p.favs.splice(i,1):p.favs.push(id);persist();return i<0};
export const isFav=id=>!!me()?.favs.includes(id);
export function toast(msg){
 const t=document.createElement('div');t.className='toast';t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2200);
}
// Gentle celebration modal. opts: {title, sub, res, buttons:[{label,go|act}]}
export function celebrate({title,sub='',res,buttons}){
 const badges=(res?.badges||[]).map(b=>`<div class="newbadge">${b.emoji} New badge: <b>${b.name}</b></div>`).join('');
 const o=$('#overlay');
 o.innerHTML=`<div class="modal" role="dialog" aria-modal="true"><div class="bigstar">⭐</div><h2>${esc(title)}</h2><p>${esc(sub)}</p>
 ${res?`<p class="gain">+${res.stars} ${res.stars===1?'star':'stars'}</p>`:''}${badges}
 <div class="btnrow">${buttons.map(b=>`<button class="btn ${b.alt?'alt':''}" ${b.go?`data-go="${b.go}"`:`data-act="${b.act}"`} data-close="1">${b.label}</button>`).join('')}</div></div>`;
 o.classList.add('show');
 sfx('star');speak(title);
}
export function closeOverlay(){const o=$('#overlay');o.classList.remove('show');o.innerHTML=''}
document.addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeOverlay()},true);
act('close',closeOverlay);
window.addEventListener('hashchange',closeOverlay);

// ---------- Screen time ----------
export function startTimer(){
 setInterval(()=>{
  const p=me();if(!p||document.hidden||!S.onboarded)return;
  if(location.hash.startsWith('#/parent')||location.hash.startsWith('#/gate'))return;
  p.minutes[today()]=(p.minutes[today()]||0)+0.5;persist();
  const lim=S.parent.limit;
  if(lim>0&&p.minutes[today()]>=lim+(S.parent.snooze||0)&&!$('#overlay.show')){
   $('#overlay').innerHTML=`<div class="modal"><div class="bigstar">🌙</div><h2>Great learning today!</h2><p>It's time for a break. See you soon!</p><div class="btnrow"><button class="btn alt" data-go="/gate/${encodeURIComponent('/parent/time')}" data-close="1">Grown-up options</button></div></div>`;
   $('#overlay').classList.add('show');
  }
 },30000);
}
export const minutesToday=p=>Math.round(p.minutes[today()]||0);

// ---------- Shared UI helpers ----------
export const top=(title,back='',right='')=>`<header class="top">${back?`<button class="iconbtn" data-go="${back}" aria-label="Back">‹</button>`:'<span></span>'}<h1>${title}</h1>${right||'<span></span>'}</header>`;
export const stars=n=>`<span class="pill">⭐ ${n}</span>`;
export const bar=(pct)=>`<div class="bar"><i style="width:${Math.min(100,Math.round(pct))}%"></i></div>`;
export const favBtn=id=>`<button class="iconbtn fav" data-act="fav" data-id="${id}" aria-label="Favourite">${isFav(id)?'❤️':'🤍'}</button>`;
act('fav',(d,el)=>{const on=toggleFav(d.id);el.textContent=on?'❤️':'🤍';toast(on?'Saved to favourites':'Removed from favourites')});
// Draw pad used for tracing and colouring. Returns {strokes()}.
export function drawPad(canvas,{color='#8054B6',width=14,onStroke}={}){
 const ctx=canvas.getContext('2d');ctx.lineCap='round';ctx.lineJoin='round';
 const st={color,width,erase:false,strokes:0,drawing:false};
 const pos=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]};
 canvas.style.touchAction='none';
 canvas.addEventListener('pointerdown',e=>{st.drawing=true;canvas.setPointerCapture(e.pointerId);onStroke&&onStroke('start');const [x,y]=pos(e);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.1,y);ctx.strokeStyle=st.erase?'#fff':st.color;ctx.lineWidth=st.width;ctx.stroke()});
 canvas.addEventListener('pointermove',e=>{if(!st.drawing)return;const [x,y]=pos(e);ctx.lineTo(x,y);ctx.strokeStyle=st.erase?'#fff':st.color;ctx.lineWidth=st.width;ctx.stroke()});
 const end=()=>{if(st.drawing){st.drawing=false;st.strokes++;onStroke&&onStroke('end')}};
 canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
 return st;
}
