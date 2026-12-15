import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {makeLand} from './land.mjs';
import {makeMillbrook} from './millbrook.mjs';
import {makeOrbit} from './orbit.mjs';
import {makeExpedition} from './expedition.mjs';
import {EXPEDITIONS} from '../public/expedition-scenes.mjs';
import {PLACES,visualState,inspection,decisionLocation} from '../public/world-state.mjs';
import {locationPose,overviewPose,sampleJourney} from './camera-journey.mjs';
import {evidenceFor} from './evidence.mjs';

export function createWorld(host,onInspect,onError){
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;renderer.outputColorSpace=T.SRGBColorSpace;
 host.replaceChildren(renderer.domElement);renderer.domElement.setAttribute('aria-label','Interactive three-dimensional world');renderer.domElement.setAttribute('role','img');renderer.domElement.tabIndex=0;
 const siteLabel=document.createElement('div');siteLabel.className='siteLabel';siteLabel.hidden=true;host.append(siteLabel);let highlighted=null,selectedSite=null,evidence=null,hoverObject=null;const projected=new T.Vector3();
 const landmarkLayer=document.createElement('div');landmarkLayer.className='landmarkLayer';landmarkLayer.hidden=true;host.append(landmarkLayer);let decisionMarkers=[],onDecision=null;
 const camera=new T.PerspectiveCamera(42,1,0.1,700);
 camera.position.set(76,70,89);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.maxPolarAngle=Math.PI*.49;controls.minPolarAngle=.18;controls.enablePan=true;controls.minDistance=18;controls.maxDistance=500;
 let scene=null,model=null,theme=null,state=null,visual=null,lights=null,last=performance.now(),frame=0,journey=null,inspectFlight=null,low=false,paused=false,destroyed=false;
 const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
 const quiet=()=>paused||motionPreference.matches;
 const raycaster=new T.Raycaster();
 function disposeScene(){if(scene){const geometries=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)geometries.add(o.geometry);if(o.material)for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(!m.userData.shared)materials.add(m);});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}scene=null;model=null;evidence=null;hoverObject=null;}
 function currentPose(){return {position:camera.position.toArray(),target:controls.target.toArray()};}
 function setPose(p){camera.position.fromArray(p.position);controls.target.fromArray(p.target);camera.lookAt(controls.target);camera.updateMatrixWorld(true);}
 function destination(next){if(next.quick||next.simulating||next.strategy&&next.complete)return overviewPose(next.theme,camera.aspect);const point=decisionLocation(next.theme,next.history.length);return next.complete||!point?overviewPose(next.theme,camera.aspect):locationPose(next.theme,point,camera.aspect);}
 function place(next){inspectFlight=null;highlighted=next.quick?null:decisionLocation(next.theme,next.history.length)?.id??null;selectedSite=null;siteLabel.hidden=true;setPose(destination(next));controls.update();}
 function cameraHome(){if(journey||!theme)return;inspectFlight=null;highlighted=null;selectedSite=null;siteLabel.hidden=true;setPose(overviewPose(theme,camera.aspect));controls.update();}
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=camera.aspect<.9?55:42;camera.updateProjectionMatrix();if(journey){journey.overview=overviewPose(theme,camera.aspect);journey.to=destination(journey.next);journey.local=localPose(journey.next);}}
 const ro=new ResizeObserver(resize);ro.observe(host);resize();
 function visit(id){if(journey||!state)return;const point=PLACES[theme]?.find(p=>p.id===id);if(!point)return;selectedSite=id;highlighted=id;hoverObject=null;const to=locationPose(theme,point,camera.aspect);if(quiet()){setPose(to);controls.update();}else inspectFlight={from:currentPose(),to,elapsed:0};}
 function inspect(id,move=true){if(journey)return;const decision=decisionMarkers.find(m=>m.task.site===id);if(decision&&onDecision){onDecision(decision.task.id);return;}const point=PLACES[theme]?.find(p=>p.id===id);if(!point||!state)return;selectedSite=id;highlighted=id;if(move){const to=locationPose(theme,point,camera.aspect);if(quiet()){setPose(to);controls.update();}else{inspectFlight={from:currentPose(),to,elapsed:0};}}onInspect(point,inspection(theme,id,state));}
 function setTheme(next){
  disposeScene();theme=next;highlighted=null;selectedSite=null;siteLabel.hidden=true;scene=new T.Scene();const profile=EXPEDITIONS[theme];scene.background=new T.Color(profile?.sky??(theme==='space'?0x101d2b:theme==='village'?0xc8c6ab:0x8eaaa6));scene.fog=theme==='space'?null:new T.FogExp2(profile?.sky??0x9eb6b2,profile?.shape==='cavern'?.006:theme==='river'?.0017:.0024);
  const ambient=new T.HemisphereLight(theme==='space'?0xc4dfed:0xe4eee0,theme==='space'?0x536172:0x65755e,theme==='space'?1.65:1.9);
  const sun=new T.DirectionalLight(theme==='space'?0xf5ecd4:0xffe7bf,theme==='space'?2.75:2.45);sun.position.set(-55,75,36);sun.castShadow=!low;sun.shadow.mapSize.set(low?512:1024,low?512:1024);sun.shadow.camera.left=-60;sun.shadow.camera.right=60;sun.shadow.camera.top=60;sun.shadow.camera.bottom=-60;sun.shadow.camera.far=210;sun.shadow.normalBias=.05;
  scene.add(ambient,sun);lights={ambient,sun};model=profile?makeExpedition(scene,theme):theme==='space'?makeOrbit(scene):theme==='village'?makeMillbrook(scene):makeLand(scene,theme);
 }
 function updateVisual(next,instant){state=next;visual=visualState(next.theme,next.history,next.stats,next.complete,next.completedActions,next.strategy?{hour:next.strategyTime??0,horizon:next.strategy.horizon}:null);model.apply(visual,instant);if(evidence)scene.remove(evidence.root);evidence=evidenceFor(theme,next.simulating?[]:next.observations||next.learning?.briefing?.observations||[],camera.aspect);scene.add(evidence.root);hoverObject=null;renderer.shadowMap.needsUpdate=true;}
 function localPose(next){const v=visualState(next.theme,next.history,next.stats,next.complete),point=PLACES[next.theme]?.find(p=>p.id===v.focus)||decisionLocation(next.theme,Math.max(0,next.history.length-1));return point?locationPose(next.theme,point,camera.aspect):overviewPose(next.theme,camera.aspect);}
 function notify(j,phase,progress){if(j.phase!==phase){j.phase=phase;j.onPhase?.(phase,progress);}}
 function beginEffects(j){if(!j.applied){j.applied=true;updateVisual(j.next,false);}}
 function finishJourney(cancelled=false){
  const j=journey;if(!j)return;journey=null;
  try{if(!cancelled){updateVisual(j.next,true);model.tick(0,performance.now()/1000,false);setPose(destination(j.next));controls.update();highlighted=decisionLocation(j.next.theme,j.next.history.length)?.id??null;notify(j,'settled',1);}}
  finally{controls.enabled=true;j.resolve();}
 }
 function apply(next,animate=false,onPhase){
  const changed=theme!==next.theme;
  const same=!changed&&!next.strategy&&state&&state.history.length===next.history.length&&state.history.every((c,i)=>c===next.history[i]);
  if(same&&!journey)return Promise.resolve();
  if(journey)finishJourney();
  inspectFlight=null;
  if(changed)setTheme(next.theme);
  if(!animate||changed||!state||quiet()||document.hidden){updateVisual(next,true);model.tick(0,performance.now()/1000,false);place(next);onPhase?.('settled',1);return Promise.resolve();}
  return new Promise(resolve=>{
   // Only confirmed decisions enter this sequence. Keep the prior physical
   // state until the camera reaches its overview; then advance the simulation.
   highlighted=null;selectedSite=null;hoverObject=null;if(evidence)evidence.root.visible=false;siteLabel.hidden=true;journey={next,from:currentPose(),local:localPose(next),overview:overviewPose(theme,camera.aspect),to:destination(next),complete:next.complete,elapsed:0,phase:null,applied:false,onPhase,resolve};
   controls.enabled=false;notify(journey,'approach',0);
  });
 }
 function tick(now){frame=requestAnimationFrame(tick);if(!scene||!model||!visual||destroyed)return;try{
  const elapsed=Math.max(0,Math.min(200,now-last));const dt=Math.min(.05,elapsed/1000);last=now;if(document.hidden)return;
  if(journey){
   const j=journey;j.elapsed+=elapsed;
   const shot=sampleJourney(j,j.elapsed);
   if(shot.phase!=='approach')beginEffects(j);
   if(shot.phase==='settled'){finishJourney();}
   else{setPose(shot.pose);notify(j,shot.phase,shot.progress);}
  }else if(inspectFlight){
   const p=inspectFlight;p.elapsed+=elapsed;const t=Math.min(1,p.elapsed/700),k=t*t*(3-2*t);
   setPose({position:p.from.position.map((n,i)=>n+(p.to.position[i]-n)*k),target:p.from.target.map((n,i)=>n+(p.to.target[i]-n)*k)});
   if(t===1)inspectFlight=null;
  }else controls.update();
  const fast=journey?.phase==='detail'?1.65:journey?.phase==='observe'?2.4:1;
  model.tick(dt*fast,now/1000,!quiet());
  if(theme!=='space'){const intensity=1.7+(1-visual.rain)*1.05;lights.sun.intensity+=(intensity-lights.sun.intensity)*.05;}
  camera.updateMatrixWorld(true);renderer.render(scene,camera);updateLabel();updateLandmarks();
 }catch(error){cancelAnimationFrame(frame);console.error('World frame failed',error);onError?.(error);finishJourney(true);}}
 controls.addEventListener('start',()=>{if(!journey)inspectFlight=null;});
 function inspectObservation(id,move=true){if(journey||!evidence)return;const item=evidence.objects.get(id);if(!item)return;const {object,observation:o}=item;hoverObject=id;highlighted=null;selectedSite=null;if(move){const target=object.position.toArray();target[1]+=.9;const to=locationPose(theme,{id:o.site,pos:target},camera.aspect);if(quiet()){setPose(to);controls.update();}else inspectFlight={from:currentPose(),to,elapsed:0};}onInspect({id:o.site,name:o.title},o.text);}
 function hitEvidence(e){if(journey||!evidence?.root.visible)return null;const r=renderer.domElement.getBoundingClientRect();raycaster.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-(e.clientY-r.top)/r.height*2+1},camera);for(const h of raycaster.intersectObjects(evidence.root.children,true)){let p=h.object;while(p&&p!==evidence.root){if(p.userData.observationId)return p.userData.observationId;p=p.parent;}}return null;}
 function setDecisionSites(tasks=[],choices=[],active=-1,callback=null){
  onDecision=callback;landmarkLayer.replaceChildren();decisionMarkers=[];
  for(const task of tasks){
   const point=PLACES[theme]?.find(p=>p.id===task.site);if(!point)continue;
   const b=document.createElement('button');b.type='button';b.className='landmarkButton';b.dataset.task=String(task.id);b.dataset.site=task.site;b.classList.toggle('done',choices[task.id]!=null);b.classList.toggle('active',task.id===active);
   b.setAttribute('aria-label',task.location+(choices[task.id]!=null?' — choice saved':' — make decision'));b.setAttribute('aria-pressed',String(task.id===active));
   const icon=document.createElement('span');icon.className='landmarkIcon';icon.textContent=choices[task.id]!=null?'✓':'◆';icon.setAttribute('aria-hidden','true');
   const name=document.createElement('span');name.className='landmarkName';name.textContent=task.location;b.append(icon,name);b.title=task.location;
   b.addEventListener('click',()=>onDecision?.(task.id));landmarkLayer.append(b);decisionMarkers.push({task,point,button:b});
  }
  landmarkLayer.hidden=!decisionMarkers.length;updateLandmarks();
 }
 function updateLandmarks(){
  if(!decisionMarkers.length||!camera||journey)return;
  for(const {point,button} of decisionMarkers){
   projected.set(point.pos[0],point.pos[1]+2.1,point.pos[2]).project(camera);
   const visible=projected.z>=-1&&projected.z<=1&&Math.abs(projected.x)<.96&&Math.abs(projected.y)<.94;
   button.hidden=!visible;if(visible){button.style.left=(projected.x+1)*50+'%';button.style.top=(1-projected.y)*50+'%';}
  }
 }
 function nearestPoint(e){if(journey||!theme)return null;const rect=renderer.domElement.getBoundingClientRect();raycaster.setFromCamera({x:(e.clientX-rect.left)/rect.width*2-1,y:-(e.clientY-rect.top)/rect.height*2+1},camera);let nearest=null,dist=Infinity;for(const p of PLACES[theme]||[]){const v=new T.Vector3(...p.pos),d=raycaster.ray.distanceToPoint(v);if(d<4.5&&d<dist){nearest=p.id;dist=d;}}return nearest;}
 function updateLabel(){const item=evidence?.objects.get(hoverObject),p=PLACES[theme]?.find(p=>p.id===(highlighted||selectedSite));if((!p&&!item)||journey||(!item&&decisionMarkers.some(m=>m.task.site===p?.id))){siteLabel.hidden=true;return;}if(item)projected.copy(item.object.position).add(new T.Vector3(0,2.3,0)).project(camera);else projected.set(p.pos[0],p.pos[1]+2,p.pos[2]).project(camera);if(projected.z>1||projected.z<-1||Math.abs(projected.x)>.91||Math.abs(projected.y)>.89){siteLabel.hidden=true;return;}siteLabel.textContent=item?item.observation.title:p.name;siteLabel.classList.toggle('selected',!!item||p.id===selectedSite);siteLabel.style.left=((projected.x+1)*50)+'%';siteLabel.style.top=((1-projected.y)*50)+'%';siteLabel.hidden=false;}
 renderer.domElement.addEventListener('pointermove',e=>{if(e.buttons)return;hoverObject=hitEvidence(e);highlighted=hoverObject?null:nearestPoint(e);renderer.domElement.style.cursor=hoverObject||highlighted?'pointer':'grab';});renderer.domElement.addEventListener('pointerleave',()=>{highlighted=null;hoverObject=null;});
 let pointer=null;
 renderer.domElement.addEventListener('pointerdown',e=>{pointer=journey?null:{x:e.clientX,y:e.clientY};});
 renderer.domElement.addEventListener('pointerup',e=>{if(journey||!pointer||Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>7)return;const objectId=hitEvidence(e);if(objectId){inspectObservation(objectId,false);return;}const rect=renderer.domElement.getBoundingClientRect();raycaster.setFromCamera({x:(e.clientX-rect.left)/rect.width*2-1,y:-(e.clientY-rect.top)/rect.height*2+1},camera);let nearest=null,dist=Infinity;for(const p of PLACES[theme]||[]){const point=new T.Vector3(...p.pos),d=raycaster.ray.distanceToPoint(point);if(d<4.5&&d<dist){nearest=p.id;dist=d;}}if(nearest)inspect(nearest,false);});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();onError?.(Error('3D graphics context lost'));finishJourney(true);});
 const visibility=()=>{if(document.hidden&&journey)finishJourney();last=performance.now();};
 const preferenceChanged=()=>{if(quiet()&&journey)finishJourney();};
 document.addEventListener('visibilitychange',visibility);motionPreference.addEventListener('change',preferenceChanged);
 function move(dx,dz){if(journey)return;inspectFlight=null;const right=new T.Vector3().setFromMatrixColumn(camera.matrix,0);right.y=0;right.normalize();const forward=new T.Vector3().subVectors(controls.target,camera.position);forward.y=0;forward.normalize();const offset=right.multiplyScalar(dx).add(forward.multiplyScalar(dz));controls.target.add(offset);camera.position.add(offset);controls.update();}
 function zoom(factor){if(journey)return;inspectFlight=null;const v=camera.position.clone().sub(controls.target).multiplyScalar(factor);v.setLength(Math.max(controls.minDistance,Math.min(controls.maxDistance,v.length())));camera.position.copy(controls.target).add(v);controls.update();}
 renderer.domElement.addEventListener('keydown',e=>{const keys={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,4],ArrowDown:[0,-4]};if(keys[e.key]){e.preventDefault();move(...keys[e.key]);}else if(e.key==='+'||e.key==='=')zoom(.85);else if(e.key==='-')zoom(1.18);});
 frame=requestAnimationFrame(tick);
 return {apply,applyReplay(next){if(theme!==next.theme)setTheme(next.theme);updateVisual(next,next.strategyTime===0);},setDecisionSites,visit,inspect,inspectObservation,highlight(id){highlighted=id;},clearInspection(){highlighted=null;selectedSite=null;hoverObject=null;siteLabel.hidden=true;},diagnostics(){return {theme,history:[...(state?.history||[])],triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,camera:camera.position.toArray(),target:controls.target.toArray(),near:camera.near,far:camera.far,phase:journey?.phase||'idle',journeyElapsed:journey?.elapsed??0,observations:evidence?.objects.size??0,evidencePositions:[...(evidence?.objects??new Map())].map(([id,item])=>{const p=item.object.position.clone().add(new T.Vector3(0,1.4,0)).project(camera);return {id,screen:[(p.x+1)/2,(1-p.y)/2],visible:Math.abs(p.x)<.97&&Math.abs(p.y)<.97&&p.z>-1&&p.z<1};}),strategyTime:state?.strategyTime??null,completedActions:state?.completedActions??null,location:state?decisionLocation(theme,state.history.length)?.id??null:null,...model?.snapshot()};},home:cameraHome,move,zoom,skip(){if(journey)finishJourney();else if(visual){model.apply(visual,true);model.tick(0,performance.now()/1000,false);}},quality(value){low=value==='low';renderer.setPixelRatio(low?1:Math.min(devicePixelRatio||1,1.5));renderer.shadowMap.enabled=!low;if(lights)lights.sun.castShadow=!low;renderer.shadowMap.needsUpdate=true;resize();},pause(value){paused=value;if(quiet()&&journey)finishJourney();},destroy(){if(destroyed)return;destroyed=true;finishJourney(true);cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',visibility);motionPreference.removeEventListener('change',preferenceChanged);ro.disconnect();controls.dispose();disposeScene();renderer.dispose();siteLabel.remove();landmarkLayer.remove();}};
}
