import {S,me,route,go,act,esc,top,toast,bar,persist,render,today,minutesToday,resetAll,newProfile} from './core.js';
import {AGES,TOPICS,STORIES,SONGS,VIDEOS,BADGES} from './content.js';
import {avatar,char} from './art.js';
import {progressStats} from './me.js';

// ----- Parent gate (simple arithmetic question, not guessable by a young child) -----
route('/gate/:next',next=>{
 const a=6+(Math.random()*4|0),b=6+(Math.random()*4|0),ans=a*b;
 return [`${top('For grown-ups','/home')}<div class="stack center"><div class="placeholder"><div>🔒</div><h2>Grown-ups only</h2><p>Please answer to continue:</p><h2>${a} × ${b} = ?</h2>
 <input id="ga" type="number" inputmode="numeric" class="gate" autocomplete="off"><p class="err" id="ge"></p><button class="btn" id="gb">Continue</button></div></div>`,el=>{
  const go_=()=>{if(+el.querySelector('#ga').value===ans){S.gateUntil=Date.now()+5*60000;persist();go(next.startsWith('/')?next:'/parent')}else{el.querySelector('#ge').textContent='Not quite. Try again.';el.querySelector('#ga').value=''}};
  el.querySelector('#gb').onclick=go_;el.querySelector('#ga').addEventListener('keydown',e=>e.key==='Enter'&&go_());
 }];
},{public:true});

const ptop=(t,back='/parent')=>`<header class="top parent">${`<button class="iconbtn" data-go="${back}" aria-label="Back">‹</button>`}<h1>${t}</h1><button class="iconbtn" data-go="/home" aria-label="Exit parent area">✕</button></header>`;
const sw=(k,on,label,sub='',dis=false)=>`<div class="trow"><div><b>${label}</b>${sub?`<small>${sub}</small>`:''}</div><button class="toggle ${on?'on':''}" ${dis?'disabled':''} data-act="tog" data-k="${k}" role="switch" aria-checked="${on}" aria-label="${label}"><i></i></button></div>`;
act('tog',d=>{
 const P=S.parent,[k,v]=d.k.split(':');
 if(k==='dis'){const i=P.disabled.indexOf(v);i>=0?P.disabled.splice(i,1):P.disabled.push(v)}
 else if(k==='set')P.settings[v]=!P.settings[v];
 else P[k]=!P[k];
 persist();render();
});

route('/parent',()=>{
 const p=me(),st=progressStats(p),last7=[...Array(7)].map((_,i)=>{const d=new Date(Date.now()-i*864e5).toISOString().slice(0,10);return p.minutes[d]||0});
 const cats=['letters','numbers','topics','stories','songs','games'].filter(k=>st[k]>0).length;
 const rec=!st.letters?'Try the letter lesson together.':!st.stories?'A bedtime story is a gentle next step.':!st.topics?'Explore Colours or Animals together.':'Try a new topic from Lila Plus or a new game.';
 return `${ptop('Parent Dashboard','/home')}<div class="pad2">
 <div class="whocard">${avatar(p.avatar,52)}<div><b>${esc(p.name)}</b><small>${AGES.find(a=>a.id===p.age).label}</small></div><button class="btn alt sm" data-go="/parent/profiles">Switch</button></div>
 <div class="statrow"><div><b>${st.total}</b>Activities done</div><div><b>${cats}/6</b>Areas visited</div><div><b>${minutesToday(p)}m</b>Today</div></div>
 <div class="card"><b>Last 7 days</b><div class="spark">${last7.reverse().map(m=>`<i style="height:${Math.min(100,m*4+4)}%" title="${Math.round(m)} min"></i>`).join('')}</div></div>
 <div class="card"><b>Suggestion</b><p>${rec}</p><small>Based on activities completed. It is not an assessment of development.</small></div>
 <div class="list"><button data-go="/parent/reports">📊 Activity reports</button><button data-go="/parent/time">⏱ Screen time</button><button data-go="/parent/content">🧩 Content controls</button><button data-go="/parent/plus">⭐ Lila Plus ${S.parent.premium?'(on, demo)':''}</button><button data-go="/parent/profiles">👨‍👩‍👧 Child profiles</button><button data-go="/settings">⚙️ Settings</button><button data-go="/privacy">🛡 Privacy</button><button data-go="/terms">📄 Terms</button></div></div>`;
},{parent:true});

