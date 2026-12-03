const KEY='lila.state.v1';
const fresh=()=>({onboarded:false,activeId:null,profiles:[],draft:{},
 parent:{premium:false,limit:0,snooze:0,disabled:[],blockVideos:true,saveArt:true,
  settings:{sound:true,narration:true,captions:true,largeText:false,notifications:false,language:'English'}},gateUntil:0});
export function load(){
 try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.parent){return {...fresh(),...s,parent:{...fresh().parent,...s.parent,settings:{...fresh().parent.settings,...s.parent.settings}}}}}catch(e){}
 return fresh();
}
export function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
export function reset(){localStorage.removeItem(KEY)}
