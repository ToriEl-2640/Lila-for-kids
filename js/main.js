import {award,S,persist,me,route,go,act,render,esc,top,speak,toast,bar,stars,newProfile,startTimer,isLocked,isDisabled,open,lockBadge,dayIndex,today,minutesToday} from './core.js';
import {AGES,INTERESTS,TOPICS,LETTERS,LETTER_WORDS,CHALLENGES,FRIENDS,WORLDS,STORIES} from './content.js';
import {char,avatar,KINDS,EMOJI_AVATARS} from './art.js';
import './learn.js';import './play.js';import './library.js';import './me.js';import './parent.js';

// ---------- Onboarding ----------
route('/',()=>{
 setTimeout(()=>{if(location.hash===''||location.hash==='#/')go(S.onboarded?'/home':'/welcome')},1400);
 return `<section class="splash">${char('lila',170,'wave')}<div class="bunnyside">${char('bunny',90)}</div>
 <img class="logoimg" src="assets/logo.svg" alt="Lila"><p class="sub">Your Little Learning Buddy</p><p class="slogan">Learn • Play • Grow Together!</p><div class="loader"><i></i></div></section>`;
},{public:true});

route('/welcome',()=>{
 S.draft={};
 return `<section class="welcome"><img class="logoimg sm" src="assets/logo.svg" alt="Lila">${char('lila',190,'wave')}
 <h1>Welcome to Lila!</h1><p>Let's discover something wonderful today.</p>
 <button class="btn big" data-go="/age">Get Started →</button>
 ${S.profiles.length?`<button class="btn ghost" data-go="/home">Back to my learners</button>`:''}
 <p class="fine">Parents: Lila keeps all data on this device. <a href="#/privacy">Privacy</a> · <a href="#/terms">Terms</a></p></section>`;
},{public:true});

route('/age',()=>[`${top('How old is your little learner?','/welcome')}<div class="stack">
 <p class="hint">We'll personalise the experience.</p>
 ${AGES.map(a=>`<button class="agecard ${S.draft.age===a.id?'sel':''}" data-act="pickAge" data-id="${a.id}"><span class="agee">${a.emoji}</span><b>${a.label}</b><small>${a.sub}</small></button>`).join('')}
 <p class="hint" id="agenote">${AGES.find(a=>a.id===S.draft.age)?.guide||''}</p>
 <button class="btn big" data-act="ageNext">Next</button></div>`],{public:true});
act('pickAge',d=>{S.draft.age=d.id;render()});
act('ageNext',()=>S.draft.age?go('/profile-new'):toast('Please choose an age group'));

