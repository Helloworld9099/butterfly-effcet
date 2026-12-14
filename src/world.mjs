import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {makeLand} from './land.mjs';
import {makeOrbit} from './orbit.mjs';
import {PLACES,visualState,inspection} from '../public/world-state.mjs';
export function createWorld(host,markers,onInspect,onError){
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;renderer.outputColorSpace=T.SRGBColorSpace;
 host.replaceChildren(renderer.domElement);renderer.domElement.setAttribute('aria-label','Interactive three-dimensional world');renderer.domElement.setAttribute('role','img');renderer.domElement.tabIndex=0;
 const camera=new T.PerspectiveCamera(42,1,0.1,700);
 camera.position.set(76,70,89);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.maxPolarAngle=Math.PI*.49;controls.minPolarAngle=.18;controls.enablePan=true;controls.minDistance=18;controls.maxDistance=220;
 let scene=null,model=null,theme=null,state=null,visual=null,lights=null,markerList=[],last=performance.now(),frame=0,fly=null,low=false,paused=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const raycaster=new T.Raycaster(),projection=new T.Vector3();
 function disposeScene(){if(scene){const geometries=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)geometries.add(o.geometry);if(o.material)for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(!m.userData.shared)materials.add(m);});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}scene=null;model=null;}
 function cameraHome(){if(theme==='space'){camera.position.set(43,32,48);controls.target.set(0,0,0);}else{camera.position.set(76,70,89);controls.target.set(0,0,-2);}controls.update();}
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=camera.aspect<.9?55:42;camera.updateProjectionMatrix();}
 const ro=new ResizeObserver(resize);ro.observe(host);resize();
 function inspect(id,move=true){const point=PLACES[theme]?.find(p=>p.id===id);if(!point||!state)return;if(move&&!reduced){fly={from:controls.target.clone(),to:new T.Vector3(...point.pos),start:performance.now(),duration:900};}onInspect(point,inspection(theme,id,state));}
 function setTheme(next){
  disposeScene();theme=next;scene=new T.Scene();scene.background=new T.Color(theme==='space'?0x101d2b:0x8eaaa6);scene.fog=theme==='space'?null:new T.FogExp2(0x9eb6b2,.0038);
  const ambient=new T.HemisphereLight(theme==='space'?0xc4dfed:0xe4eee0,theme==='space'?0x536172:0x65755e,theme==='space'?1.65:1.9);
  const sun=new T.DirectionalLight(theme==='space'?0xf5ecd4:0xffe7bf,theme==='space'?2.75:2.45);sun.position.set(-55,75,36);sun.castShadow=!low;sun.shadow.mapSize.set(low?512:1024,low?512:1024);sun.shadow.camera.left=-60;sun.shadow.camera.right=60;sun.shadow.camera.top=60;sun.shadow.camera.bottom=-60;sun.shadow.camera.far=210;sun.shadow.normalBias=.05;
  scene.add(ambient,sun);lights={ambient,sun};model=theme==='space'?makeOrbit(scene):makeLand(scene,theme);cameraHome();markers.replaceChildren();
  markerList=PLACES[theme].map(p=>{const b=document.createElement('button');b.className='pin';b.type='button';b.textContent=p.name.split(' / ')[0];b.title=p.name.split(' / ')[1];b.setAttribute('aria-label','Inspect '+b.title);b.onclick=()=>inspect(p.id,true);markers.append(b);return {p,b,v:new T.Vector3(...p.pos)};});
 }
 function apply(next,animate=false){
  const changed=theme!==next.theme;if(changed)setTheme(next.theme);state=next;visual=visualState(next.theme,next.history,next.stats,next.complete);model.apply(visual,!animate||changed||reduced||paused);renderer.shadowMap.needsUpdate=true;
  if(animate&&!reduced&&!paused&&visual.focus){const p=PLACES[theme].find(p=>p.id===visual.focus);if(p)fly={from:controls.target.clone(),to:new T.Vector3(...p.pos),start:performance.now(),duration:1000};}
  if(next.complete&&animate&&!reduced)fly={from:controls.target.clone(),to:new T.Vector3(0,0,0),start:performance.now()+550,duration:1250};
 }
 function tick(now){frame=requestAnimationFrame(tick);if(!scene||!model||!visual)return;try{const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;if(document.hidden)return;
  if(fly&&now>=fly.start){const t=Math.min(1,(now-fly.start)/fly.duration),ease=t*t*(3-2*t),prev=controls.target.clone();controls.target.lerpVectors(fly.from,fly.to,ease);camera.position.add(controls.target.clone().sub(prev));if(t===1)fly=null;}
  controls.update();if(visual){model.tick(dt,now/1000,!paused&&!reduced);if(theme!=='space'){const intensity=1.7+(1-visual.rain)*1.05;lights.sun.intensity+=(intensity-lights.sun.intensity)*.05;}}
  camera.updateMatrixWorld(true);renderer.render(scene,camera);
  const w=host.clientWidth,h=host.clientHeight;
  for(const {p,b,v} of markerList){projection.copy(v).project(camera);const x=(projection.x*.5+.5)*w,y=(-projection.y*.5+.5)*h;b.hidden=projection.z>1||projection.z<-1||x<16||x>w-16||y<16||y>h-16;if(!b.hidden)b.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';}
 }catch(error){cancelAnimationFrame(frame);console.error('World frame failed',error);onError?.(error);}}
 controls.addEventListener('start',()=>{fly=null;});let pointer=null;
 renderer.domElement.addEventListener('pointerdown',e=>{pointer={x:e.clientX,y:e.clientY};});
 renderer.domElement.addEventListener('pointerup',e=>{if(!pointer||Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>7)return;const rect=renderer.domElement.getBoundingClientRect();raycaster.setFromCamera({x:(e.clientX-rect.left)/rect.width*2-1,y:-(e.clientY-rect.top)/rect.height*2+1},camera);let nearest=null,dist=Infinity;for(const p of PLACES[theme]||[]){const point=new T.Vector3(...p.pos),d=raycaster.ray.distanceToPoint(point);if(d<4.5&&d<dist){nearest=p.id;dist=d;}}if(nearest)inspect(nearest,false);});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();host.dataset.error='3D graphics paused. Reload to restore the scene; your decisions are saved.';});
 function move(dx,dz){fly=null;const right=new T.Vector3().setFromMatrixColumn(camera.matrix,0);right.y=0;right.normalize();const forward=new T.Vector3().subVectors(controls.target,camera.position);forward.y=0;forward.normalize();const offset=right.multiplyScalar(dx).add(forward.multiplyScalar(dz));controls.target.add(offset);camera.position.add(offset);controls.update();}
 function zoom(factor){fly=null;const v=camera.position.clone().sub(controls.target).multiplyScalar(factor);v.setLength(Math.max(controls.minDistance,Math.min(controls.maxDistance,v.length())));camera.position.copy(controls.target).add(v);controls.update();}
 renderer.domElement.addEventListener('keydown',e=>{const keys={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,4],ArrowDown:[0,-4]};if(keys[e.key]){e.preventDefault();move(...keys[e.key]);}else if(e.key==='+'||e.key==='=')zoom(.85);else if(e.key==='-')zoom(1.18);});
 frame=requestAnimationFrame(tick);
 return {apply,inspect,diagnostics(){return {theme,history:[...(state?.history||[])],triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,camera:camera.position.toArray(),near:camera.near,far:camera.far,visibleMarkers:markerList.filter(({b})=>!b.hidden).length,...model?.snapshot()};},home:()=>{fly=null;cameraHome();},move,zoom,skip(){fly=null;if(visual)model.apply(visual,true);},quality(value){low=value==='low';renderer.setPixelRatio(low?1:Math.min(devicePixelRatio||1,1.5));renderer.shadowMap.enabled=!low;if(lights)lights.sun.castShadow=!low;resize();},pause(value){paused=value;},destroy(){cancelAnimationFrame(frame);ro.disconnect();controls.dispose();disposeScene();renderer.dispose();markers.replaceChildren();}};
}