route('/parent/reports',()=>{
 const p=me(),st=progressStats(p);
 const r=(l,n,m)=>`<div class="prow"><span>${l}</span><b>${n}/${m}</b>${bar(n/m*100)}</div>`;
 return `${ptop('Activity Reports')}<div class="pad2">${r('Letters explored',st.letters,26)}${r('Numbers counted',st.numbers,20)}${r('Topics finished',st.topics,TOPICS.length)}${r('Stories finished',st.stories,STORIES.length)}${r('Songs sung',st.songs,SONGS.length)}${r('Games completed',st.games,5)}
 <p class="hint">These counts show what your child has explored in the app. They do not measure ability or development.</p>
 <h3>Recent activity</h3>${p.history.slice(0,10).map(h=>`<div class="mini wide">${esc(h.label)} <small>${new Date(h.t).toLocaleString()}</small></div>`).join('')||'<p class="hint">No activity yet.</p>'}
 <h3>Artwork gallery (private)</h3><div class="gallery">${p.art.map(a=>`<img src="${a}" alt="Artwork">`).join('')||'<p class="hint">No saved artwork.</p>'}</div></div>`;
},{parent:true});

route('/parent/time',()=>{
 const p=me(),L=S.parent.limit;
 return `${ptop('Screen Time')}<div class="pad2"><div class="card"><b>Today</b><h2>${minutesToday(p)} min</h2><small>Counted while a lesson, game or story is open.</small></div>
 <h3>Daily limit</h3><div class="chips">${[[0,'Off'],[15,'15 min'],[30,'30 min'],[45,'45 min'],[60,'1 hour']].map(([m,l])=>`<button class="chip ${L===m?'sel':''}" data-act="setLimit" data-m="${m}">${l}</button>`).join('')}</div>
 <p class="hint">When the limit is reached, Lila shows a friendly "time for a break" message. Grown-ups can extend it.</p>
 <button class="btn alt" data-act="extend">Give 10 more minutes today</button>
 ${sw('set:notifications',S.parent.settings.notifications,'Learning reminders','Not built yet. This switch is a placeholder.',true)}</div>`;
},{parent:true});
act('setLimit',d=>{S.parent.limit=+d.m;S.parent.snooze=0;persist();render()});
act('extend',()=>{S.parent.snooze=(S.parent.snooze||0)+10;persist();toast('10 more minutes added')});

route('/parent/content',()=>{
 const P=S.parent,row=(id,l)=>sw('dis:'+id,!P.disabled.includes(id),l);
 return `${ptop('Content Controls')}<div class="pad2"><p class="hint">Switch off anything you'd like to hide for now.</p>
 <h3>Videos</h3>${sw('blockVideos',!P.blockVideos,'Allow videos','Off by default. Video playback is a placeholder in this version.')}
 <h3>Learning topics</h3>${TOPICS.map(t=>row(t.id,`${t.emoji} ${t.title}${t.premium?' (Plus)':''}`)).join('')}
 <h3>Games</h3>${[['memory','Memory Match'],['sort','Sort It Out'],['quiz','Quiz Time'],['odd','Find the Odd One'],['splash','Colour Splash (Plus)']].map(([i,l])=>row('game-'+i,l)).join('')}
 <h3>Library</h3>${row('library-story','Stories')}${row('library-audio','Audiobooks')}${row('library-song','Songs')}
 <h3>Artwork</h3>${sw('saveArt',P.saveArt,'Allow saving artwork','Saved privately on this device only.')}</div>`;
},{parent:true});

// ----- Lila Plus (premium). Billing is NOT implemented; this is a demo switch. -----
route('/parent/plus',()=>{
 const prem=TOPICS.filter(t=>t.premium),ps=STORIES.filter(s=>s.premium),pg=SONGS.filter(s=>s.premium);
 return `${ptop('Lila Plus')}<div class="pad2"><div class="plushead">${char('lila',90)}<div><h2>Lila Plus</h2><p>More topics, stories, songs and creative play.</p></div></div>
 <div class="card"><b>What's included</b><ul>${prem.map(t=>`<li>${t.emoji} ${t.title}</li>`).join('')}${ps.map(s=>`<li>${s.emoji} Story: ${s.title}</li>`).join('')}${pg.map(s=>`<li>${s.emoji} Song: ${s.title}</li>`).join('')}<li>🎨 Colour Splash and 🧩 Puzzle Time (puzzle is a placeholder)</li></ul></div>
 <div class="card"><b>Free forever</b><p>ABC, numbers, colours, shapes, opposites, animals, weather, body, food, days, good habits, Memory Match, Quiz, Sort, Odd One, 3 stories and 4 songs. No ads. Children never see prices.</p></div>
 <div class="plans"><div class="plan"><b>Monthly</b><span>Price set at launch</span></div><div class="plan best"><b>Yearly</b><span>Best value. Price set at launch</span></div></div>
 <p class="warn">⚠ Payments are not connected. This build has no real billing, so the button below is a demo switch for testing only. A real release needs Google Play Billing.</p>
 ${sw('premium',S.parent.premium,'Lila Plus (demo)','Turn on to test premium content.')}</div>`;
},{parent:true});

