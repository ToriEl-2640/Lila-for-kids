import {sfx,S,me,route,go,act,esc,top,speak,toast,award,celebrate,bar,drawPad,isLocked,isDisabled,lockBadge,shuffle,render,persist,closeOverlay} from './core.js';
import {TOPICS} from './content.js';
import {char} from './art.js';
import {quizUI} from './learn.js';

act('again',()=>{closeOverlay();render()});
const GAMES=[
 ['memory','🃏','Memory Match','#e9dcff',false,'/game/memory'],
 ['puzzle','🧩','Puzzle Time','#d6f0cf',true,'/game/puzzle'],
 ['sort','🔺','Sort It Out','#ffe0d2',false,'/game/sort'],
 ['quiz','❓','Quiz Time','#fff0c4',false,'/game/quiz'],
 ['odd','🐞','Find the Odd One','#d2eefb',false,'/game/odd'],
 ['splash','🎨','Colour Splash','#ffd9e8',true,'/game/splash']];
route('/play',()=>`${top("Let's Play!")}<div class="stack"><p class="hint">Choose a game.</p><div class="tilegrid">
 ${GAMES.map(g=>`<button class="tile" style="background:${g[3]}" data-act="gameOpen" data-id="${g[0]}" data-to="${g[5]}"><span class="te">${g[1]}</span><b>${g[2]}</b>${g[4]?lockBadge({premium:true}):''}</button>`).join('')}
 </div><p class="hint">No timers. No losing. Just fun! ⭐</p></div>`,{nav:'play'});
act('gameOpen',d=>{
 const g=GAMES.find(x=>x[0]===d.id);
 if(S.parent.disabled.includes('game-'+d.id))return toast('A grown-up turned this off for now.');
 if(g[4]&&!S.parent.premium)return go('/premium');
 go(d.to);
});
const free=()=>TOPICS.filter(t=>!isLocked(t)&&!isDisabled(t.id));
const pool=ids=>ids.map(i=>TOPICS.find(t=>t.id===i)).filter(t=>t&&!isLocked(t)).flatMap(t=>t.items);

// ----- Memory Match -----
route('/game/memory',()=>{
 const base=shuffle(pool(['animals','food','vehicles','ocean']).filter(i=>i.e.length<4)).slice(0,6);
 const cards=shuffle([...base,...base].map((c,i)=>({...c,k:i})));
 let first=null,lock=false,found=0,moves=0;
 return [`${top('Memory Match','/play')}<div class="stack center"><p class="hint">Find the matching pictures.</p>
 <div class="memgrid">${cards.map((c,i)=>`<button class="mem" data-i="${i}" aria-label="Card"><span class="front">⭐</span><span class="back">${c.e}</span></button>`).join('')}</div><p class="fb" id="fb"></p></div>`,el=>{
  const fb=el.querySelector('#fb');
  el.querySelectorAll('.mem').forEach(b=>b.onclick=()=>{
   if(lock||b.classList.contains('flip')||b.classList.contains('match'))return;
   b.classList.add('flip');const c=cards[b.dataset.i];
   if(!first){first={b,c};return}
   moves++;
   if(first.c.t===c.t){const a=first.b;first=null;a.classList.add('match');b.classList.add('match');sfx('good');found++;speak(c.t);fb.textContent=`${c.t}! You're learning!`;
    if(found===base.length)setTimeout(()=>{const res=award('game-memory','Memory Match');celebrate({title:'You found them all!',sub:'Great exploring!',res,buttons:[{label:'Play again',act:'again'},{label:'More games',go:'/play',alt:true}]})},800)}
   else{lock=true;sfx('again');fb.textContent="Let's try again!";const a=first.b;first=null;setTimeout(()=>{a.classList.remove('flip');b.classList.remove('flip');lock=false},900)}
  });
 }];
});

// ----- Quiz Time -----
route('/game/quiz',()=>quizUI(pool(['animals','colours','shapes','food','body','weather']),{title:'Quiz Time',back:'/play',doneId:'game-quiz',label:'Quiz Time',after:'/play'}));

// ----- Find the Odd One -----
route('/game/odd',()=>{
 const cats=shuffle(['animals','food','weather','body','vehicles','ocean'].map(i=>TOPICS.find(t=>t.id===i)).filter(t=>t&&!isLocked(t)));
 let r=0,N=5;
 return [`${top('Find the Odd One','/play')}<div class="stack center" id="oo"></div>`,el=>{
  const box=el.querySelector('#oo');
  const show=()=>{
   if(r>=N){const res=award('game-odd','Find the Odd One');return celebrate({title:'Sharp eyes!',sub:'Great exploring!',res,buttons:[{label:'Play again',act:'again'},{label:'More games',go:'/play',alt:true}]})}
   const [a,b]=shuffle(cats).slice(0,2),three=shuffle(a.items).slice(0,3),odd=shuffle(b.items)[0];
   const opts=shuffle([...three.map(x=>({...x,odd:false})),{...odd,odd:true}]);
   const q='Which one does not belong?';
   box.innerHTML=`<p class="hint">Round ${r+1} of ${N}</p><h2>${q}</h2><div class="opts four">${opts.map((o,i)=>`<button class="opt" data-i="${i}"><span>${o.e}</span></button>`).join('')}</div><p class="fb" id="fb">${S.parent.settings.captions?q:''}</p>`;
   speak(q);
   box.querySelectorAll('.opt').forEach(btn=>btn.onclick=()=>{
    if(opts[btn.dataset.i].odd){btn.classList.add('good');sfx('good');box.querySelector('#fb').textContent="You're learning! ⭐";speak('You found it!');r++;setTimeout(show,1000)}
    else{btn.classList.add('again');sfx('again');box.querySelector('#fb').textContent="Let's try again!"}
   });
  };show();
 }];
});

