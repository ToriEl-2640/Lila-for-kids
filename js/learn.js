import {sfx,S,me,route,go,act,esc,top,speak,toast,award,celebrate,bar,stars,drawPad,isLocked,isDisabled,open,lockBadge,shuffle,onLeave} from './core.js';
import {TOPICS,LETTERS,LETTER_WORDS,COUNT_ITEMS,WORLDS,AGES} from './content.js';
import {char} from './art.js';

route('/learn',()=>{
 const p=me(),age=AGES.findIndex(a=>a.id===p.age);
 const tile=(e,t,to,sub,color,id,locked="")=>`<button class="tile" style="background:${color}" data-act="learnOpen" data-to="${to}" data-id="${id||''}"><span class="te">${e}</span><b>${t}</b><small>${sub}</small>${locked}</button>`;
 const colors={garden:'#e9dcff',nature:'#d6f0cf',lab:'#d2eefb',music:'#fff0c4',story:'#ffe0d2'};
 return `${top('Let\'s Learn!')}<div class="stack"><p class="hint">Pick something to explore.</p><div class="tilegrid">
 ${tile('🔤','ABC & Words','/letters',Object.keys(p.done).filter(k=>k.startsWith('letter-')).length+'/26','#e9dcff')}
 ${tile('🔢','Numbers','/numbers',Object.keys(p.done).filter(k=>k.startsWith('number-')).length+'/20','#ffe0d2')}
 ${TOPICS.map(t=>tile(t.emoji,t.title,'/topic/'+t.id,p.done['topic-'+t.id]?'Done ✓':(t.minAge>age?'For bigger learners':'Tap to learn'),colors[t.world],t.id,lockBadge(t))).join('')}
 </div></div>`;
},{nav:'learn'});
act('learnOpen',d=>{
 if(d.id){const t=TOPICS.find(x=>x.id===d.id);return open(t,d.to,t.id)}
 go(d.to);
});

// ----- Generic topic: tap-to-learn + listen-and-choose quiz -----
route('/topic/:id',id=>{
 const t=TOPICS.find(x=>x.id===id);if(!t)return go('/learn');
 if(isLocked(t))return go('/premium');
 if(isDisabled(id)){return `${top(t.title,'/learn')}<div class="stack"><p class="hint">A grown-up turned this off for now.</p></div>`}
 const w=WORLDS[t.world],done=me().done['topic-'+id];
 return [`${top(t.title,'/learn')}<div class="stack worldhead" style="background:${w.bg}">${char(w.char,64)}<div><b>${esc(t.objective)}</b><small>${t.items.length} cards · tap each card to hear it</small></div></div>
 <div class="cardgrid">${t.items.map((it,i)=>`<button class="lcard" data-act="say" data-t="${esc(it.say)}" data-i="${i}"><span class="le">${it.e}</span><b>${esc(it.t)}</b></button>`).join('')}</div>
 <div class="stack"><button class="btn big" data-go="/quiz/${id}">Listen & choose ${done?'again':''} →</button></div>`];
});
act('say',(d,el)=>{speak(d.t);el.classList.add('pop');setTimeout(()=>el.classList.remove('pop'),400)});

route('/quiz/:id',id=>{
 const t=TOPICS.find(x=>x.id===id);if(!t||isLocked(t))return go('/learn');
 return quizUI(t.items,{title:t.title,back:'/topic/'+id,doneId:'topic-'+id,label:t.title,after:'/learn',n:Math.min(5,t.items.length)});
});

// Reusable "listen and choose" quiz engine. items: [{e,t,say}]
export function quizUI(items,{title,back,doneId,label,after,n=5}){
 items=items.filter((x,i,a)=>a.findIndex(y=>y.e===x.e)===i);const pool=shuffle(items),qs=pool.slice(0,n);let i=0,right=0;
 return [`${top(title,back)}<div class="stack quiz" id="qz"></div>`,el=>{
  const box=el.querySelector('#qz');
  const show=()=>{
   if(i>=qs.length){
    const res=award(doneId,label);
    return celebrate({title:'Great exploring!',sub:`You got ${right} of ${qs.length} on the first try.`,res,buttons:[{label:'Play again',go:back},{label:'Done',go:after,alt:true}]});
   }
   const q=qs[i];let opts=shuffle([q,...shuffle(items.filter(x=>x!==q)).slice(0,2)]);
   const prompt=`Which one is ${q.t.replace(/ and /,' and ')}?`;
   box.innerHTML=`<p class="hint">Question ${i+1} of ${qs.length}</p><button class="btn alt" data-act="qsay">🔊 Hear it again</button><h2>${esc(prompt)}</h2>${bar(i/qs.length*100)}
   <div class="opts">${opts.map(o=>`<button class="opt" data-q="${items.indexOf(o)}"><span>${o.e}</span></button>`).join('')}</div><p class="fb" id="fb">${S.parent.settings.captions?esc(prompt):''}</p>`;
   speak(prompt);let tried=false;
   box.querySelector('[data-act=qsay]').onclick=()=>speak(prompt);
   box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
    if(items[b.dataset.q]===q){b.classList.add('good');sfx('good');if(!tried)right++;box.querySelector('#fb').textContent='You\'re learning! ⭐';speak('Great exploring!');i++;setTimeout(show,1100)}
    else{tried=true;b.classList.add('again');sfx('again');box.querySelector('#fb').textContent="Let's try again!";speak("Let's try again!")}
   });
  };
  show();
 }];
}

