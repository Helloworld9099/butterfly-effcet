import {worlds,play} from './engine.mjs';
import {learningFor,optimalRoute} from './learning.mjs';
import {strategyView,solutionFor,PRACTICE_SOLUTION} from './strategy-engine.mjs';
import {mountStrategy,mountReplay,mountQuick} from './strategy-ui.mjs';
import {PLACES,inspection,decisionLocation} from './world-state.mjs';
const $=id=>document.getElementById(id);
let state=null,selected=null,tutorial=false,busy=false,world=null;
const tutorialWorld=worlds[0],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function legacyPractice(h=[]){const run=play(tutorialWorld,h);return {day:'Practice',title:tutorialWorld.title,theme:tutorialWorld.theme,intro:tutorialWorld.intro,labels:tutorialWorld.stats,total:tutorialWorld.steps.length,history:h,...run,learning:learningFor(tutorialWorld,h,run)};}
function practice(){return {...strategyView(tutorialWorld,'Practice'),quick:true};}
let draftPlan=null,draftKey=null,replayControl=null,demoAvailable=false,quickChoices=null,quickIndex=-1,quickKey=null;
function message(s){$('message').textContent=s;}
function showInspection(p,text){for(const b of $('places').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.site===p.id));$('inspectTitle').textContent=p.name;$('inspectText').textContent=text;$('inspectCard').hidden=false;}
function graphicsFallback(e){try{world?.destroy();}catch{}world=null;$('scene').replaceChildren();const fallback=document.createElement('div');fallback.className='sceneLoading';fallback.textContent='3D unavailable on this device. Explore field notes and make decisions in the sidebar.';$('scene').append(fallback);console.warn('3D renderer unavailable',e);}
async function applyWorld(next,animate,onPhase){if(!world)return;try{await world.apply(next,animate,onPhase);}catch(e){graphicsFallback(e);}}
async function init3D(){
 try{const {createWorld}=await import('./world.bundle.js');world=createWorld($('scene'),showInspection,graphicsFallback);window.__butterflyDiagnostics=()=>world?.diagnostics();world.pause($('pause').checked);world.quality($('quality').value);if(state)applyWorld(state,false).then(()=>{if(state?.quick)refreshQuickMap();});}
 catch(e){graphicsFallback(e);}
}
const count=n=>Number(n).toLocaleString('en-US');
function fillPopulation(p=state.population){
if(!p)return;
 const total=$('populationCount'),previous=Number(total.dataset.alive);
 total.textContent=count(p.alive);total.dataset.alive=String(p.alive);
 $('populationTotal').textContent='/ '+count(p.initial);
 $('populationLoss').textContent=p.lost?count(p.lost)+' lost · '+p.percent.toFixed(1)+'% remaining':'All lives preserved';
 if(Number.isFinite(previous)&&previous>p.alive&&!reduced){total.classList.remove('populationDrop');void total.offsetWidth;total.classList.add('populationDrop');}
}
function tradeoffs(container,data){
 container.replaceChildren();
 for(const [kind,items] of [['gain',data.gains],['cost',data.costs]])if(items?.length){const p=document.createElement('p');p.className='tradeoff '+kind;const b=document.createElement('strong');b.textContent=kind==='gain'?'Gained: ':'Cost: ';p.append(b,items.join(' · '));container.append(p);}
}
function showOutcome(data,active=false){
 $('lastEffect').hidden=!data;if(!data)return;
 $('outcomeLabel').textContent=active?'YOUR CONSEQUENCE':'PREVIOUS OUTCOME';
 $('outcomeChoice').textContent=data.choice+' · '+(data.lost?count(data.lost)+' lost':'No lives lost');
 $('outcomeChange').textContent=data.change+(data.cascade?' '+data.cascade:'');tradeoffs($('outcomeTradeoffs'),data);
 $('outcomeWhy').textContent=data.why;
 $('outcomePayoff').hidden=!data.payoff;$('outcomePayoff').textContent=data.payoff?.text??'';
 $('retryFirst').hidden=active||!tutorial||state.history.length!==1;
}
function showBriefing(){ $('briefing').hidden=true; }
function resetSolution(){
 $('solutionSection').hidden=!state.complete;$('optimalContent').hidden=true;$('revealOptimal').setAttribute('aria-expanded','false');$('revealOptimal').lastElementChild.textContent='+';$('revealOptimal').disabled=false;$('optimalStatus').textContent='';$('optimalNote').textContent='';$('optimalSteps').replaceChildren();
}
function render(animate=false){
 $('mode').hidden=false;if(!state)return;if(state.quick){renderQuick();return;}document.body.classList.remove('quickMode','quickPanelOpen');$('mapDispatch').hidden=true;world?.setDecisionSites?.();if(state.strategy){renderStrategy();return;}document.body.classList.remove('strategyMode');$('strategyPanel').hidden=true;$('commit').textContent='Confirm decision →';selected=null;$('fieldnotes').open=false;$('history').open=state.complete;$('decisionScroll').scrollTop=0;setSettings(false);$('mode').textContent=tutorial?'Daily world':'Tutorial';$('title').textContent=state.title;

 fillPopulation();$('progress').textContent=state.complete?'WORLD RESOLVED':'DECISION '+(state.history.length+1)+' / '+state.total;
 const point=decisionLocation(state.theme,state.history.length);$('location').textContent=state.complete?'Overview':point?.name||'';
 const learning=state.learning||{},brief=learning.briefing;
 $('question').textContent=state.complete?state.ending:brief?.question||state.next[0];$('brief').textContent=state.complete?count(state.population.alive)+' of '+count(state.population.initial)+' survived ('+state.population.percent.toFixed(1)+'%).':'';
 $('brief').hidden=!$('brief').textContent;showBriefing(brief);showOutcome(state.complete?null:learning.last);$('retryFirst').hidden=!(tutorial&&state.history.length===1);$('modeNote').textContent=tutorial?'Practice · replay anytime':'';$('modeNote').hidden=!tutorial;
 $('bestPayoff').hidden=!state.complete||!learning.payoff;$('bestPayoffText').textContent=learning.payoff?.text??'';resetSolution();
 $('lossSummary').hidden=!state.complete;if(state.complete){const ranked=state.events.map((e,i)=>({...e,step:i+1})).sort((a,b)=>b.lost-a.lost);const peak=ranked[0];$('lossTitle').textContent=peak?.lost?count(peak.lost)+' lives lost · Decision '+peak.step:'No lives lost';$('lossCause').textContent=peak?.lost?peak.choice+' — '+peak.effect:'Every decision preserved the population.';}
 $('fieldnotes').hidden=state.complete;
 $('clue').textContent=state.complete?'You can continue exploring your completed world.':'Optional: explore the other landmarks for context.';$('places').replaceChildren(...PLACES[state.theme].map(p=>{const b=document.createElement('button');b.type='button';b.textContent=p.name;b.dataset.site=p.id;b.setAttribute('aria-pressed','false');b.onmouseenter=b.onfocus=()=>world?.highlight(p.id);b.onmouseleave=b.onblur=()=>world?.highlight(null);b.onclick=()=>{if(world)world.inspect(p.id,true);else showInspection(p,inspection(state.theme,p.id,state));};return b;}));
 $('choices').replaceChildren();$('commit').hidden=state.complete;$('commit').disabled=true;$('share').hidden=!state.complete||tutorial;
 message(state.complete?(tutorial?'Tutorial complete. Practice again whenever you like.':'Your one daily attempt is complete. Return tomorrow.'):'');
 if(state.complete&&tutorial){const b=document.createElement('button');b.textContent='Restart tutorial';b.onclick=()=>{state=practice();render();resetPanelFocus();};$('choices').append(b);}
 if(!state.complete)state.next[2].forEach((option,i)=>{const b=document.createElement('button');b.type='button';b.className='choice';b.setAttribute('aria-pressed','false');const letter=document.createElement('span');letter.className='letter';letter.textContent='ABC'[i];const title=document.createElement('strong');title.textContent=option[0];const body=document.createElement('div');body.append(title);b.append(letter,body);b.onclick=()=>{if(busy)return;selected=i;for(const x of $('choices').children)x.setAttribute('aria-pressed',String(x===b));$('commit').disabled=false;};$('choices').append(b);});
 $('events').replaceChildren(...state.events.map(e=>{const li=document.createElement('li'),strong=document.createElement('strong'),p=document.createElement('p');strong.textContent=e.choice;p.textContent=e.effect;li.append(strong,p);const lesson=state.learning?.lessons?.[state.events.indexOf(e)];if(lesson){const d=document.createElement('div');tradeoffs(d,lesson);li.append(d);if(lesson.payoff){const q=document.createElement('p');q.className='payoff';q.textContent=lesson.payoff.text;li.append(q);}}return li;}));$('historyCount').textContent=state.events.length;
 $('inspectCard').hidden=true;world?.clearInspection();applyWorld(state,animate);$('decisionScroll').scrollTop=0;
}
async function load(){
 busy=true;$('mode').disabled=true;try{const r=await fetch('/api/daily',{cache:'no-store'});const data=await r.json();if(!r.ok)throw Error(data.error||'Unable to load today’s world.');tutorial=false;demoAvailable=data.mode==='demo';state=data;
  // A previous result is optional; never block today's game or the judge demo if unavailable.
  let seen='';try{seen=localStorage.getItem('be-last-reveal')||'';}catch{}
  let previous=null;try{const rr=await fetch('/api/reveal?after='+encodeURIComponent(seen),{cache:'no-store'});if(rr.ok)previous=(await rr.json()).result;}catch{}
  if(previous){state=previous;await applyWorld({...previous,complete:false,simulating:true,history:[],completedActions:[],stats:previous.replay[0].stats,population:previous.replay[0].population,observations:[]},false);await replayStrategy(previous,true);}else render();}
 catch(e){if(state?.day==='Practice'){tutorial=true;render();}else if(!state){$('title').textContent='Butterfly Effect';$('question').textContent='Awaiting a new world';$('brief').textContent='A fresh edition will appear when published.';}message(e.message+' You can still play the tutorial.');}
 finally{busy=false;$('mode').disabled=false;}
}
function setJourneyUI(active){
 for(const id of ['home','zoomIn','zoomOut'])$(id).disabled=active;
 $('places').querySelectorAll('button').forEach(b=>b.disabled=active);
 document.querySelector('.gesture').hidden=active;
 if(active){$('inspectCard').hidden=true;$('notice').hidden=false;}
 else $('notice').hidden=true;
}
async function showSequence(next){
 const latest=next.events.at(-1),lesson=next.learning?.last;
 $('question').textContent='Your decision: '+latest.choice;$('brief').hidden=true;$('briefing').hidden=true;$('fieldnotes').hidden=true;$('choices').hidden=true;$('lastEffect').hidden=true;$('progress').textContent='CONSEQUENCE';$('decisionScroll').scrollTop=0;
 if(!world||reduced||$('pause').checked||document.hidden){await applyWorld(next,false);fillPopulation();$('choices').hidden=false;return;}
 setJourneyUI(true);
 if(matchMedia('(max-width: 760px)').matches&&!document.fullscreenElement)$('viewport').scrollIntoView({block:'start',behavior:'instant'});
 $('noticePhase').textContent='AT THE AFFECTED LOCATION';$('noticeText').textContent='Your decision is set in motion.';
 try{
  await applyWorld(next,true,(phase)=>{
   if(phase==='detail'){$('noticePhase').textContent='CONSEQUENCE UNFOLDING';$('noticeText').textContent=latest.change;showOutcome(lesson,true);fillPopulation();}
   if(phase==='rise'){$('noticePhase').textContent='RISING ABOVE THE WORLD';}
   if(phase==='observe'){$('noticePhase').textContent='WORLD OVERVIEW';}
   if(phase==='descend'){$('noticePhase').textContent='NEXT LOCATION';$('noticeText').textContent='Heading to '+(decisionLocation(next.theme,next.history.length)?.name||'the next event')+'.';}
   if(phase==='settled')fillPopulation();
  });
 }finally{fillPopulation();setJourneyUI(false);$('choices').hidden=false;}
}
function resetPanelFocus(){ $('decisionScroll').scrollTop=0;if(matchMedia('(max-width: 760px)').matches&&!document.fullscreenElement)$('question').scrollIntoView({block:'start',behavior:'instant'});$('question').focus({preventScroll:true});}
$('mode').onclick=async()=>{if(busy)return;tutorial=!tutorial;draftPlan=null;draftKey=null;quickKey=null;if(tutorial){state=practice();render();}else await load();if(!state?.strategy)resetPanelFocus();};
$('commit').onclick=async()=>{
 if(state?.strategy){await submitStrategy();return;}
 if(busy||selected===null||!state||state.complete)return;busy=true;$('commit').disabled=true;$('mode').disabled=true;const choice=selected;
 try{
  if(tutorial)state=legacyPractice([...state.history,choice]);else{
   const r=await fetch('/api/choice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({day:state.day,step:state.history.length,choice})});
   const data=await r.json();if(!r.ok)throw Error(data.error||'Unable to save decision');state=data;
  }
  $('choices').querySelectorAll('button').forEach(b=>b.disabled=true);message('Your decision is confirmed. Watch the world respond.');
  await showSequence(state);render(false);resetPanelFocus();
 }catch(e){message(e.message+' Reload to restore your saved progress.');}
 finally{busy=false;$('mode').disabled=false;}
};
$('skip').onclick=()=>world?.skip();
$('retryFirst').onclick=()=>{if(!tutorial||busy||state.history.length!==1)return;state=practice();render();resetPanelFocus();};
function closeInspection(){$('inspectCard').hidden=true;world?.clearInspection();for(const b of $('places').querySelectorAll('button'))b.setAttribute('aria-pressed','false');}
$('closeInspect').onclick=closeInspection;
$('home').onclick=()=>world?.home();$('zoomIn').onclick=()=>world?.zoom(.83);$('zoomOut').onclick=()=>world?.zoom(1.2);
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('viewport').requestFullscreen();syncFullscreen();}catch{message('Fullscreen is unavailable on this device.');}};
function setSettings(open){$('settings').hidden=!open;$('settingsToggle').setAttribute('aria-expanded',String(open));}
$('settingsToggle').onclick=()=>setSettings($('settings').hidden);
function syncFullscreen(){const active=document.fullscreenElement===$('viewport');$('full').setAttribute('aria-label',active?'Exit fullscreen':'Fullscreen world');$('full').title=active?'Exit fullscreen':'Fullscreen world';$('full').textContent=active?'×':'⛶';}
document.addEventListener('fullscreenchange',syncFullscreen);syncFullscreen();document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('settings').hidden){setSettings(false);$('settingsToggle').focus();e.preventDefault();}if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});e.preventDefault();}else if(!$('inspectCard').hidden)closeInspection();else if(state?.quick&&!state.complete&&!state.locked&&!busy&&quickIndex>=0){closeQuickPanel();e.preventDefault();}});
$('quality').onchange=()=>world?.quality($('quality').value);$('pause').checked=reduced;$('pause').onchange=()=>{world?.pause($('pause').checked);if($('pause').checked){world?.skip();if(replayControl){replayControl.skip=true;replayControl.paused=false;}}};
let audio=null;
$('sound').onchange=async()=>{try{if(!$('sound').checked){await audio?.ctx.close();audio=null;return;}const ctx=new AudioContext(),buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=buffer.getChannelData(0);let prev=0;for(let i=0;i<data.length;i++){prev=(prev+(Math.random()*2-1)*.045)*.98;data[i]=prev;}const src=ctx.createBufferSource();src.buffer=buffer;src.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=state?.theme==='space'?180:1250;const gain=ctx.createGain();gain.gain.value=.12;src.connect(filter).connect(gain).connect(ctx.destination);src.start();await ctx.resume();audio={ctx,src,filter};}catch{message('Audio is not available.');$('sound').checked=false;}};
$('share').onclick=async()=>{if(!state)return;try{await navigator.clipboard.writeText('BUTTERFLY EFFECT / '+state.day+'\n'+state.title+'\n'+state.ending+' · '+count(state.population.alive)+'/'+count(state.population.initial)+' survived\n'+state.history.map(x=>'ABC'[x]).join(' '));message('Result copied.');}catch{message('Clipboard unavailable.');}};
$('revealOptimal').onclick=async()=>{
 if(!state?.complete||busy)return;const shown=!$('optimalContent').hidden;
 if(shown){$('optimalContent').hidden=true;$('revealOptimal').setAttribute('aria-expanded','false');$('revealOptimal').lastElementChild.textContent='+';return;}
 $('optimalContent').hidden=false;$('revealOptimal').setAttribute('aria-expanded','true');$('revealOptimal').lastElementChild.textContent='−';
 if($('optimalSteps').children.length)return;
 const completed=state,mode=tutorial;$('revealOptimal').disabled=true;$('optimalStatus').textContent='Finding a population-maximizing route…';
 try{
  let solution;if(mode)solution=optimalRoute(tutorialWorld);else{const r=await fetch('/api/optimal',{cache:'no-store'});solution=await r.json();if(!r.ok)throw Error(solution.error||'Could not load solution.');if(solution.day!==completed.day)throw Error('The daily edition changed. Reload to continue.');}
  if(state!==completed)return;
  const difference=solution.population.alive-completed.population.alive;
  $('optimalStatus').textContent=count(solution.population.alive)+' / '+count(solution.population.initial)+' survive optimally'+(difference>0?' · '+count(difference)+' more than your run':' · You matched the best result');
  $('optimalNote').textContent=solution.tieNote+' Choices follow the alternative history, so later prompts may differ.';
  $('optimalSteps').replaceChildren(...solution.steps.map(step=>{const li=document.createElement('li'),head=document.createElement('strong'),q=document.createElement('p'),p=document.createElement('p'),d=document.createElement('div');head.textContent=step.letter+' · '+step.choice;q.className='optimalQuestion';q.textContent=step.question;p.textContent=count(step.alive)+' remain · '+(step.lost?count(step.lost)+' lost':'No lives lost')+'. '+step.change;tradeoffs(d,step);li.append(q,head,p,d);if(step.lost){const why=document.createElement('p');why.textContent=step.why;li.append(why);}return li;}));
 }catch(e){if(state===completed)$('optimalStatus').textContent=e.message;}
 finally{if(state===completed)$('revealOptimal').disabled=false;}
};
function inspectObservation(id){
 const observations=state.observations||state.learning?.briefing?.observations||[],o=observations.find(x=>x.id===id);if(!o)return;
 if(world?.inspectObservation)world.inspectObservation(id,true);else showInspection({id:o.site,name:o.title},o.text);
}
function refreshQuickMap(){
 const active=!!(state?.quick&&!state.complete&&!state.locked&&!replayControl);
 $('mapDispatch').hidden=!active;
 if(!active){world?.setDecisionSites?.();return;}
 const tasks=state.strategy.tasks,choices=quickChoices??Array(tasks.length).fill(null),n=choices.filter(c=>c!==null).length;
 $('mapProgress').textContent=n+' / '+tasks.length;
 $('reviewOrders').hidden=n!==tasks.length;$('reviewOrders').textContent=tutorial||state.mode==='demo'?'Watch result →':'Submit choices →';
 $('locationList').replaceChildren(...tasks.map(task=>{
  const b=document.createElement('button');b.type='button';b.dataset.task=String(task.id);
  const label=document.createElement('span');label.textContent=task.location;const status=document.createElement('span');status.className='locationStatus';status.textContent=choices[task.id]!==null?'✓':'◆';status.setAttribute('aria-hidden','true');
  b.append(label,status);b.setAttribute('aria-label',task.location+(choices[task.id]!==null?' — choice saved':' — make decision'));b.onclick=()=>openQuickPanel(task.id);return b;
 }));
 world?.setDecisionSites?.(tasks,choices,quickIndex,openQuickPanel);
}
function closeQuickPanel(returnToMap=false){
 if(busy||!state?.quick||state.complete||state.locked)return;
 quickIndex=-1;closeInspection();document.body.classList.remove('quickPanelOpen');$('strategyPanel').replaceChildren();refreshQuickMap();if(returnToMap)world?.home();
}
function openQuickPanel(i){
 if(busy||!state?.quick||state.complete||state.locked)return;
 if(!Number.isInteger(i)||i<0||i>state.total||i===state.total&&!quickChoices.every(c=>c!==null))return;
 quickIndex=i;$('locationMenu').open=false;closeInspection();paintQuick();refreshQuickMap();const h=$('strategyPanel').querySelector('h2');h?.setAttribute('tabindex','-1');h?.focus({preventScroll:true});
}
function paintQuick(){
 const visible=state.complete||state.locked||quickIndex>=0;
 document.body.classList.toggle('quickPanelOpen',visible);
 if(!visible){$('strategyPanel').replaceChildren();return;}
 mountQuick($('strategyPanel'),state,quickChoices,quickIndex,{
  go:openQuickPanel,close:closeQuickPanel,
  choose:c=>{if(busy||quickIndex<0||quickIndex>=state.total)return;quickChoices[quickIndex]=c;try{sessionStorage.setItem('be-quick:'+quickKey,JSON.stringify(quickChoices));}catch{}closeQuickPanel(true);},
  inspect:inspectObservation,submit:submitQuick,
  retry:()=>{quickChoices=null;quickKey=null;if(tutorial){state=practice();render();}else load();},
  continue:()=>{try{localStorage.setItem('be-last-reveal',state.day);}catch{}quickKey=null;quickChoices=null;load();}
 });
 $('decisionScroll').scrollTop=0;
}
$('reviewOrders').onclick=()=>openQuickPanel(state.total);
function renderQuick(){
 const key=state.day+':'+state.theme,first=key!==quickKey;
 document.body.classList.add('strategyMode','quickMode');$('strategyPanel').hidden=false;$('title').textContent=state.title;$('mode').textContent=tutorial?(demoAvailable?'Demo world':'Daily world'):'Tutorial';$('mode').hidden=state.mode==='reveal';$('commit').hidden=true;$('share').hidden=true;fillPopulation();setSettings(false);closeInspection();
 if(first||!quickChoices){quickKey=key;quickChoices=Array(state.total).fill(null);quickIndex=-1;if(!state.complete&&!state.locked)try{const saved=JSON.parse(sessionStorage.getItem('be-quick:'+key)||'null');if(Array.isArray(saved)&&saved.length===state.total&&saved.every(x=>x===null||Number.isInteger(x)&&x>=0&&x<3))quickChoices=saved;}catch{}}
 message('');paintQuick();refreshQuickMap();const current=state;applyWorld(state,false).then(()=>{if(state===current)refreshQuickMap();});
}
async function submitQuick(){
 if(busy||!quickChoices?.every(c=>c!==null)||state.complete||state.locked)return;
 busy=true;$('mode').disabled=true;const panel=$('strategyPanel');panel.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{
  let next;if(tutorial){const spec=state.strategy,choices=quickChoices;const plan=choices.map((choice,i)=>({choice,start:Math.min(PRACTICE_SOLUTION[i].start,spec.horizon-spec.tasks[i].options[choice].duration)}));const w={...tutorialWorld,dispatch:true};next={...strategyView(w,'Practice',plan),quick:true,solution:solutionFor(w,PRACTICE_SOLUTION)};}
  else{const r=await fetch('/api/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({day:state.day,choices:quickChoices})});next=await r.json();if(!r.ok)throw Error(next.error||'Unable to save choices.');}
  try{sessionStorage.removeItem('be-quick:'+quickKey);}catch{}state=next;quickChoices=null;if(next.locked){render();}else await replayStrategy(next,true);
 }catch(e){message(e.message);panel.querySelectorAll('button').forEach(b=>b.disabled=false);}
 finally{busy=false;$('mode').disabled=false;}
}
function renderStrategy(){
 const demo=state.mode==='demo',replayable=tutorial||demo;
 document.body.classList.remove('quickMode','quickPanelOpen');$('mapDispatch').hidden=true;world?.setDecisionSites?.();$('mode').hidden=false;document.body.classList.add('strategyMode');$('strategyPanel').hidden=false;$('mode').textContent=tutorial?(demoAvailable?'Demo world':'Daily world'):'Tutorial';$('title').textContent=state.title;fillPopulation();$('inspectCard').hidden=true;setSettings(false);
 const key=state.day+':'+state.theme+':v'+state.strategy.version;if(!draftPlan||draftKey!==key){draftPlan=Array(state.total).fill(null);draftKey=key;if(!tutorial&&!state.complete)try{const saved=JSON.parse(sessionStorage.getItem('be-plan:'+key)||'null');if(Array.isArray(saved)&&saved.length===state.total)draftPlan=saved;}catch{}}
 $('commit').hidden=state.complete;$('commit').disabled=true;$('commit').textContent='Submit plan & start crisis';$('share').hidden=!state.complete||tutorial;
 mountStrategy($('strategyPanel'),state,draftPlan,{inspect:inspectObservation,visit:site=>{closeInspection();world?.visit(site);},changed:(ok,plan)=>{$('commit').disabled=!ok;if(!tutorial)try{sessionStorage.setItem('be-plan:'+key,JSON.stringify(plan));}catch{}},replay:()=>replayStrategy(state),retry:replayable?()=>{draftPlan=null;draftKey=null;if(tutorial){state=practice();render();}else load();}:null,optimal:async()=>{if(tutorial)return solutionFor(tutorialWorld,PRACTICE_SOLUTION);if(demo)return state.demoSolution;const r=await fetch('/api/optimal',{cache:'no-store'}),s=await r.json();if(!r.ok)throw Error(s.error);return s;}});
 message(state.complete?(replayable?'Replay anytime':'Your one daily plan is complete. Return tomorrow.'):demo?'Demo · replay anytime':'');
 $('decisionScroll').scrollTop=0;applyWorld(state,false);
}
async function submitStrategy(){
 if(busy||!state||state.complete||!draftPlan?.every(Boolean))return;busy=true;$('commit').disabled=true;$('mode').disabled=true;let result;
 try{
  if(tutorial)result=strategyView(tutorialWorld,'Practice',draftPlan);
  else{const r=await fetch('/api/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({day:state.day,plan:draftPlan})});result=await r.json();if(!r.ok)throw Error(result.error||'Unable to submit plan.');}
  if(!tutorial)try{sessionStorage.removeItem('be-plan:'+draftKey);}catch{}state=result;await replayStrategy(result,true);
 }catch(e){message(e.message);$('commit').disabled=false;}
 finally{busy=false;$('mode').disabled=false;}
}
async function replayStrategy(result,alreadyBusy=false){
 if(replayControl||(!alreadyBusy&&busy))return;busy=true;$('mode').disabled=true;$('commit').hidden=true;$('share').hidden=true;
 $('inspectCard').hidden=true;$('decisionScroll').scrollTop=0;const control={paused:false,skip:reduced||$('pause').checked};replayControl=control;
 document.body.classList.add('strategyMode');if(result.quick){document.body.classList.add('quickMode','quickPanelOpen');$('mapDispatch').hidden=true;world?.setDecisionSites?.();}$('strategyPanel').hidden=false;$('title').textContent=result.title;$('mode').hidden=result.mode==='reveal';const update=mountReplay($('strategyPanel'),result,{pause:()=>control.paused=!control.paused,skip:()=>{control.skip=true;control.paused=false;}});
 world?.home();message('Watching the submitted plan. No changes can be made.');
 try{
  for(const frame of result.replay){
   if(control.skip)break;
   while(control.paused&&!control.skip)await new Promise(r=>setTimeout(r,100));if(control.skip)break;
   update(frame);fillPopulation(frame.population);
   if(world?.applyReplay)world.applyReplay({...result,...frame,complete:false,observations:[],simulating:true});
   await new Promise(r=>setTimeout(r,result.quick?(frame.events.some(e=>e.type==='hazard')?550:frame.events.length?220:55):frame.events.some(e=>e.type==='hazard')?1050:frame.events.length?650:Math.max(140,Math.min(400,8000/result.strategy.horizon))));
  }
 }finally{replayControl=null;state=result;render();if(!alreadyBusy){busy=false;$('mode').disabled=false;}}
}
init3D();load();