route('/parent/profiles',()=>{
 return `${ptop('Child Profiles')}<div class="pad2">${S.profiles.map(p=>`<div class="whocard ${p.id===S.activeId?'sel':''}">${avatar(p.avatar,52)}<div><b>${esc(p.name)}</b><small>${AGES.find(a=>a.id===p.age).label} · ⭐ ${p.stars}</small></div>
 <button class="btn alt sm" data-act="pick" data-id="${p.id}">${p.id===S.activeId?'Active':'Switch'}</button><button class="iconbtn" data-act="delProf" data-id="${p.id}" aria-label="Delete profile">🗑</button></div>`).join('')}
 <button class="btn" data-go="/age">+ Add a child</button><p class="hint">Each child has separate progress, favourites and artwork.</p></div>`;
},{parent:true});
act('pick',d=>{S.activeId=d.id;persist();toast('Switched learner');render()});
act('delProf',d=>{
 const p=S.profiles.find(x=>x.id===d.id);
 if(!confirm(`Delete ${p.name}'s profile and all progress? This cannot be undone.`))return;
 S.profiles=S.profiles.filter(x=>x.id!==d.id);
 if(!S.profiles.length){S.onboarded=false;S.activeId=null;persist();return go('/welcome')}
 if(S.activeId===d.id)S.activeId=S.profiles[0].id;persist();render();
});

route('/settings',()=>{
 const T=S.parent.settings;
 return `${ptop('Settings')}<div class="pad2">
 ${sw('set:narration',T.narration,'Narration','Read activities and stories aloud using the device voice.')}
 ${sw('set:captions',T.captions,'Captions','Show text with stories and questions.')}
 ${sw('set:largeText',T.largeText,'Larger text','Easier to read.')}
 ${sw('set:sound',false,'Sound effects & music','Not built yet (placeholder).',true)}
 <div class="trow"><div><b>Language</b><small>English only for now. More languages are planned.</small></div><span>English</span></div>
 <div class="list"><button data-go="/parent/content">🧩 Content controls</button><button data-go="/parent/time">⏱ Screen time</button><button data-go="/privacy">🛡 Privacy Policy</button><button data-go="/terms">📄 Terms of Use</button><button data-go="/help">❓ Help</button><button data-go="/about">💜 About Lila</button></div>
 <h3>Offline</h3><p class="hint">After the first load, lessons, games and stories work without internet. Choosing individual downloads is not built yet.</p>
 <h3>Data</h3><button class="btn danger" data-act="wipe">Erase all data on this device</button></div>`;
},{parent:true});
act('wipe',()=>{if(confirm('Erase every profile and setting on this device?')){resetAll();go('/welcome');location.reload()}});

// ----- Info pages -----
const info=(title,back,html)=>`${top(title,back)}<div class="stack prose">${html}</div>`;
const rules=a=>`<ul class="rules">${a.map(([e,t])=>`<li><span>${e}</span><div>${t}</div></li>`).join('')}</ul>`;
route('/privacy',()=>info('Privacy Policy','/settings',`<h2>Your child's data stays on your phone</h2>${rules([['🔒','We do not collect your child\'s data.'],['🤝','We do not share it with anyone.'],['🚫','No ads. No tracking. No chat.'],['📵','No camera, microphone or location.'],['🗑️','Delete a profile or all data any time in the Parent area.'],['✉️','Questions? [Add your support email]']])}<p class="hint">Draft. Please have it reviewed before release.</p>`),{public:true});
route('/terms',()=>info('Terms of Use','/settings',`<h2>Simple rules</h2>${rules([['🧒','Lila is for children, used with a grown-up.'],['📚','Use it for learning at home or at school.'],['✋','Please do not copy or sell the app.'],['⭐','Lila Plus is optional. Only a grown-up can buy it. Cancel any time in your app store.'],['💛','Lila is for fun learning. It is not medical advice.'],['🔄','We may update these terms. We will tell you if it matters.']])}<p class="hint">Draft. Please have it reviewed before release.</p>`),{public:true});
route('/help',()=>info('Help','/settings',`<h2>Need a hand?</h2>${rules([['🔒','Parent area: tap the lock on Home.'],['🔊','No voice? Turn up the volume and check Narration in Settings.'],['👧','Add a child: Parent area → Child profiles.'],['⭐','Lila Plus: Parent area → Lila Plus.']])}`),{public:true});
route('/about',()=>info('About Lila','/settings',`<div class="center">${char('lila',120)}<h2>Lila — Your Little Learning Buddy</h2><p>Learn • Play • Grow Together!</p><p class="hint">Prototype v0.1. Characters are placeholder drawings until the final art is added.</p></div>`),{public:true});
