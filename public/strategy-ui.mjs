import {planCheck,dayLabel,dayDuration} from './strategy-engine.mjs';
const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
const button=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b;};
const count=n=>Number(n).toLocaleString('en-US');
const shortDay=t=>'D'+(t/2);
export function mountStrategy(panel,state,plan,hooks){
 panel.replaceChildren();
 const spec=state.strategy;
 if(state.complete){
  panel.append(el('p','CRISIS RESOLVED'+(state.mode==='demo'?' · DEMO':''),'kicker'),el('h2',state.ending),el('p',count(state.population.alive)+' of '+count(state.population.initial)+' survived over '+spec.days+' days.','strategyIntro'));
  const hazards=state.events.filter(e=>e.type==='hazard'),worst=[...hazards].sort((a,b)=>b.lost-a.lost)[0];
  const summary=el('section',undefined,'strategySummary');summary.append(el('h3','Largest population loss'),el('p',worst?.lost?dayLabel(worst.time)+' · '+worst.choice+' · '+count(worst.lost)+' lost':'Every life was preserved.'));
  if(worst?.lost)summary.append(el('p',worst.effect),...(worst.unfinished?[el('p',worst.unfinished.title+' was not finished until '+dayLabel(worst.unfinished.end)+'.')]:[]));
  panel.append(summary);const damage=el('section',undefined,'strategySummary');damage.append(el('h3','Damage assessment'),el('p',count(state.damage.unavoidable)+' unavoidable losses · '+count(state.damage.preventable)+' additional losses'),el('p',count(state.damage.minimumLoss)+' is the minimum possible loss in this crisis. '+count(state.damage.bestPossible-state.population.alive)+' more people could have survived.'));panel.append(damage);
  const actions=el('div',undefined,'strategyActions');
  actions.append(button('Replay the crisis',hooks.replay),button('View optimal schedule',async()=>{
   const out=panel.querySelector('.optimalSchedule');out.hidden=!out.hidden;if(out.hidden||out.dataset.loaded)return;
   out.textContent='Loading…';try{
    const s=await hooks.optimal();out.replaceChildren(el('h3',count(s.population.alive)+' / '+count(s.population.initial)+' survive'),el('p',count(s.damage.minimumLoss)+' minimum losses · '+count(s.population.alive-state.population.alive)+' more survivors than your plan.'),el('p',s.tieNote));
    for(const step of s.steps)out.append(el('p',dayLabel(step.start)+'–'+dayLabel(step.end)+' · '+step.choice+' · '+step.location));
    out.dataset.loaded='true';
   }catch(e){out.textContent=e.message;}
  }));
  if(hooks.retry)actions.append(button('Plan again',hooks.retry));
  panel.append(actions);const opt=el('section',undefined,'optimalSchedule');opt.hidden=true;panel.append(opt);
  panel.append(el('h3','Your timeline'));renderTimeline(panel,spec,state.plan);
  const log=el('div',undefined,'strategyLog');
  for(const event of state.events)log.append(eventCard(event));
  const history=el('details',undefined,'forecast strategyHistory');history.open=true;history.append(el('summary','Consequence timeline'),log);const bottom=el('div',undefined,'bottomDetails');bottom.append(history);panel.append(bottom);return;
 }
 panel.append(el('p',state.mode==='demo'?'DEMO · REPLAY ANYTIME':'CITY MANAGEMENT','kicker'),el('h2',spec.days+'-day response plan'));
 const timeline=el('section',undefined,'planningTimeline');timeline.append(el('h3','Crew schedule · 2 available'));const chart=el('div');timeline.append(chart);
 const status=el('p',undefined,'scheduleStatus');status.setAttribute('aria-live','polite');timeline.append(status);panel.append(timeline);
 const navigation=el('nav',undefined,'decisionNavigation');navigation.setAttribute('aria-label','Decision locations');
 const previous=button('←',()=>go(active-1),'decisionArrow'),next=button('→',()=>go(active+1),'decisionArrow');
 previous.setAttribute('aria-label','Previous decision');next.setAttribute('aria-label','Next decision');
 const location=el('select');location.setAttribute('aria-label','Jump to decision');navigation.append(previous,location,next);
 const cards=el('div',undefined,'taskCards');panel.append(cards);
 const drafts=plan.map(a=>a?{...a}:{choice:null,start:null}),cardList=[],optionList=[],timeRows=[];
 let active=0;
 function go(index,move=true){
  const focused=navigation.contains(document.activeElement)?document.activeElement:null;
  active=(index+spec.tasks.length)%spec.tasks.length;
  cardList[active].insertBefore(navigation,timeRows[active]);
  cardList.forEach((card,i)=>{card.hidden=i!==active;});
  location.value=String(active);
  if(focused)focused.focus({preventScroll:true});
  if(move)hooks.visit?.(spec.tasks[active].site);
 }
 location.onchange=()=>go(Number(location.value));
 const agenda=el('details',undefined,'forecast agenda');agenda.open=true;agenda.append(el('summary','Scheduled orders'));
 const agendaList=el('div',undefined,'orderList');agenda.append(agendaList);
 function refresh(){
  const candidate=drafts.map(a=>a.choice===null||a.start===null?null:{choice:a.choice,start:a.start});
  for(let i=0;i<plan.length;i++)plan[i]=candidate[i];
  const c=planCheck(spec,plan,true);chart.replaceChildren();renderTimeline(chart,spec,plan,i=>go(i));
  status.textContent=(c.count??plan.filter(Boolean).length)+' / '+plan.length+' scheduled · '+(c.ok?'Ready to submit':c.error);
  status.classList.toggle('invalid',!c.ok&&c.occupancy.some(n=>n>spec.crews));
  optionList.forEach((o,i)=>{o.textContent=(i+1)+' / '+spec.tasks.length+' · '+spec.tasks[i].location+(plan[i]?' ✓':'');});
  agendaList.replaceChildren();
  const orders=plan.map((a,i)=>a?{...a,i}:null).filter(Boolean).sort((a,b)=>a.start-b.start||a.i-b.i);
  if(!orders.length)agendaList.append(el('p','No orders scheduled.','strategyInstructions'));
  for(const a of orders){const task=spec.tasks[a.i],end=a.start+task.options[a.choice].duration,b=button('',()=>go(a.i),'orderRow');b.append(el('time',dayLabel(a.start)+'–'+dayLabel(end)),el('span',task.options[a.choice].title),el('span','↗','orderEdit'));agendaList.append(b);}
  hooks.changed(c.ok,plan);
 }
 for(const task of spec.tasks){
  const i=task.id,card=el('section',undefined,'taskCard'),heading=el('div',undefined,'taskHeading');
  heading.append(el('span',task.location),el('time','Forecast '+dayLabel(task.deadline)));
  card.append(heading,el('h3',task.question),button('Inspect local evidence',()=>hooks.inspect('report-'+i),'smallAction'));
  const options=el('div',undefined,'orderChoices');options.setAttribute('role','group');options.setAttribute('aria-label',task.location+' action');
  const start=el('select');start.setAttribute('aria-label',task.location+' start day');
  const earlier=button('−½ day',()=>shift(-1),'scheduleShift'),later=button('+½ day',()=>shift(1),'scheduleShift');
  const timeRow=el('div',undefined,'taskFields');
  const finish=el('p',undefined,'orderTiming');
  const clear=button('Clear order',()=>{drafts[i]={choice:null,start:null};populate();refresh();},'smallAction clearOrder');
  const buttons=task.options.map((o,c)=>{const b=button('',()=>{drafts[i].choice=c;populate();refresh();},'orderChoice');b.dataset.choice=String(c);b.append(el('span',o.title),el('small',dayDuration(o.duration)));options.append(b);return b;});
  function syncTime(){
   const a=drafts[i],duration=a.choice===null?0:task.options[a.choice].duration;
   earlier.disabled=a.start===null||a.start===0;later.disabled=a.start===null||a.start+duration>=spec.horizon;
   finish.textContent=a.choice===null?'Choose an action.':a.start===null?'Assign a start day.':dayLabel(a.start)+' → '+dayLabel(a.start+duration);
   clear.hidden=a.choice===null&&a.start===null;
  }
  function populate(){
   const a=drafts[i];buttons.forEach((b,c)=>b.setAttribute('aria-pressed',String(a.choice===c)));
   start.replaceChildren(new Option('Start day',''));
   const duration=a.choice===null?1:task.options[a.choice].duration;
   for(let t=0;t<=spec.horizon-duration;t++)start.append(new Option(dayLabel(t)+' → '+dayLabel(t+duration),String(t)));
   if(a.start!==null&&a.start>spec.horizon-duration)a.start=null;
   start.value=a.start===null?'':String(a.start);start.disabled=a.choice===null;syncTime();
  }
  function shift(delta){const a=drafts[i];if(a.choice===null||a.start===null)return;a.start=Math.max(0,Math.min(spec.horizon-task.options[a.choice].duration,a.start+delta));start.value=String(a.start);syncTime();refresh();}
  start.onchange=()=>{drafts[i].start=start.value===''?null:Number(start.value);syncTime();refresh();};
  const shiftRow=el('div',undefined,'scheduleShifts');shiftRow.append(earlier,later);
  timeRow.append(start,shiftRow,finish,clear);card.append(options,timeRow);cards.append(card);cardList.push(card);timeRows.push(timeRow);
  const option=new Option(task.location,String(i));location.append(option);optionList.push(option);populate();
 }
 panel.append(agenda);
 const resources=el('details',undefined,'forecast');resources.append(el('summary','Investigate locations ↗'));
 for(const o of state.observations)resources.append(button(o.title,()=>hooks.inspect(o.id),'inspectResource'));
 const forecast=el('details',undefined,'forecast');forecast.append(el('summary','Crisis forecast'));
 for(const task of spec.tasks){const row=el('div',undefined,'forecastRow');row.append(el('time',dayLabel(task.deadline)),el('span',task.question),button('View',()=>go(task.id),'smallAction'));forecast.append(row);}
 const bottom=el('div',undefined,'bottomDetails');bottom.append(forecast,resources);panel.append(bottom);go(0,false);refresh();
}
export function eventCard(e){
 const row=el('div',undefined,'strategyEvent '+e.type);row.append(el('span',dayLabel(e.time)+' · '+({start:'WORK STARTED',finish:'WORK COMPLETED',hazard:'CRISIS EVENT'}[e.type]),'kicker'),el('strong',e.choice),el('p',e.effect));
 if(e.gains?.length)row.append(el('small','Gained: '+e.gains.join(' · ')));
 if(e.costs?.length)row.append(el('small','Used: '+e.costs.join(' · ')));
 if(e.unfinished&&e.lost)row.append(el('small','Related work was not ready until '+dayLabel(e.unfinished.end)+'.'));
 return row;
}
export function renderTimeline(host,spec,plan,onSelect){
 const wrap=el('div',undefined,'timelineWrap'),grid=el('div',undefined,'timelineGrid');grid.style.setProperty('--slots',spec.horizon);
 const ticks=el('div',undefined,'timeTicks'),interval=spec.days<=10?4:spec.days<=21?8:12;for(let t=0;t<=spec.horizon;t++){if(t!==0&&t!==spec.horizon&&(t%interval!==0||spec.horizon-t<interval/2))continue;const mark=el('span',shortDay(t));mark.style.left=(t/spec.horizon*100)+'%';ticks.append(mark);}grid.append(ticks);
 const sorted=plan.map((a,i)=>a?{...a,i,end:a.start+spec.tasks[i].options[a.choice].duration}:null).filter(Boolean).sort((a,b)=>a.start-b.start||a.i-b.i);
 const lanes=[[],[]],overflow=[];for(const a of sorted){const lane=lanes.find(l=>!l.length||l.at(-1).end<=a.start);(lane||overflow).push(a);}
 for(let j=0;j<lanes.length;j++){
  const track=el('div',undefined,'crewTrack');track.setAttribute('aria-label','Crew '+(j+1));
  for(const a of lanes[j]){const bar=onSelect?button(spec.tasks[a.i].location,()=>onSelect(a.i),'crewBar'):el('span',spec.tasks[a.i].location,'crewBar');bar.style.left=(a.start/spec.horizon*100)+'%';bar.style.width=((a.end-a.start)/spec.horizon*100)+'%';bar.title=spec.tasks[a.i].options[a.choice].title+' · '+dayLabel(a.start)+'–'+dayLabel(a.end);track.append(bar);}
  grid.append(track);
 }
 const conflicts=el('div',undefined,'conflictTrack');for(const a of overflow){const bar=onSelect?button('Conflict',()=>onSelect(a.i),'crewBar conflict'):el('span','Conflict','crewBar conflict');bar.style.left=(a.start/spec.horizon*100)+'%';bar.style.width=((a.end-a.start)/spec.horizon*100)+'%';bar.title=spec.tasks[a.i].location;conflicts.append(bar);}if(overflow.length)grid.append(conflicts);
 const events=el('div',undefined,'forecastTrack');for(const task of spec.tasks){const mark=el('span','◆');mark.style.left=(task.deadline/spec.horizon*100)+'%';mark.title=dayLabel(task.deadline)+' '+task.question;events.append(mark);}grid.append(events);wrap.append(grid);host.append(wrap);
}
export function mountReplay(panel,state,hooks){
 panel.replaceChildren(el('p','CRISIS SIMULATION','kicker'),el('h2','The clock is running'));
 const time=el('div','Day 0 / '+state.strategy.days,'replayClock'),bar=el('progress');bar.max=state.strategy.horizon;bar.value=0;
 const active=el('p','', 'strategyActive'),log=el('div',undefined,'strategyLog replayLog'),controls=el('div',undefined,'strategyActions'),pause=button('Pause',()=>{const p=hooks.pause();pause.textContent=p?'Resume':'Pause';});controls.append(pause,button('Skip to result',hooks.skip));panel.append(time,bar,active,controls,log);
 return frame=>{time.textContent=dayLabel(frame.strategyTime)+' / '+state.strategy.days;bar.value=frame.strategyTime;active.textContent=frame.active.length?'Working: '+frame.active.map(a=>a.title+' (until '+dayLabel(a.end)+')').join(' · '):'No crews working';for(const e of frame.events)log.prepend(eventCard(e));};
}

