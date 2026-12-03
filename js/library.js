import {S,me,route,go,act,esc,top,speak,toast,award,celebrate,bar,favBtn,isLocked,isDisabled,lockBadge,persist,onLeave,isFav} from './core.js';
import {STORIES,SONGS,VIDEOS,AGES} from './content.js';
import {char} from './art.js';

const TABS=[['stories','Stories'],['audio','Audiobooks'],['songs','Songs'],['videos','Videos'],['saved','Saved']];
const ageTxt=n=>AGES[n].label+'+';
function storyCard(s,mode){
 return `<button class="scard" data-act="openItem" data-kind="${mode==='audio'?'audio':'story'}" data-id="${s.id}"><div class="cover">${s.emoji}</div><div><b>${esc(s.title)}</b>${lockBadge(s)}<small>${esc(s.desc)}</small><small>${s.mins} min · ${ageTxt(s.age)} · ${s.cat}</small></div><span class="playb">${mode==='audio'?'🎧':'▶'}</span></button>`;
}
const songCard=s=>`<button class="scard" data-act="openItem" data-kind="song" data-id="${s.id}"><div class="cover">${s.emoji}</div><div><b>${esc(s.title)}</b>${lockBadge(s)}<small>${s.cat}</small></div><span class="playb">▶</span></button>`;
route('/library',()=>{go('/library/stories');return ''},{nav:'library'});
route('/library/:tab',tab=>{
 const p=me();let body='';
 if(tab==='stories')body=`<div class="stack"><p class="hint">Bedtime, friendship, adventure and learning stories.</p>${STORIES.map(s=>storyCard(s)).join('')}</div>`;
 else if(tab==='audio')body=`<div class="stack"><p class="hint">Listen with your eyes closed or while you draw.</p>${STORIES.map(s=>storyCard(s,'audio')).join('')}${p.progress.last?`<p class="hint">Resume: ${esc(STORIES.find(s=>s.id===p.progress.last)?.title||'')}</p>`:''}</div>`;
 else if(tab==='songs')body=`<div class="stack"><p class="hint">Nursery-style songs. Music tracks are not included yet, so lyrics are read aloud.</p>${SONGS.map(songCard).join('')}</div>`;
 else if(tab==='videos')body=`<div class="stack"><p class="hint">Short educational videos. ${S.parent.blockVideos?'🔒 A grown-up must approve videos first.':''}</p>${VIDEOS.map(v=>`<button class="scard" data-act="openItem" data-kind="video" data-id="${v.id}"><div class="cover">${v.emoji}</div><div><b>${v.title}</b><small>${v.cat} · placeholder</small></div><span class="playb">▶</span></button>`).join('')}</div>`;
 else{
  const fs=STORIES.filter(s=>isFav('story-'+s.id)),fo=SONGS.filter(s=>isFav('song-'+s.id));
  const rec=p.history.filter(h=>/^(story|song)-/.test(h.id)).slice(0,5);
  body=`<div class="stack"><h3>Saved</h3>${fs.map(s=>storyCard(s)).join('')}${fo.map(songCard).join('')}${!fs.length&&!fo.length?'<p class="hint">Tap ❤️ on a story or song to save it here.</p>':''}<h3>Recently enjoyed</h3>${rec.map(r=>`<div class="mini wide">${esc(r.label)}</div>`).join('')||'<p class="hint">Nothing yet.</p>'}</div>`;
 }
 return `${top('Library')}<div class="tabs">${TABS.map(([k,l])=>`<a class="${k===tab?'on':''}" href="#/library/${k}">${l}</a>`).join('')}</div>${body}`;
},{nav:'library'});
act('openItem',d=>{
 const list=d.kind==='song'?SONGS:d.kind==='video'?VIDEOS:STORIES;
 const it=list.find(x=>x.id===d.id);
 if(isLocked(it))return go('/premium');
 if(S.parent.disabled.includes(d.kind==='video'?'videos':'library-'+d.kind))return toast('A grown-up turned this off for now.');
 go('/'+d.kind+'/'+d.id);
});