// ----- Sort It Out (by colour) -----
const SORT={Red:['🍎','🍓','🌹','🍒'],Yellow:['🍌','🌻','⭐','🌽'],Green:['🐸','🥦','🍀','🐢'],Blue:['🐳','🦋','💧','🧢']};
route('/game/sort',()=>{
 const bins=shuffle(Object.keys(SORT)).slice(0,3);
 const items=shuffle(bins.flatMap(b=>shuffle(SORT[b]).slice(0,2).map(e=>({e,b}))));let i=0;
 const COL={Red:'#ff8f8f',Yellow:'#ffe07a',Green:'#9bd88f',Blue:'#8fc9ee'};
 return [`${top('Sort It Out','/play')}<div class="stack center"><p class="hint">Which colour is it? Tap the basket.</p><div class="sortitem" id="si"></div>
 <div class="bins">${bins.map(b=>`<button class="bin" style="background:${COL[b]}" data-b="${b}">🧺<br>${b}</button>`).join('')}</div><p class="fb" id="fb"></p>${bar(0)}</div>`,el=>{
  const si=el.querySelector('#si'),fb=el.querySelector('#fb'),pb=el.querySelector('.bar i');
  const next=()=>{
   if(i>=items.length){const res=award('game-sort','Sort It Out');return celebrate({title:'All sorted!',sub:'Great sorting!',res,buttons:[{label:'Play again',act:'again'},{label:'More games',go:'/play',alt:true}]})}
   si.textContent=items[i].e;pb.style.width=(i/items.length*100)+'%';
  };
  el.querySelectorAll('.bin').forEach(b=>b.onclick=()=>{
   if(items[i].b===b.dataset.b){sfx('good');fb.textContent="You're learning! ⭐";speak(b.dataset.b);i++;next()}
   else{sfx('again');fb.textContent="Let's try again!";speak("Let's try again")}
  });next();
 }];
});

// ----- Colour Splash (Lila Plus) -----
route('/game/splash',()=>{
 if(!S.parent.premium)return go('/premium');
 const pal=['#e53935','#fb8c00','#fdd835','#43a047','#1e88e5','#8054B6','#ff80ab','#6d4c41'];
 return [`${top('Colour Splash','/play')}<div class="stack center"><canvas id="cv" width="400" height="400" class="pad"></canvas>
 <div class="palette">${pal.map((c,i)=>`<button class="sw ${i===5?'sel':''}" style="background:${c}" data-c="${c}" aria-label="Colour"></button>`).join('')}<button class="sw er" data-c="erase" aria-label="Eraser">🧽</button></div>
 <div class="btnrow"><button class="btn alt" id="undo">↩ Undo</button><button class="btn alt" id="clr">Clear</button><button class="btn" id="save">Save</button></div></div>`,el=>{
  const cv=el.querySelector('#cv'),x=cv.getContext('2d');
  const outline=()=>{x.fillStyle='#fff';x.fillRect(0,0,400,400);x.strokeStyle='#333';x.lineWidth=5;x.lineJoin='round';
   x.strokeRect(100,190,200,150);x.beginPath();x.moveTo(80,190);x.lineTo(200,90);x.lineTo(320,190);x.closePath();x.stroke();
   x.strokeRect(180,260,50,80);x.beginPath();x.arc(60,80,30,0,7);x.stroke();x.beginPath();x.arc(330,70,22,0,7);x.stroke()};
  outline();const hist=[];
  const pad=drawPad(cv,{color:'#8054B6',width:18,onStroke:t=>{if(t==='start'){hist.push(x.getImageData(0,0,400,400));if(hist.length>20)hist.shift()}}});
  el.querySelectorAll('.sw').forEach(s=>s.onclick=()=>{el.querySelectorAll('.sw').forEach(z=>z.classList.remove('sel'));s.classList.add('sel');if(s.dataset.c==='erase')pad.erase=true;else{pad.erase=false;pad.color=s.dataset.c}});
  el.querySelector('#undo').onclick=()=>{const h=hist.pop();if(h)x.putImageData(h,0,0)};
  el.querySelector('#clr').onclick=()=>{hist.push(x.getImageData(0,0,400,400));outline()};
  el.querySelector('#save').onclick=()=>{
   if(!S.parent.saveArt)return toast('A grown-up has turned off saving artwork.');
   const p=me();p.art.unshift(cv.toDataURL('image/jpeg',.6));p.art=p.art.slice(0,6);persist();
   const res=award('game-splash','Colour Splash');celebrate({title:'Beautiful colours!',sub:'Saved to your private gallery.',res,buttons:[{label:'Keep colouring',act:'close'},{label:'Home',go:'/home',alt:true}]});
  };
 }];
});

// ----- Puzzle (placeholder, Lila Plus) -----
route('/game/puzzle',()=>{
 if(!S.parent.premium)return go('/premium');
 return `${top('Puzzle Time','/play')}<div class="stack center"><div class="placeholder"><div>🧩</div><h2>Coming soon</h2><p>Jigsaw puzzles are not built yet. This is a placeholder screen.</p></div></div>`;
});
