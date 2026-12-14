import {worlds,play} from './engine.mjs';
import {PLACES,inspection,visualState} from './world-state.mjs';
const $=id=>document.getElementById(id);
let state=null,selected=null,tutorial=false,busy=false,world=null,sequenceTimer=null,sequenceDone=null;
const tutorialWorld=worlds[0],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function practice(h=[]){return {day:'Practice',title:tutorialWorld.title,theme:tutorialWorld.theme,intro:tutorialWorld.intro,labels:tutorialWorld.stats,total:tutorialWorld.steps.length,history:h,...play(tutorialWorld,h)};}
function message(s){$('message').textContent=s;}
function showInspection(p,text){$('inspectTitle').textContent=p.name;$('inspectText').textContent=text;$('inspectCard').hidden=false;}
function graphicsFallback(e){try{world?.destroy();}catch{}world=null;$('scene').replaceChildren();const fallback=document.createElement('div');fallback.className='sceneLoading';fallback.textContent='3D unavailable on this device. Explore field notes and make decisions in the sidebar.';$('scene').append(fallback);console.warn('3D renderer unavailable',e);}
function applyWorld(next,animate){if(!world)return;try{world.apply(next,animate);}catch(e){graphicsFallback(e);}}
async function init3D(){
 try{const {createWorld}=await import('./world.bundle.js');world=createWorld($('scene'),$('markers'),showInspection,graphicsFallback);window.__butterflyDiagnostics=()=>world?.diagnostics();world.pause($('pause').checked);world.quality($('quality').value);if(state)applyWorld(state,false);}
 catch(e){graphicsFallback(e);}
}
const count=n=>Number(n).toLocaleString('en-US');
function fillPopulation(){
 const p=state.population;if(!p)return;
 const total=$('populationCount'),previous=Number(total.dataset.alive);
 total.textContent=count(p.alive);total.dataset.alive=String(p.alive);
 $('populationTotal').textContent='/ '+count(p.initial);
 $('populationLoss').textContent=p.lost?count(p.lost)+' lost · '+p.percent.toFixed(1)+'% remaining':'All lives preserved';
 if(Number.isFinite(previous)&&previous>p.alive&&!reduced){total.classList.remove('populationDrop');void total.offsetWidth;total.classList.add('populationDrop');}
}
function render(animate=false){
 if(!state)return;selected=null;$('mode').textContent=tutorial?'Daily world':'Tutorial';$('title').textContent=state.title;

 fillPopulation();$('progress').textContent=state.complete?'WORLD RESOLVED':'DECISION '+(state.history.length+1)+' / '+state.total;
 $('steps').replaceChildren(...Array.from({length:state.total},(_,i)=>{const x=document.createElement('i');x.className=i<state.history.length?'done':i===state.history.length?'current':'';return x;}));
 $('question').textContent=state.complete?state.ending:state.next[0];$('brief').textContent=state.complete?count(state.population.alive)+' of '+count(state.population.initial)+' people survived ('+state.population.percent.toFixed(1)+'%). '+count(state.population.lost)+' lives lost.':state.intro+' Your goal: keep as many people alive as possible.';
 $('clue').textContent=state.next?.[1]||'You can continue exploring your completed world.';$('places').replaceChildren(...PLACES[state.theme].map(p=>{const b=document.createElement('button');b.type='button';b.textContent=p.name;b.onclick=()=>{if(world)world.inspect(p.id,true);else showInspection(p,inspection(state.theme,p.id,state));};return b;}));
 $('choices').replaceChildren();$('commit').hidden=state.complete;$('commit').disabled=true;$('share').hidden=!state.complete||tutorial;
 message(state.complete?(tutorial?'Tutorial complete. Practice again whenever you like.':'Your one daily attempt is complete. Return tomorrow.'):'Confirmed decisions cannot be undone.');
 if(state.complete&&tutorial){const b=document.createElement('button');b.textContent='Restart tutorial';b.onclick=()=>{state=practice();render();};$('choices').append(b);}
 if(!state.complete)state.next[2].forEach((option,i)=>{const b=document.createElement('button');b.type='button';b.className='choice';b.setAttribute('aria-pressed','false');const letter=document.createElement('span');letter.className='letter';letter.textContent='ABC'[i];const title=document.createElement('strong');title.textContent=option[0];b.append(letter,title);b.onclick=()=>{if(busy)return;selected=i;for(const x of $('choices').children)x.setAttribute('aria-pressed',String(x===b));$('commit').disabled=false;};$('choices').append(b);});
 $('events').replaceChildren(...state.events.map(e=>{const li=document.createElement('li'),strong=document.createElement('strong'),p=document.createElement('p');strong.textContent=e.choice;p.textContent=e.effect;li.append(strong,p);return li;}));$('historyCount').textContent=state.events.length;
 $('inspectCard').hidden=true;applyWorld(state,animate);
}
async function load(){
 busy=true;$('mode').disabled=true;try{const r=await fetch('/api/daily',{cache:'no-store'});if(!r.ok)throw Error('Unable to load today’s world.');state=await r.json();render();}
 catch(e){message(e.message+' You can still play the tutorial.');}
 finally{busy=false;$('mode').disabled=false;}
}
function finishSequence(){if(sequenceTimer)clearTimeout(sequenceTimer);sequenceTimer=null;$('notice').hidden=true;const done=sequenceDone;sequenceDone=null;if(done)done();}
async function showSequence(effect){
 $('noticeText').textContent=effect;$('notice').hidden=false;
 if(reduced||$('pause').checked||!world){$('notice').hidden=true;return;}
 await new Promise(resolve=>{sequenceDone=resolve;sequenceTimer=setTimeout(finishSequence,1750);});
}
$('mode').onclick=()=>{if(busy)return;tutorial=!tutorial;if(tutorial){state=practice();render();}else load();};
$('commit').onclick=async()=>{
 if(busy||selected===null||!state||state.complete)return;busy=true;$('commit').disabled=true;$('mode').disabled=true;const choice=selected;
 try{
  if(tutorial)state=practice([...state.history,choice]);else{
   const r=await fetch('/api/choice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({day:state.day,step:state.history.length,choice})});
   const data=await r.json();if(!r.ok)throw Error(data.error||'Unable to save decision');state=data;
  }
  $('choices').querySelectorAll('button').forEach(b=>b.disabled=true);message('Your decision is confirmed. Watch the world respond.');
  applyWorld(state,true);fillPopulation();await showSequence(state.events.at(-1).effect);render(false);
 }catch(e){message(e.message+' Reload to restore your saved progress.');}
 finally{busy=false;$('mode').disabled=false;}
};
$('skip').onclick=()=>{world?.skip();finishSequence();};
$('closeInspect').onclick=()=>$('inspectCard').hidden=true;
$('home').onclick=()=>world?.home();$('zoomIn').onclick=()=>world?.zoom(.83);$('zoomOut').onclick=()=>world?.zoom(1.2);
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('viewport').requestFullscreen();}catch{message('Fullscreen is unavailable on this device.');}};
$('settingsToggle').onclick=()=>{const open=$('settings').hidden;$('settings').hidden=!open;$('settingsToggle').setAttribute('aria-expanded',String(open));};
$('quality').onchange=()=>world?.quality($('quality').value);$('pause').checked=reduced;$('pause').onchange=()=>{world?.pause($('pause').checked);if($('pause').checked){world?.skip();finishSequence();}};
let audio=null;
$('sound').onchange=async()=>{try{if(!$('sound').checked){await audio?.ctx.close();audio=null;return;}const ctx=new AudioContext(),buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=buffer.getChannelData(0);let prev=0;for(let i=0;i<data.length;i++){prev=(prev+(Math.random()*2-1)*.045)*.98;data[i]=prev;}const src=ctx.createBufferSource();src.buffer=buffer;src.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=state?.theme==='space'?180:1250;const gain=ctx.createGain();gain.gain.value=.12;src.connect(filter).connect(gain).connect(ctx.destination);src.start();await ctx.resume();audio={ctx,src,filter};}catch{message('Audio is not available.');$('sound').checked=false;}};
$('share').onclick=async()=>{if(!state)return;try{await navigator.clipboard.writeText('BUTTERFLY EFFECT / '+state.day+'\n'+state.title+'\n'+state.ending+' · '+count(state.population.alive)+'/'+count(state.population.initial)+' survived\n'+state.history.map(x=>'ABC'[x]).join(' '));message('Result copied.');}catch{message('Clipboard unavailable.');}};
init3D();load();