// ----- Story player (read-along) -----
route('/story/:id',id=>{
 const s=STORIES.find(x=>x.id===id);if(!s)return go('/library');
 if(isLocked(s))return go('/premium');
 const p=me();let i=Math.min(p.progress['story-'+id]||0,s.pages.length-1),playing=false;
 return [`${top(esc(s.title),'/library/stories',favBtn('story-'+id))}<div class="reader"><div class="scene">${s.emoji}</div>
  <p class="line" id="line"></p><div class="dots" id="dots"></div>
  <div class="ctrl"><button class="roundb" id="prev" aria-label="Previous page">⏮</button><button class="roundb big" id="pp" aria-label="Play">▶</button><button class="roundb" id="rep" aria-label="Replay">🔁</button><button class="roundb" id="next" aria-label="Next page">⏭</button></div>
  <p class="hint">${S.parent.settings.captions?'Captions on':'Captions off'} · read-along</p></div>`,el=>{
  const line=el.querySelector('#line'),dots=el.querySelector('#dots'),pp=el.querySelector('#pp');
  const draw=()=>{line.textContent=s.pages[i];dots.innerHTML=s.pages.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('');line.style.visibility=S.parent.settings.captions?'visible':'hidden';p.progress['story-'+id]=i;persist()};
  const finish=()=>{playing=false;pp.textContent='▶';p.progress['story-'+id]=0;const res=award('story-'+id,'Story: '+s.title);celebrate({title:'The end!',sub:'You finished the story.',res,buttons:[{label:'More stories',go:'/library/stories'},{label:'Read again',act:'again',alt:true}]})};
  const readPage=()=>{
   draw();
   if(!playing||!window.speechSynthesis)return;
   speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s.pages[i]);u.rate=.8;u.pitch=1.1;
   u.onend=()=>{if(!playing)return;if(i<s.pages.length-1){i++;readPage()}else finish()};speechSynthesis.speak(u);
  };
  const stop=()=>{playing=false;pp.textContent='▶';speechSynthesis&&speechSynthesis.cancel()};
  pp.onclick=()=>{if(playing){stop()}else{if(!S.parent.settings.narration||!window.speechSynthesis){toast('Narration is off. Use the arrows to read.');return}playing=true;pp.textContent='⏸';readPage()}};
  el.querySelector('#rep').onclick=()=>{i=0;readPage()};
  el.querySelector('#prev').onclick=()=>{if(i>0){i--;readPage()}};
  el.querySelector('#next').onclick=()=>{if(i<s.pages.length-1){i++;readPage()}else finish()};
  draw();onLeave(()=>{playing=false});
 }];
});

// ----- Audiobook player (listen only, progress bar, speed) -----
route('/audio/:id',id=>{
 const s=STORIES.find(x=>x.id===id);if(!s)return go('/library/audio');
 if(isLocked(s))return go('/premium');
 const p=me();let i=Math.min(p.progress['story-'+id]||0,s.pages.length-1),playing=false,rate=.8;
 p.progress.last=id;persist();
 return [`${top(esc(s.title),'/library/audio',favBtn('story-'+id))}<div class="reader"><div class="scene xl">${s.emoji}</div><p class="hint">Audiobook</p>
 <div id="pb">${bar(0)}</div><p class="hint" id="pos"></p>
 <div class="ctrl"><button class="roundb" id="prev">⏮</button><button class="roundb big" id="pp">▶</button><button class="roundb" id="next">⏭</button></div>
 <div class="btnrow">${[['Slow',.65],['Normal',.8],['Quick',.95]].map(([l,r])=>`<button class="btn alt sm ${r===.8?'sel':''}" data-r="${r}">${l}</button>`).join('')}</div></div>`,el=>{
  const pp=el.querySelector('#pp'),pos=el.querySelector('#pos');
  const draw=()=>{el.querySelector('.bar i').style.width=((i+1)/s.pages.length*100)+'%';pos.textContent=`Part ${i+1} of ${s.pages.length}`;p.progress['story-'+id]=i;persist()};
  const play=()=>{draw();if(!playing)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s.pages[i]);u.rate=rate;u.pitch=1.1;
   u.onend=()=>{if(!playing)return;if(i<s.pages.length-1){i++;play()}else{playing=false;pp.textContent='▶';p.progress['story-'+id]=0;const res=award('story-'+id,'Listened: '+s.title);celebrate({title:'The end!',sub:'Lovely listening.',res,buttons:[{label:'More audiobooks',go:'/library/audio'}]})}};speechSynthesis.speak(u)};
  pp.onclick=()=>{if(!window.speechSynthesis||!S.parent.settings.narration)return toast('Narration is off in Settings.');playing=!playing;pp.textContent=playing?'⏸':'▶';if(playing)play();else speechSynthesis.cancel()};
  el.querySelector('#prev').onclick=()=>{if(i>0)i--;play()};el.querySelector('#next').onclick=()=>{if(i<s.pages.length-1)i++;play()};
  el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{rate=+b.dataset.r;el.querySelectorAll('[data-r]').forEach(z=>z.classList.toggle('sel',z===b));if(playing)play()});
  draw();onLeave(()=>{playing=false});
 }];
});