export function mountQuick(panel,state,choices,index,hooks){
 panel.replaceChildren();
 const replayable=state.mode==='demo'||state.day==='Practice';
 if(state.locked){
  panel.append(el('p','CHOICES SEALED','kicker'),el('h2','Your world is in motion.'),el('p','Return tomorrow to see what your decisions changed.','quickDescription'));
  const date=new Date(state.revealAt);panel.append(el('p','Results unlock '+new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'}).format(date)+'.','quickSubtle'));return;
 }
 if(state.complete){
  panel.append(el('p',state.mode==='reveal'?'YOUR LAST WORLD':'CRISIS RESOLVED','kicker'),el('h2',count(state.population.alive)+' survived'),el('p',count(state.population.lost)+' lives lost · '+state.strategy.days+' simulated days','quickDescription'));
  const worst=state.events.filter(e=>e.type==='hazard').sort((a,b)=>b.lost-a.lost)[0];
  if(worst?.lost)panel.append(el('p',worst.choice+': '+worst.effect,'quickLesson'));
  const details=el('details',undefined,'quickDetails');details.append(el('summary','View optimal choices & consequences'));
  const opt=state.solution;if(opt){details.append(el('p',count(opt.population.alive)+' was the best achievable population. '+count(Math.max(0,opt.population.alive-state.population.alive))+' more could have survived.'));const list=el('ol');for(const step of opt.steps)list.append(el('li',step.location+' — '+step.choice));details.append(list);}
  const timeline=el('details',undefined,'quickDetails');timeline.append(el('summary','Consequence timeline'));for(const e of state.events.filter(e=>e.type!=='start'))timeline.append(eventCard(e));
  panel.append(details,timeline);
  if(state.mode==='reveal')panel.append(button('Enter today’s world →',hooks.continue,'quickPrimary'));
  else if(replayable)panel.append(button('Play again',hooks.retry,'quickPrimary'));
  return;
 }
 const total=state.strategy.tasks.length,selected=choices.filter(c=>c!==null).length;
 if(index===total){
  panel.append(el('p',selected+' / '+total+' DECISIONS','kicker'),el('h2','Ready to send your orders?'),el('p',replayable?'Watch the consequences immediately.':'Your results unlock with tomorrow’s world.','quickDescription'));
  panel.append(button(replayable?'Watch the result →':'Submit today’s choices →',hooks.submit,'quickPrimary'),button('← Edit last choice',()=>hooks.go(total-1),'quickBack'));return;
 }
 const task=state.strategy.tasks[index];
 panel.append(el('p',(index+1)+' / '+total+' · '+task.location,'kicker'),el('h2',task.question));
 const row=el('div',undefined,'quickChoices');
 task.options.forEach((o,c)=>{const b=button('',()=>hooks.choose(c),'quickChoice');b.append(el('span',o.title),el('small',dayDuration(o.duration)));b.setAttribute('aria-pressed',String(choices[index]===c));row.append(b);});
 panel.append(row);
 const nav=el('div',undefined,'quickNav');if(index>0)nav.append(button('← Previous',()=>hooks.go(index-1),'quickBack'));
 const inspect=button('Inspect this location ↗',()=>hooks.inspect('report-'+index),'quickBack');nav.append(inspect);
 if(choices[index]!==null)nav.append(button('Next →',()=>hooks.go(index+1),'quickBack'));panel.append(nav);
}
