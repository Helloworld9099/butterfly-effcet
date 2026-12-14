import {planCheck,dayLabel,dayDuration} from './strategy-engine.mjs';
const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
const button=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b;};
const count=n=>Number(n).toLocaleString('en-US');
const shortDay=t=>'D'+(t/2);
export function mountStrategy(panel,state,plan,hooks){
 panel.replaceChildren();
 const spec=state.strategy;
 if(state.complete){
  panel.append(el('p','CRISIS RESOLVED','kicker'),el('h2',state.ending),el('p',count(state.population.alive)+' of '+count(state.population.initial)+' survived over '+spec.days+' days.','strategyIntro'));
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
  panel.append(log);return;
 }
 panel.append(el('p','CRISIS PLANNING','kicker'),el('h2','Plan the next '+spec.days+' days'),el('p',state.intro,'strategyIntro'),el('p','Inspect the world. Choose one action at every site and decide when it begins. Two crews can work at once. Schedule work in half-day increments from Day 0. Benefits arrive when work finishes. Some damage is beyond your control; minimize further losses. The clock starts only when you submit.','strategyInstructions'));
 const forecast=el('details',undefined,'forecast');forecast.open=false;forecast.append(el('summary','Crisis forecast'));
 for(const task of spec.tasks){const row=el('div',undefined,'forecastRow');row.append(el('time',dayLabel(task.deadline)),el('span',task.question),button('Inspect',()=>hooks.inspect('report-'+task.id),'smallAction'));forecast.append(row);}
 panel.append(forecast);
 const resources=el('details',undefined,'forecast');resources.append(el('summary','Inspect infrastructure & reserves'));
 for(const o of state.observations.filter(o=>o.id.startsWith('system-')))resources.append(button(o.title,()=>hooks.inspect(o.id),'inspectResource'));
 panel.append(resources);
 const timeline=el('section',undefined,'planningTimeline');timeline.append(el('h3','Crew schedule'));const chart=el('div');timeline.append(chart);
 const status=el('p',undefined,'scheduleStatus');status.setAttribute('aria-live','polite');timeline.append(status);panel.append(timeline);
 const cards=el('div',undefined,'taskCards');panel.append(cards);
 const drafts=plan.map(a=>a?{...a}:{choice:null,start:null});
 const refresh=()=>{
  const candidate=drafts.map(a=>a.choice===null||a.start===null?null:{choice:a.choice,start:a.start});
  for(let i=0;i<plan.length;i++)plan[i]=candidate[i];
  const c=planCheck(spec,plan,true);chart.replaceChildren();renderTimeline(chart,spec,plan);
  status.textContent=(c.count??plan.filter(Boolean).length)+' / '+plan.length+' scheduled · '+(c.ok?'Ready to submit':c.error);
  status.classList.toggle('invalid',c.occupancy.some(n=>n>spec.crews));hooks.changed(c.ok,plan);
 };
 for(const task of spec.tasks){
  const i=task.id,card=el('section',undefined,'taskCard'),heading=el('div',undefined,'taskHeading');heading.append(el('span',task.location),el('time','Forecast '+dayLabel(task.deadline)));card.append(heading,el('h3',task.question),button('Inspect local evidence',()=>hooks.inspect('report-'+i),'smallAction'));
  const choice=el('select');choice.setAttribute('aria-label',task.location+' action');choice.append(new Option('Choose an action',''));for(let c=0;c<3;c++){const o=task.options[c];choice.append(new Option(o.title+' · '+dayDuration(o.duration),String(c)));}choice.value=drafts[i].choice===null?'':String(drafts[i].choice);
  const start=el('select');start.setAttribute('aria-label',task.location+' start day');
  const populate=()=>{start.replaceChildren(new Option('Start day',''));const duration=drafts[i].choice===null?1:task.options[drafts[i].choice].duration;for(let t=0;t<=spec.horizon-duration;t++)start.append(new Option(dayLabel(t)+' → '+dayLabel(t+duration),String(t)));if(drafts[i].start!==null&&drafts[i].start>spec.horizon-duration)drafts[i].start=null;start.value=drafts[i].start===null?'':String(drafts[i].start);start.disabled=drafts[i].choice===null;};
  choice.onchange=()=>{drafts[i].choice=choice.value===''?null:Number(choice.value);populate();refresh();};
  start.onchange=()=>{drafts[i].start=start.value===''?null:Number(start.value);refresh();};
  populate();const row=el('div',undefined,'taskFields');row.append(choice,start);card.append(row);cards.append(card);
 }
 refresh();
}
export function eventCard(e){
 const row=el('div',undefined,'strategyEvent '+e.type);row.append(el('span',dayLabel(e.time)+' · '+({start:'WORK STARTED',finish:'WORK COMPLETED',hazard:'CRISIS EVENT'}[e.type]),'kicker'),el('strong',e.choice),el('p',e.effect));
 if(e.gains?.length)row.append(el('small','Gained: '+e.gains.join(' · ')));
 if(e.costs?.length)row.append(el('small','Used: '+e.costs.join(' · ')));
 if(e.unfinished&&e.lost)row.append(el('small','Related work was not ready until '+dayLabel(e.unfinished.end)+'.'));
 return row;
}
export function renderTimeline(host,spec,plan){
 const wrap=el('div',undefined,'timelineWrap'),grid=el('div',undefined,'timelineGrid');grid.style.setProperty('--slots',spec.horizon);
 const ticks=el('div',undefined,'timeTicks'),interval=spec.days<=10?4:spec.days<=21?8:12;for(let t=0;t<=spec.horizon;t++){if(t!==0&&t!==spec.horizon&&(t%interval!==0||spec.horizon-t<interval/2))continue;const mark=el('span',shortDay(t));mark.style.left=(t/spec.horizon*100)+'%';ticks.append(mark);}grid.append(ticks);
 const sorted=plan.map((a,i)=>a?{...a,i,end:a.start+spec.tasks[i].options[a.choice].duration}:null).filter(Boolean).sort((a,b)=>a.start-b.start||a.i-b.i);
 const lanes=[[],[]],overflow=[];for(const a of sorted){const lane=lanes.find(l=>!l.length||l.at(-1).end<=a.start);(lane||overflow).push(a);}
 for(let j=0;j<lanes.length;j++){
  const track=el('div',undefined,'crewTrack');track.setAttribute('aria-label','Crew '+(j+1));
  for(const a of lanes[j]){const bar=el('span',spec.tasks[a.i].location,'crewBar');bar.style.left=(a.start/spec.horizon*100)+'%';bar.style.width=((a.end-a.start)/spec.horizon*100)+'%';bar.title=spec.tasks[a.i].options[a.choice].title+' · '+dayLabel(a.start)+'–'+dayLabel(a.end);track.append(bar);}
  grid.append(track);
 }
 const conflicts=el('div',undefined,'conflictTrack');for(const a of overflow){const bar=el('span','Conflict','crewBar conflict');bar.style.left=(a.start/spec.horizon*100)+'%';bar.style.width=((a.end-a.start)/spec.horizon*100)+'%';bar.title=spec.tasks[a.i].location;conflicts.append(bar);}if(overflow.length)grid.append(conflicts);
 const events=el('div',undefined,'forecastTrack');for(const task of spec.tasks){const mark=el('span','◆');mark.style.left=(task.deadline/spec.horizon*100)+'%';mark.title=dayLabel(task.deadline)+' '+task.question;events.append(mark);}grid.append(events);wrap.append(grid);host.append(wrap);
}
export function mountReplay(panel,state,hooks){
 panel.replaceChildren(el('p','CRISIS SIMULATION','kicker'),el('h2','The clock is running'));
 const time=el('div','Day 0 / '+state.strategy.days,'replayClock'),bar=el('progress');bar.max=state.strategy.horizon;bar.value=0;
 const active=el('p','', 'strategyActive'),log=el('div',undefined,'strategyLog replayLog'),controls=el('div',undefined,'strategyActions'),pause=button('Pause',()=>{const p=hooks.pause();pause.textContent=p?'Resume':'Pause';});controls.append(pause,button('Skip to result',hooks.skip));panel.append(time,bar,active,controls,log);
 return frame=>{time.textContent=dayLabel(frame.strategyTime)+' / '+state.strategy.days;bar.value=frame.strategyTime;active.textContent=frame.active.length?'Working: '+frame.active.map(a=>a.title+' (until '+dayLabel(a.end)+')').join(' · '):'No crews working';for(const e of frame.events)log.prepend(eventCard(e));};
}