// ----- Songs (lyrics read aloud; music is a placeholder) -----
route('/song/:id',id=>{
 const s=SONGS.find(x=>x.id===id);if(!s)return go('/library/songs');
 if(isLocked(s))return go('/premium');
 let playing=false,k=0;
 return [`${top(esc(s.title),'/library/songs',favBtn('song-'+id))}<div class="reader"><div class="scene xl">${s.emoji}</div>
 <div class="lyrics">${s.lines.map((l,j)=>`<p data-l="${j}">${esc(l)}</p>`).join('')}</div>
 <div class="ctrl"><button class="roundb big" id="pp">▶</button></div><p class="hint">🎵 Music tracks are a placeholder. Lyrics are read aloud.</p></div>`,el=>{
  const lines=[...el.querySelectorAll('[data-l]')],pp=el.querySelector('#pp');
  const say=()=>{lines.forEach((l,j)=>l.classList.toggle('on',j===k));if(!playing)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s.lines[k]);u.rate=.85;u.pitch=1.3;
   u.onend=()=>{if(!playing)return;if(k<lines.length-1){k++;say()}else{playing=false;k=0;pp.textContent='▶';lines.forEach(l=>l.classList.remove('on'));const res=award('song-'+id,'Song: '+s.title);celebrate({title:'What a lovely song!',sub:'Great singing!',res,buttons:[{label:'More songs',go:'/library/songs'}]})}};speechSynthesis.speak(u)};
  pp.onclick=()=>{if(!window.speechSynthesis||!S.parent.settings.narration)return toast('Narration is off in Settings.');playing=!playing;pp.textContent=playing?'⏸':'▶';if(playing)say();else speechSynthesis.cancel()};
  onLeave(()=>{playing=false});
 }];
});

// ----- Video player (placeholder: no video files are bundled) -----
route('/video/:id',id=>{
 const v=VIDEOS.find(x=>x.id===id);if(!v)return go('/library/videos');
 if(S.parent.blockVideos)return `${top(v.title,'/library/videos')}<div class="stack center"><div class="placeholder"><div>🔒</div><h2>Ask a grown-up</h2><p>Videos are switched off until a grown-up approves them in the parent area.</p><button class="btn" data-go="/gate/${encodeURIComponent('/parent/content')}">I'm a grown-up</button></div></div>`;
 return `${top(v.title,'/library/videos')}<div class="stack center"><div class="videobox">${v.emoji}<small>Video placeholder</small></div><div class="ctrl"><button class="roundb" disabled>⏮</button><button class="roundb big" disabled>▶</button><button class="roundb" disabled>⏭</button></div><p class="hint">Video files and playback are not built yet. This screen shows where the player will go.</p></div>`;
});