route('/profile-new',()=>{
 if(!S.draft.age)return go('/age');
 const sel=S.draft.avatar||'lila';
 return [`${top("Let's create a profile!",'/age')}<div class="stack">
 <p class="hint">Choose an avatar and add a name or nickname.</p>
 <div class="avgrid">${[...KINDS.filter(k=>k!=='bunny'),'bunny',...EMOJI_AVATARS].map(a=>`<button class="avopt ${a===sel?'sel':''}" data-act="pickAv" data-id="${a}" aria-label="Avatar ${a}">${avatar(a,58)}</button>`).join('')}</div>
 <label class="field">Name or nickname<input id="nm" maxlength="20" placeholder="Little Learner" autocomplete="off" value="${esc(S.draft.name||'')}"></label>
 <label class="check"><input type="checkbox" id="consent"> <span>I am the parent or guardian and I agree to the <a href="#/privacy">Privacy Policy</a> and <a href="#/terms">Terms</a>. Lila saves progress only on this device.</span></label>
 <p class="err" id="err"></p>
 <button class="btn big" data-act="profNext">Next</button></div>`,el=>{el.querySelector('#nm').addEventListener('input',e=>S.draft.name=e.target.value)}];
},{public:true});
act('pickAv',d=>{S.draft.avatar=d.id;S.draft.name=document.querySelector('#nm')?.value||S.draft.name;render()});
act('profNext',()=>{
 const name=document.querySelector('#nm').value.trim(),err=document.querySelector('#err');
 if(!name){err.textContent='Please enter a name or nickname.';return}
 if(!/^[\p{L}\p{N} '\-]{1,20}$/u.test(name)){err.textContent='Use letters and numbers only.';return}
 if(!document.querySelector('#consent').checked){err.textContent='A parent or guardian needs to agree first.';return}
 S.draft.name=name;S.draft.avatar=S.draft.avatar||'lila';go('/interests');
});

route('/interests',()=>{
 if(!S.draft.name)return go('/profile-new');
 const sel=S.draft.interests||[];
 return `${top('What do you love?','/profile-new')}<div class="stack"><p class="hint">Pick as many as you like (optional).</p>
 <div class="chips">${INTERESTS.map(([k,e,l])=>`<button class="chip ${sel.includes(k)?'sel':''}" data-act="pickInt" data-id="${k}"><span>${e}</span>${l}</button>`).join('')}</div>
 <button class="btn big" data-act="intNext">Next</button></div>`;
},{public:true});
act('pickInt',d=>{const a=S.draft.interests=S.draft.interests||[];const i=a.indexOf(d.id);i>=0?a.splice(i,1):a.push(d.id);render()});
act('intNext',()=>go('/ready'));

route('/ready',()=>{
 if(!S.draft.name)return go('/welcome');
 const d=S.draft,age=AGES.find(a=>a.id===d.age);
 return `<section class="welcome"><h1>Your little learning world is ready!</h1>
 <div class="profcard party">🎉 🎈 🎊<br>${avatar(d.avatar||'lila',110)}<h2>${esc(d.name)}</h2><p>${age.label}</p><p>${(d.interests||[]).map(k=>INTERESTS.find(i=>i[0]===k)[1]).join(' ')||'🌈'}</p></div>
 <button class="btn big" data-act="finish">Let's Explore!</button></section>`;
},{public:true});
act('finish',()=>{
 const p=newProfile({name:S.draft.name,age:S.draft.age,avatar:S.draft.avatar||'lila',interests:S.draft.interests});
 S.profiles.push(p);S.activeId=p.id;S.onboarded=true;S.draft={};persist();go('/building');
});

route('/building',()=>[`<section class="welcome"><h1>Getting your learning world ready</h1>
 <ul class="steps"><li id="s1">Saving your profile</li><li id="s2">Choosing activities for you</li><li id="s3">Waking up Lila and Bunny</li></ul><div class="loader wide"><i></i></div></section>`,el=>{
 ['s1','s2','s3'].forEach((id,i)=>setTimeout(()=>{const e=el.querySelector('#'+id);e&&e.classList.add('ok')},500+i*600));
 setTimeout(()=>{if(location.hash==='#/building')go('/home')},2600);
}]);

// ---------- Home ----------
const greet=()=>{const h=new Date().getHours();return h<12?'Good morning':h<18?'Hello':'Good evening'};
route('/home',()=>{
 const p=me(),age=AGES.findIndex(a=>a.id===p.age),L=LETTERS[dayIndex()%26],[le,lw]=LETTER_WORDS[L];
 const ch=CHALLENGES[dayIndex()%CHALLENGES.length],chDone=p.done['challenge-'+today()];
 const recent=p.history.slice(0,3);
 const rec=TOPICS.filter(t=>t.minAge<=age&&!isDisabled(t.id)).sort((a,b)=>score(b,p)-score(a,p)).slice(0,4);
 const cats=[['abc','🔤','ABC & Words','/letters','#B99AE8'],['num','🔢','Numbers','/numbers','#FFB39A'],['ani','🦁','Animals & Nature','/topic/animals','#CDE8C5'],['col','🌈','Colours','/topic/colours','#FFE7A3'],['shp','🔷','Shapes','/topic/shapes','#A9DDF5'],['opp','↕️','Opposites','/topic/opposites','#FFE0D2'],['hab','🧼','Good Habits','/topic/habits','#CDE8C5'],['sci','🔬','Science','/topic/science','#A9DDF5']];
 return `<div class="home">
 <header class="homehead"><img class="logoimg tiny" src="assets/logo.svg" alt="Lila"><div><b>${greet()}, ${esc(p.name)}!</b><br><small>What shall we explore today?</small></div>
  <button class="iconbtn" data-go="/profile" aria-label="Profile">${avatar(p.avatar,44)}</button>
  <button class="iconbtn" data-go="/gate/${encodeURIComponent('/parent')}" aria-label="Parent area">🔒</button></header>
 ${age<=1?`<p class="note">👨‍👩‍👧 Parent-led mode: ${AGES[age].guide}</p>`:''}
 <div class="hero"><div><small>Today's Adventure</small><h2>Let's learn the letter ${L}!</h2><p>${lw} starts with ${L}. About 3 minutes.</p>
  <button class="btn" data-go="/letter/${L}">Play →</button></div><div class="heroart"><div class="bigletter">${L}</div><div class="heroemoji">${le}</div></div></div>
 ${recent.length?`<h3>Continue learning</h3><div class="hscroll">${recent.map(r=>`<div class="mini">${esc(r.label)}</div>`).join('')}</div>`:''}
 <h3>Recommended for you</h3><div class="hscroll">${rec.map(t=>`<button class="mini topic" data-act="openTopic" data-id="${t.id}"><span>${t.emoji}</span>${t.title}${lockBadge(t)}</button>`).join('')}</div>
 <h3>Explore our world</h3><div class="catgrid">${cats.map(c=>`<button class="cat" style="background:${c[4]}" data-act="openTopic" data-to="${c[3]}" data-id="${c[0]==='sci'?'science':''}"><span>${c[1]}</span>${c[2]}</button>`).join('')}</div>
 <h3>Friends' adventures</h3><div class="hscroll">${FRIENDS.map(f=>`<button class="friend" data-go="/world/${f.world}">${char(f.id,70)}<b>${f.name}</b><small>${f.tag}</small></button>`).join('')}</div>
 <h3>Daily challenge</h3><button class="challenge ${chDone?'done':''}" data-act="challenge" data-to="${ch.to}"><span>${ch.e}</span><div><b>${ch.t}</b><small>${chDone?'Done today! 🎉':'Tap to play'}</small></div></button>
 <h3>Rewards</h3><button class="rewards" data-go="/rewards"><span>⭐ ${p.stars} stars</span><span>${p.badges.length?'🏅 '+p.badges.length+' badges':'Earn your first badge!'}</span><span>${Object.keys(p.done).length} done</span></button>
 </div>`;
},{nav:'home'});
const score=(t,p)=>{const m={animals:['animals','nature'],weather:['nature'],food:['nature'],science:['nature'],colours:['art'],shapes:['art','games']};return (m[t.id]||[]).filter(k=>p.interests.includes(k)).length};
act('openTopic',d=>{
 if(d.to&&!d.id)return go(d.to);
 const t=TOPICS.find(x=>x.id===d.id);
 if(d.to&&t&&isLocked(t))return go('/premium');
 if(d.to)return go(d.to);
 open(t,'/topic/'+t.id,t.id);
});
act('challenge',d=>{const p=me();if(!p.done['challenge-'+today()]){sessionStorage.setItem('lila.challenge',today())}go(d.to)});

// Mark the daily challenge when the destination activity completes
window.addEventListener('lila:done',()=>{
 const p=me();if(!p||sessionStorage.getItem('lila.challenge')!==today())return;
 if(!p.done['challenge-'+today()]){award('challenge-'+today(),'Daily challenge',2)}
 sessionStorage.removeItem('lila.challenge');
});

startTimer();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
window.addEventListener('hashchange',render);
if(!location.hash)location.hash='#/';else render();