// ----- ABC -----
route('/letters',()=>{
 const p=me();
 return `${top('ABC & Words','/learn')}<div class="stack worldhead" style="background:${WORLDS.garden.bg}">${char('lila',64)}<div><b>Alphabet Garden</b><small>${Object.keys(p.done).filter(k=>k.startsWith('letter-')).length} of 26 letters explored</small></div></div>
 <div class="lettergrid">${LETTERS.map(L=>`<button class="lt ${p.done['letter-'+L]?'done':''}" data-go="/letter/${L}">${L}${p.done['letter-'+L]?'<i>✓</i>':''}</button>`).join('')}</div>`;
});
route('/letter/:L',L=>{
 L=L.toUpperCase();if(!LETTER_WORDS[L])return go('/letters');
 const [e,w]=LETTER_WORDS[L],next=LETTERS[(LETTERS.indexOf(L)+1)%26];
 return [`${top('Letter '+L,'/letters')}<div class="stack center">
  <button class="letterhero" data-act="say" data-t="${L}. ${L} is for ${w}!"><div class="bigletter xl">${L}<small>${L.toLowerCase()}</small></div><div class="le xl">${e}</div></button>
  <p class="big">${L} is for ${w}!</p><p class="hint">Tap the picture to hear it. Then trace the letter.</p>
  <canvas id="trace" width="400" height="260" class="pad"></canvas>
  <div class="btnrow"><button class="btn alt" data-act="clearTrace">Clear</button><button class="btn" data-act="traceDone" data-l="${L}" data-n="${next}">I did it! ⭐</button></div></div>`,el=>{
  const c=el.querySelector('#trace'),x=c.getContext('2d');
  const base=()=>{x.clearRect(0,0,400,260);x.font='bold 220px Nunito,Arial Rounded MT Bold,sans-serif';x.textAlign='center';x.textBaseline='middle';x.setLineDash([8,10]);x.lineWidth=3;x.strokeStyle='#cbb8ef';x.strokeText(L,200,140);x.setLineDash([])};
  base();window.__traceBase=base;
  window.__pad=drawPad(c,{color:'#8054B6',width:16});
  setTimeout(()=>speak(`${L}. ${L} is for ${w}!`),400);
 }];
});
act('clearTrace',()=>{window.__traceBase();window.__pad.strokes=0});
act('traceDone',d=>{
 if(!window.__pad||window.__pad.strokes<1)return toast('Try tracing the letter first!');
 const res=award('letter-'+d.l,'Letter '+d.l);
 celebrate({title:'Great tracing!',sub:`You explored the letter ${d.l}.`,res,buttons:[{label:'Next letter '+d.n+' →',go:'/letter/'+d.n},{label:'Home',go:'/home',alt:true}]});
});

// ----- Numbers -----
route('/numbers',()=>{
 const p=me();
 return `${top('Numbers & Counting','/learn')}<div class="stack worldhead" style="background:${WORLDS.garden.bg}">${char('lila',64)}<div><b>Number Village</b><small>Tap the objects and count them</small></div></div>
 <div class="lettergrid">${Array.from({length:20},(_,i)=>i+1).map(n=>`<button class="lt ${p.done['number-'+n]?'done':''}" data-go="/number/${n}">${n}${p.done['number-'+n]?'<i>✓</i>':''}</button>`).join('')}</div>`;
});
route('/number/:n',n=>{
 n=+n;if(!(n>=1&&n<=20))return go('/numbers');
 const e=COUNT_ITEMS[n%COUNT_ITEMS.length];let c=0;
 return [`${top('Count to '+n,'/numbers')}<div class="stack center"><h2>Can you count the ${e}?</h2><div class="countbox">${Array.from({length:n},(_,i)=>`<button class="obj" data-i="${i}">${e}</button>`).join('')}</div>
  <div class="bigletter xl" id="cnt">0</div><p class="hint" id="cm">Tap each one.</p></div>`,el=>{
  const cnt=el.querySelector('#cnt');
  el.querySelectorAll('.obj').forEach(b=>b.onclick=()=>{
   if(b.classList.contains('counted'))return;
   b.classList.add('counted');sfx('pop');c++;cnt.textContent=c;speak(String(c));
   if(c===n){setTimeout(()=>{const res=award('number-'+n,'Number '+n);
    celebrate({title:n+'! You counted them all!',sub:'Great exploring!',res,buttons:[{label:'Next number →',go:'/number/'+(n%20+1)},{label:'All numbers',go:'/numbers',alt:true}]})},900)}
  });
 }];
});
