import {S,me,route,go,act,esc,top,toast,bar,isLocked,isDisabled,lockBadge,minutesToday} from './core.js';
import {AGES,INTERESTS,TOPICS,LETTERS,STORIES,SONGS,BADGES,FRIENDS,WORLDS} from './content.js';
import {char,avatar} from './art.js';

export const progressStats=p=>{
 const k=Object.keys(p.done),c=pre=>k.filter(x=>x.startsWith(pre)).length;
 return {letters:c('letter-'),numbers:c('number-'),topics:c('topic-'),stories:c('story-'),songs:c('song-'),games:c('game-'),total:k.length};
};
route('/profile',()=>{
 const p=me(),st=progressStats(p),age=AGES.find(a=>a.id===p.age);
 const pct=Math.min(100,st.total/ (26+20+TOPICS.length)*100*3);
 return `${top('My Profile')}<div class="stack center"><div class="profcard">${avatar(p.avatar,110)}<h2>${esc(p.name)}</h2><p>${age.label}</p>
 <p>${p.interests.map(k=>INTERESTS.find(i=>i[0]===k)?.[1]).join(' ')}</p></div>
 <div class="statrow"><div><b>${p.stars}</b>⭐ Stars</div><div><b>${p.badges.length}</b>🏅 Badges</div><div><b>${st.total}</b>✅ Done</div></div>
 <h3 class="l">My progress</h3>${bar(pct)}
 <div class="list">
 <button data-go="/progress">📈 Learning progress</button><button data-go="/rewards">🏆 Rewards & badges</button><button data-go="/favorites">❤️ Favourites</button>
 <button data-go="/friends">👭 Lila's friends</button><button data-go="/gate/${encodeURIComponent('/parent/profiles')}">🔄 Switch learner (grown-up)</button><button data-go="/gate/${encodeURIComponent('/parent')}">🔒 Parent area</button></div></div>`;
},{nav:'profile'});

route('/progress',()=>{
 const p=me(),st=progressStats(p);
 const row=(e,l,n,max)=>`<div class="prow"><span>${e} ${l}</span><b>${n}${max?'/'+max:''}</b>${max?bar(n/max*100):''}</div>`;
 return `${top('Learning Progress','/profile')}<div class="stack">
 ${row('🔤','Letters explored',st.letters,26)}${row('🔢','Numbers counted',st.numbers,20)}${row('📚','Topics finished',st.topics,TOPICS.length)}${row('📖','Stories finished',st.stories,STORIES.length)}${row('🎵','Songs sung',st.songs,SONGS.length)}${row('🎮','Games completed',st.games,5)}
 <h3>Recent activity</h3>${p.history.slice(0,8).map(h=>`<div class="mini wide">${esc(h.label)} <small>${new Date(h.t).toLocaleDateString()}</small></div>`).join('')||'<p class="hint">Nothing yet. Let\'s explore!</p>'}</div>`;
},{nav:'profile'});

route('/favorites',()=>{
 const p=me();
 const f=p.favs.map(id=>{const [k,i]=[id.split('-')[0],id.slice(id.indexOf('-')+1)];const it=(k==='story'?STORIES:SONGS).find(x=>x.id===i);return it&&{it,to:`/${k}/${i}`}}).filter(Boolean);
 return `${top('My Favourites','/profile')}<div class="stack">${f.map(({it,to})=>`<button class="scard" data-go="${to}"><div class="cover">${it.emoji}</div><div><b>${esc(it.title)}</b></div><span class="playb">▶</span></button>`).join('')||'<p class="hint">Tap ❤️ on stories and songs to save them here.</p>'}</div>`;
},{nav:'profile'});

route('/rewards',()=>{
 const p=me(),st=progressStats(p);
 return `${top('My Rewards','/profile')}<div class="stack center"><div class="bigstar">⭐</div><h2>${p.stars} stars</h2><p class="hint">${p.stars?"You're doing great!":'Your first star is waiting!'}</p>
 <div class="statrow"><div><b>${st.total}</b>Lessons & games</div><div><b>${p.badges.length}/${BADGES.length}</b>Badges</div></div>
 <h3 class="l">Latest badges</h3><div class="badgegrid">${BADGES.filter(b=>p.badges.includes(b.id)).slice(-3).map(b=>`<div class="badge on"><span>${b.emoji}</span>${b.name}</div>`).join('')||'<p class="hint">Keep exploring to earn badges.</p>'}</div>
 <button class="btn" data-go="/badges">See all badges →</button></div>`;
},{nav:'profile'});
route('/badges',()=>{
 const p=me();
 return `${top('Badge Collection','/rewards')}<div class="badgegrid pad">${BADGES.map(b=>{const on=p.badges.includes(b.id);return `<div class="badge ${on?'on':''}"><span>${on?b.emoji:'❔'}</span><b>${b.name}</b><small>${on?'Earned!':b.how}</small></div>`}).join('')}</div>`;
},{nav:'profile'});

// ----- Friends & worlds -----
route('/friends',()=>`${top("Lila's Friends",'/home')}<div class="stack"><p class="hint">Different friends, big adventures!</p><div class="friendgrid">
 ${FRIENDS.map(f=>`<button class="friendbig" style="background:${WORLDS[f.world].bg}" data-go="/world/${f.world}">${char(f.id,100)}<b>${f.name}</b><small>${f.role}</small></button>`).join('')}
 <button class="friendbig" style="background:${WORLDS.story.bg}" data-go="/world/story">${char('bunny',100)}<b>Bunny</b><small>Lila's plush buddy</small></button></div></div>`,{nav:'home'});
const WORLD_STORY={nature:['rainy'],lab:['shadow'],music:[],garden:['kindness'],story:['turtle','kindness','bunny-bed','rainy','shadow','drum']};
route('/world/:id',id=>{
 const w=WORLDS[id];if(!w)return go('/friends');
 const ts=TOPICS.filter(t=>t.world===id);
 const ss=STORIES.filter(s=>(WORLD_STORY[id]||[]).includes(s.id));
 const songs=id==='music'?SONGS:[];
 const act_=id==='music'?`<button class="tile" style="background:#fff0c4" data-go="/library/songs"><span class="te">🎵</span><b>All songs</b></button><button class="tile" style="background:#ffd9e8" data-go="/game/splash"><span class="te">🎨</span><b>Colour Splash</b></button>`:'';
 return `${top(w.name,'/friends')}<div class="worldtop" style="background:${w.bg}">${char(w.char,130)}<p>${w.blurb}</p></div><div class="stack"><div class="tilegrid">
 ${ts.map(t=>`<button class="tile" style="background:${w.color}55" data-act="learnOpen" data-id="${t.id}" data-to="/topic/${t.id}"><span class="te">${t.emoji}</span><b>${t.title}</b>${lockBadge(t)}</button>`).join('')}
 ${act_}${ss.map(s=>`<button class="tile" style="background:#ffe0d2" data-act="openItem" data-kind="story" data-id="${s.id}"><span class="te">${s.emoji}</span><b>${s.title}</b>${lockBadge(s)}</button>`).join('')}</div></div>`;
},{nav:'home'});

// ----- Child-facing premium screen (no prices, no purchase) -----
route('/premium',()=>`${top('Lila Plus','/home')}<div class="stack center"><div class="placeholder">${char('bunny',100)}<h2>This is a Lila Plus adventure!</h2><p>Ask a grown-up to unlock it.</p>
 <button class="btn" data-go="/gate/${encodeURIComponent('/parent/plus')}">I'm a grown-up</button><button class="btn ghost" data-go="/home">Back to playing</button></div></div>`);
