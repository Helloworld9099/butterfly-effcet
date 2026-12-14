import {EXPEDITIONS,scenePlaces} from './expedition-scenes.mjs';
// Stable event IDs are derived from the saved choice indices, not presentation text.
export const EFFECTS={
 river:[['wetlands','levees','warnings'],['release','hold','schedule'],['evacuate','pumps','floodplain'],['marketOpen','marketClosed','corridors'],['reinforce','absorb','community'],['rebuild','riverbank','resilient']],
 space:[['seal','engineer','oxygen'],['dim','cells','labOff'],['signal','listen','relay'],['coolant','labShutdown','volunteers'],['lifeboats','holdOrbit','telemetry'],['dock','stabilize','transfer']],
 village:[['reservoir','electricPumps','ration'],['repairBridge','generator','drainage'],['mainRoute','mountainRoute','supplies']]
};
export const PLACES={
 river:[
 {id:'wetlands',name:'Wetland reserve',pos:[-15,0.4,24],note:'Wetlands slow floodwater. Healthy vegetation reduces downstream exposure; restoration consumes funds.'},
 {id:'dam',name:'Reservoir gates',pos:[0,1.8,-33],note:'Releasing water eases reservoir pressure but raises downstream water. Holding it protects the town while stressing the reservoir.'},
 {id:'district',name:'Lower district',pos:[19,1.6,18],note:'Low-lying homes depend on wetlands, barriers and emergency preparation. Evacuating residents sacrifices resources.'},
 {id:'market',name:'Market square',pos:[29,2,-9],note:'Commerce replenishes supplies. Opening flooded streets puts people at risk; safe corridors trade throughput for safety.'},
 {id:'bridge',name:'River crossing',pos:[0,3,-5],note:'This crossing connects farms to the city. High water and redirected flow threaten access.'},
 {id:'emergency',name:'Response depot',pos:[22,2,13],note:'Crews and vehicles depend on resources. Warning residents early improves evacuation readiness.'},
 {id:'farms',name:'Farmland',pos:[-24,1,-18],note:'Farmers need water, but releasing it too quickly increases the flood crest.'}
 ],
 space:[
 {id:'greenhouse',name:'Greenhouse',pos:[-15,1,0],note:'The greenhouse generates oxygen. Closing it preserves pressure but reduces oxygen supply.'},
 {id:'solar',name:'Solar array',pos:[0,0,-17],note:'During orbital shadow, the arrays generate less electricity. Batteries are limited.'},
 {id:'lab',name:'Research lab',pos:[15,1,0],note:'The research lab consumes power. Low energy makes cooling less reliable.'},
 {id:'habitat',name:'Crew habitat',pos:[0,1,12],note:'Trust matters: disagreements can delay critical maintenance.'},
 {id:'dock',name:'Docking port',pos:[0,1,-9],note:'Docking and emergency transfers require functioning systems and crew coordination.'}
 ],
 village:[
 {id:'fields',name:'Crop fields',pos:[-21,1,-10],note:'Crops need irrigation. Pumps consume electricity, while the reservoir can flood the road.'},
 {id:'reservoir',name:'Reservoir',pos:[-22,1,-30],note:'Opening the reservoir helps crops but floods the main road.'},
 {id:'hospital',name:'Hospital & access roads',pos:[17,1.6,10],note:'The hospital needs power, the bridge brings food, and drainage protects the access roads. Generator fuel comes from reserves.'},
 {id:'bridge',name:'Bridge',pos:[0,1,4],note:'Food deliveries depend on access and fuel. The mountain road is an alternative.'}
 ]
};
for(const [theme,s] of Object.entries(EXPEDITIONS)){PLACES[theme]=scenePlaces(theme);EFFECTS[theme]=s.effects.map(row=>row.map(e=>e.id));}
export function visualState(theme,history,stats,complete=false){
 const rows=EFFECTS[theme];if(!rows)throw Error('Unknown world theme');
 const ids=history.map((choice,step)=>{const id=rows[step]?.[choice];if(!id)throw Error('Unknown visual event');return id;});
 const flags=Object.fromEntries(ids.map(id=>[id,true]));
 const n=history.length;
 if(EXPEDITIONS[theme]){
  const stress=Math.max(0,Math.min(1,(220-stats[0]-stats[1]-stats[2])/150));
  const weather=complete?.12:Math.min(.92,.20+n*.065+stress*.32);
  return {theme,ids,flags,n,complete,stress,rain:weather,flood:EXPEDITIONS[theme].shape==='islands'?Math.max(.12,Math.min(1,.2+n*.055+stress*.22-(complete?.25:0))):.12,focus:focusFor(theme,ids.at(-1)),resources:stats[2]/100};
 }
 const nature=(stats[1]??50)/100,safety=(stats[0]??50)/100,resources=(stats[2]??50)/100;
 let flood=0.45+Math.min(n,4)*.12-(complete?.24:0);
 if(theme==='river'){
  flood+=flags.release?.17:0;flood-=flags.hold?.12:0;flood-=flags.schedule?.05:0;
  flood-=flags.wetlands?.13:0;flood-=flags.pumps?.15:0;flood-=flags.floodplain?.13:0;flood-=flags.absorb?.14:0;
  flood-=flags.reinforce?.03:0;flood+=flags.levees?.08:0;
  flood+=(.5-safety)*.25+(.5-nature)*.20;
 }
 if(theme==='village')flood=.15+(flags.reservoir?.45:0)-(flags.drainage?.22:0);
 const wet=theme==='river'?Math.max(0,Math.min(1,.2+nature*.45+(flags.wetlands?.27:0)+(flags.riverbank?.12:0)+(flags.absorb?.1:0))):.3;
 return {theme,ids,flags,n,complete,flood:Math.max(.12,Math.min(1,flood)),wet,resources,
  rain:theme==='river'?(complete?.08:n<4?.88:.42):theme==='village'?(n===1?.35:.06):0,
  traffic:flags.marketClosed?.1:flags.corridors?.5:flags.marketOpen?1:0.55,
  evacuating:!!(flags.warnings||flags.evacuate),
  light:theme==='space'?Math.max(.15,(stats[1]??50)/100*(flags.dim?.65:1)):1,
  focus:focusFor(theme,ids.at(-1))
 };
}
const targets={
 wetlands:'wetlands',levees:'district',warnings:'emergency',release:'dam',hold:'dam',schedule:'farms',evacuate:'district',pumps:'district',floodplain:'wetlands',marketOpen:'market',marketClosed:'market',corridors:'bridge',reinforce:'district',absorb:'wetlands',community:'emergency',rebuild:'market',riverbank:'wetlands',resilient:'district',
 seal:'greenhouse',engineer:'greenhouse',oxygen:'habitat',dim:'habitat',cells:'solar',labOff:'lab',signal:'dock',listen:'dock',relay:'dock',coolant:'lab',labShutdown:'lab',volunteers:'lab',lifeboats:'habitat',holdOrbit:'dock',telemetry:'habitat',dock:'dock',stabilize:'lab',transfer:'dock',
 reservoir:'fields',electricPumps:'fields',ration:'fields',repairBridge:'bridge',generator:'hospital',drainage:'reservoir',mainRoute:'bridge',mountainRoute:'fields',supplies:'hospital'
};
export function focusFor(theme,id){if(EXPEDITIONS[theme])return EXPEDITIONS[theme].effects.flat().find(e=>e.id===id)?.site??null;return PLACES[theme]?.find(p=>p.id===targets[id])?.id??null;}
export function inspection(theme,id,state){
 const point=PLACES[theme].find(p=>p.id===id);if(!point)return '';
 const v=visualState(theme,state.history,state.stats,state.complete);
 if(EXPEDITIONS[theme])return point.note+' '+(v.focus===id?'Your latest decision changed this location.':'Inspect the site before making your decision.');
 const context=theme==='river'?(' River pressure: '+Math.round(v.flood*100)+'%. '+(v.flags.levees?'Levees redirect water downstream. ':v.flags.wetlands?'Restored wetlands are absorbing flow. ':'')+(v.evacuating?'Evacuation teams are active.':''))
 :theme==='space'?(' Energy: '+state.stats[1]+'/100. '+(v.flags.engineer?'The engineer has repaired the leak.':v.flags.seal?'The greenhouse is isolated.':'')):' '+(v.flags.reservoir?'The reservoir has been opened.':'');
 return point.note+context;
}

// Each decision belongs to a physical location; these are not map pins.
export const DECISION_LOCATIONS=Object.freeze({
 river:['wetlands','dam','district','market','bridge','district'],
 space:['greenhouse','solar','dock','lab','habitat','dock'],
 village:['fields','hospital','bridge'],
 ...Object.fromEntries(Object.entries(EXPEDITIONS).map(([theme,s])=>[theme,s.sites.map(p=>p.id)]))
});
export function decisionLocation(theme,step){
 const id=DECISION_LOCATIONS[theme]?.[step];
 return PLACES[theme]?.find(p=>p.id===id)??null;
}
