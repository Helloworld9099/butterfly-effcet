import * as T from 'three';
import {box,cyl,group} from './models.mjs';
import {EXPEDITIONS,terrainHeight} from '../public/expedition-scenes.mjs';
import {PLACES} from '../public/world-state.mjs';
import {locationPose} from './camera-journey.mjs';
const dark=0x46534c,wood=0x8e8166,paper=0xe1d3b4;
const anchors={river:{wetlands:[-27,.75,21],dam:[12,.1,-33],district:[19,.1,21],market:[28,.1,-13],bridge:[-15,.1,-8],emergency:[27,.1,20],farms:[-32,.1,-17]},village:{fields:[-16,.12,-6],hospital:[17,.12,13],bridge:[-6,.12,7]},space:{greenhouse:[-15,2.65,0],solar:[7,.4,-13],lab:[15,2.7,0],habitat:[0,2.9,11],dock:[0,1.8,-10]}};
function pos(theme,p,i,aspect){
 const a=anchors[theme]?.[p.id];if(a)return [a[0]+i*2.2,a[1],a[2]];
 const c=locationPose(theme,p,aspect).position,dx=c[0]-p.pos[0],dz=c[2]-p.pos[2],n=Math.hypot(dx,dz)||1;
 const x=p.pos[0]+dx/n*5-dz/n*i*2.2,z=p.pos[2]+dz/n*5+dx/n*i*2.2;
 return [x,Math.max(EXPEDITIONS[theme]&&['islands','volcano'].includes(EXPEDITIONS[theme].shape)?1.15:-100,terrainHeight(theme,x,z)+.12),z];
}
function model(o){
 const g=group();g.add(box(1.65,.16,1.1,dark,0,.08,0));
 if(o.kind==='stock'){
  for(const x of [-.75,.75])for(const z of [-.43,.43])g.add(box(.09,1.6,.09,dark,x,.88,z));
  for(const y of [.25,.95,1.7])g.add(box(1.65,.13,1.1,wood,0,y,0));
  for(let i=0;i<Math.round(o.value/25);i++)g.add(box(.64,.5,.8,0xb49e79,(i%2-.5)*.8,.55+Math.floor(i/2)*.72,0));
 }else if(o.kind==='gauge'){
  g.add(box(.35,1.1,.35,dark,0,.65,0),box(1.65,1.35,.42,dark,0,1.6,0));
  const dial=cyl(.58,.58,.12,paper,0,1.65,.27,24);dial.rotation.x=Math.PI/2;g.add(dial);
  for(let i=0;i<5;i++){const a=-2.04+i*4.08/4,b=box(.045,.12,.04,dark,Math.sin(a)*.46,1.65+Math.cos(a)*.46,.36);b.rotation.z=-a;g.add(b);}
  const a=-2.04+o.value/100*4.08,needle=box(.04,.44,.04,0x9e6545,Math.sin(a)*.22,1.65+Math.cos(a)*.22,.40);needle.rotation.z=-a;g.add(needle);
 }else{
  for(const x of [-.6,.6])g.add(box(.12,1.6,.12,dark,x,.85,0));g.add(box(1.65,1.1,.16,wood,0,1.45,0),box(1.48,.94,.045,paper,0,1.45,.104));
  if(o.kind==='survey'){for(let i=0;i<4;i++){const x=(i%2-.5)*.65,y=1.45+(Math.floor(i/2)-.5)*.4;g.add(box(.48,.29,.035,0xada78e,x,y,.15));if(i<Math.round(o.value/25))g.add(box(.28,.16,.045,0x758777,x,y,.176));}}
  else for(let i=0;i<5;i++)g.add(box(1.15-i%2*.21,.028,.035,dark,-.04,1.78-i*.15,.15));
 }
 g.userData.observationId=o.id;return g;
}
export function evidenceFor(theme,observations,aspect){
 const root=group(),objects=new Map(),counts=new Map();
 for(const o of observations){const p=PLACES[theme].find(p=>p.id===o.site);if(!p)continue;const i=counts.get(o.site)||0;counts.set(o.site,i+1);const g=model(o);g.position.fromArray(pos(theme,p,i,aspect));const cam=locationPose(theme,p,aspect).position;g.rotation.y=Math.atan2(cam[0]-g.position.x,cam[2]-g.position.z);root.add(g);objects.set(o.id,{object:g,observation:o});}
 return {root,objects};
}
