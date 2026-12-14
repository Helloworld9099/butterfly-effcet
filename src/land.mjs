import * as T from 'three';
import {V,mat,mesh,box,cyl,orb,group,batch,house,tree,vehicle,person,road,bridge,rng} from './models.mjs';
const riverX=z=>Math.sin(z/14)*3.2+Math.sin(z/7)*1.3;
const ramp=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
function ribbon(width,level,color,material){
 const verts=[],idx=[];for(let i=0;i<=100;i++){const z=-51+i*1.02,x=riverX(z);verts.push(x-width/2,level,z,x+width/2,level,z);if(i<100){const j=i*2;idx.push(j,j+2,j+1,j+1,j+2,j+3);}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();const m=mesh(geo,material||mat(color,{side:T.DoubleSide}));m.castShadow=false;return m;
}
function reshapeRiver(m,width,level){const p=m.geometry.attributes.position;for(let i=0;i<=100;i++){const z=-51+i*1.02,x=riverX(z);p.setXYZ(i*2,x-width/2,level,z);p.setXYZ(i*2+1,x+width/2,level,z);}p.needsUpdate=true;m.geometry.computeBoundingSphere();}
function terrain(){
 const g=new T.PlaneGeometry(112,102,84,76);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=new Float32Array(p.count*3);const tint=new T.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),dist=Math.abs(x-riverX(z));let y=dist<6.5?-.75*(1-dist/6.5):0;
  if(Math.abs(x)>41)y+=(Math.abs(x)-41)*.12*(.7+.3*Math.sin(z*.15));if(Math.abs(z)>40)y+=(Math.abs(z)-40)*.13;
  p.setY(i,y);tint.set(dist<8?0xb0ab83:(x<0?0x8d9d73:0x9da88a));tint.multiplyScalar(.94+.06*Math.sin(x*.27+z*.31));c.set([tint.r,tint.g,tint.b],i*3);
 }
 g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();return mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
}
function route(a,b,c,d){return new T.CatmullRomCurve3([V(...a),V(...b),V(...c),V(...d)],true,'catmullrom',.08);}
export function makeLand(scene,theme){
 const random=rng(theme==='village'?31:18),village=theme==='village',staticModels=group(),moving=[],people=[],cars=[],effects={};
 scene.add(terrain(),ribbon(17,-.04,0xbdb89a));
 const river=ribbon(12,.12,0x508c93,new T.MeshStandardMaterial({color:0x477d87,roughness:.29,metalness:.22,side:T.DoubleSide}));scene.add(river);
 // The city is deliberately laid out in legible districts, connected by real roads.
 for(const x of [11,23,39])staticModels.add(road(2.7,77,x,0));
 for(const z of [-29,-5,12,33])staticModels.add(road(39,2.7,24,z));
 staticModels.add(road(35,2.8,-24,-5),road(2.5,64,-12,-5),bridge());
 for(let z=-24;z<=29;z+=7.2)for(const x of [16,31]){
  if(Math.abs(z+5)<4||Math.abs(z-12)<4||Math.abs(z-23)<4&&x===31)continue;
  const g=house(3.9+random()*.6,4.3,2.7+random()*.6,Math.floor(random()*5));g.position.set(x+(random()-.5)*.8,.05,z);g.rotation.y=random()>.5?Math.PI:0;staticModels.add(g);
 }
 // A civic market, emergency depot, and a working dam have distinct silhouettes.
 staticModels.add(box(10,.12,8,0xbeb39a,29,.12,-10));
 for(let x=25;x<=33;x+=4){const stall=group(x,.12,-9);stall.add(box(2.5,.7,1.5,0x8f765b,0,.4,0),box(.12,2,.12,0x6d6657,-1.05,1,0),box(.12,2,.12,0x6d6657,1.05,1,0),box(2.6,.16,1.8,0xd1a16f,0,2,0));staticModels.add(stall);}
 const civic=house(6.5,5,4,1);civic.position.set(28,0,23);staticModels.add(civic,box(1.4,.34,.07,0xe6e7d4,28,2.9,25.57),box(.34,1.4,.07,0xe6e7d4,28,2.9,25.58));
 const dam=group(0,0,-34);dam.add(box(17,3.8,2.4,0x939d93,0,1.6,0));for(const x of [-6,-3,0,3,6])dam.add(box(.45,4.2,2.8,0xc0c3b0,x,1.7,0),box(1.9,1.6,.24,0x465d61,x,.65,1.28));dam.add(box(18,.38,2.8,0xbfc2b2,0,3.7,0));staticModels.add(dam);
 // Crop beds, irrigation channels, fences, sheds and forest edges.
 for(let k=0;k<4;k++){const x=-31+(k%2)*10,z=-24+Math.floor(k/2)*15;staticModels.add(box(8,.13,11,0x927b55,x,.06,z));for(let j=0;j<7;j++)staticModels.add(box(.7,.19,10.5,k%2?0xa8aa5e:0x74894f,x-3+j,z===0?.13:.16,z));}
 const barn=house(5.5,6,3.9,0);barn.position.set(-33,0,-7);staticModels.add(barn);
 for(let i=0;i<80;i++){const x=random()>.5?-39-random()*8:43+random()*6,z=-43+random()*86;const t=tree(.75+random()*.65,random()>.35);t.position.set(x,Math.max(0,(Math.abs(x)-41)*.10),z);staticModels.add(t);}
 for(let i=0;i<20;i++){const t=tree(.55+random()*.4);t.position.set(8+random()*5,0,-30+random()*58);staticModels.add(t);}
 for(const x of [13,37])for(let z=-30;z<35;z+=10){staticModels.add(cyl(.06,.09,2.2,0x566760,x,1.1,z,6),box(.33,.13,.33,0xe5d4a7,x,2.22,z));}
 scene.add(batch(staticModels));
 function feature(id,g){g.visible=false;g.userData.growth=0;g.userData.target=0;effects[id]=g;scene.add(g);return g;}
 function addBatch(id,g){return feature(id,batch(g));}
 // Every decision has a corresponding persistent world object or movement change.
 const marsh=group();for(let i=0;i<50;i++){const x=-16-random()*12,z=14+random()*22;for(let j=0;j<3;j++){const reed=cyl(.035,.11,.5+random()*.7,0x849d5c,x+j*.23,.35,z,5);reed.rotation.z=(random()-.5)*.35;marsh.add(reed);}if(i%6===0)marsh.add(orb(.55,0x6b935d,x,.28,z,1));}addBatch('wetlands',marsh);
 const levee=group();for(let z=-27;z<27;z+=3){if(Math.abs(z+5)<3)continue;levee.add(box(1.25,1.05,2.8,0xa89d83,riverX(z)+8,.53,z),box(1.55,.14,2.9,0xc6b99c,riverX(z)+8,1.13,z));}addBatch('levees',levee);
 const high=group();for(let z=-24;z<31;z+=4)high.add(box(1.4,.75,3.65,0xbeb2a0,riverX(z)+9,.44,z));addBatch('reinforce',high);
 const warns=group();for(const [x,z] of [[11,11],[23,12],[39,12],[27,23]]){warns.add(cyl(.09,.12,2.4,0x595f5d,x,1.2,z),orb(.24,mat(0xf3b35d,{emissive:0xd86528,emissiveIntensity:.9}),x,2.5,z,1));}addBatch('warnings',warns);
 const gate=group();for(let x=-6;x<=6;x+=3)gate.add(box(1.7,2.6,.3,0x6b7f7d,x,1.3,-32.55));addBatch('hold',gate);
 const release=group();for(let x=-5;x<=5;x+=2.5)release.add(box(1.7,.15,5,0x8dc6c5,x,.29,-29.4));addBatch('release',release);
 const sched=group();for(let i=0;i<4;i++)sched.add(box(8.3,.03,.35,0x7aaba9,-31+(i%2)*10,.20,-24+Math.floor(i/2)*15));addBatch('schedule',sched);
 const evacuation=group();for(let i=0;i<6;i++)evacuation.add(box(1.45,1.25,1.7,0xe1d6ae,28+(i%3)*2,.7,28+Math.floor(i/3)*2));addBatch('evacuate',evacuation);
 const pumps=group();for(const z of [9,19,27]){pumps.add(box(1.6,.75,1.2,0x6b9090,10,.45,z),cyl(.18,.18,2.4,0x646d68,8.8,.5,z));pumps.children.at(-1).rotation.z=Math.PI/2;}addBatch('pumps',pumps);
 const floodplain=group();floodplain.add(box(11,.035,17,mat(0x77a9a7,{transparent:true,opacity:.69}),-14,.17,24));addBatch('floodplain',floodplain);
 const stalls=group();for(let i=0;i<5;i++){const g=group(24+i*2.1,0,-13);g.add(box(1.65,.7,1.15,0xb29471,0,.4,0),box(1.8,.14,1.4,0xd5b885,0,1.8,0),box(.09,1.6,.09,0x6b6356,-.72,.9,0),box(.09,1.6,.09,0x6b6356,.72,.9,0));stalls.add(g);}addBatch('marketOpen',stalls);
 const closed=group();for(const x of [23,39])for(const z of [-8,12]){closed.add(box(2.5,.7,.18,0x9b6a4d,x,.55,z),box(.25,.85,.25,0x6e7066,x-1.1,.43,z),box(.25,.85,.25,0x6e7066,x+1.1,.43,z));}addBatch('marketClosed',closed);
 const corridor=group();for(let z=-25;z<=25;z+=3)corridor.add(box(.18,.04,1.65,0xe4ce87,23,.13,z));addBatch('corridors',corridor);
 const absorb=group();for(let i=0;i<24;i++){const t=tree(.33+random()*.2);t.position.set(-13-random()*14,0,17+random()*18);absorb.add(t);}addBatch('absorb',absorb);
 const community=group();for(let i=0;i<8;i++)community.add(box(.7,.4,.6,0xaaa080,25+i*.65,.2,21));addBatch('community',community);
 const rebuild=group();const newHouse=house(4.5,4.5,3.1,4);newHouse.position.set(34,0,-18);rebuild.add(newHouse);for(const x of [31,37])for(const z of [-21,-15])rebuild.add(box(.12,4.5,.12,0xb49d72,x,2.25,z));rebuild.add(box(6,.12,.22,0xb49d72,34,4.1,-21),box(6,.12,.22,0xb49d72,34,4.1,-15));addBatch('rebuild',rebuild);
 const bank=group();for(let i=0;i<22;i++){const t=tree(.45+random()*.5);t.position.set(riverX(i*2-20)-8,0,i*2-20);bank.add(t);}addBatch('riverbank',bank);
 const resilient=group();for(let i=0;i<3;i++){const h=house(4,3.9,2.5,i+2,true);h.position.set(17+i*5,0,31);resilient.add(h);}addBatch('resilient',resilient);
 // Tutorial-specific physical changes share the same environment infrastructure.
 if(village){
  const fieldWater=group();for(let j=0;j<5;j++)fieldWater.add(box(7.6,.05,.28,0x85b8af,-31,.2,-28+j*2));addBatch('reservoir',fieldWater);
  const ep=group();ep.add(box(1.8,1.1,1.5,0x72918d,-19,.55,-17),box(7,.11,.19,0x8aaeb0,-23,.3,-17));addBatch('electricPumps',ep);
  const ration=group();for(let i=0;i<5;i++)ration.add(cyl(.35,.4,.85,0x879caa,27+i*.8,.43,27));addBatch('ration',ration);
  const repair=group();repair.add(box(23,.1,.8,0xd7c4a0,0,1.72,-5));addBatch('repairBridge',repair);
  const generator=group();generator.add(box(1.9,1.2,1.2,0xc9a471,25,.6,26),box(.2,1.8,.2,0x686d62,25.5,.9,26));addBatch('generator',generator);
  const drains=group();drains.add(box(.4,.12,23,0x7da5a3,8,.08,15));addBatch('drainage',drains);
  for(const id of ['mainRoute','mountainRoute','supplies']){const g=group();g.add(vehicle(id==='supplies'?0xe1c28b:0x99aca1,true));feature(id,g);}
 }
 const flood=box(17,.035,29,mat(0x669da5,{transparent:true,opacity:.45,depthWrite:false}),13,.11,18);flood.castShadow=false;scene.add(flood);
 // Flow dashes, moving residents and vehicles keep the world active while planning.
 const flow=new T.InstancedMesh(new T.BoxGeometry(.055,.02,1.2),mat(0xa6c9c2,{transparent:true,opacity:.54}),85);flow.castShadow=false;scene.add(flow);
 const dummy=new T.Object3D();const flowSeeds=Array.from({length:85},()=>[random(),random()]);
 const townRoute=route([11,.1,-26],[39,.1,-26],[39,.1,30],[11,.1,30]);
 const crossRoute=route([-12,.1,-5],[11,.1,-5],[23,.1,12],[11,.1,12]);
 const evacRoute=route([14,.1,18],[23,.1,12],[28,.1,23],[23,.1,31]);
 for(let i=0;i<8;i++){const g=vehicle([0xb7a27c,0x8da6a4,0xd1bca0,0x9e7763][i%4],i%3===0);scene.add(g);cars.push({g,t:i/8,route:i%2?townRoute:crossRoute});}
 for(let i=0;i<18;i++){const g=person([0xe0c69c,0x97aeb1,0xb69c86,0x869b76][i%4]);scene.add(g);people.push({g,t:i/18,route:i%2?townRoute:evacRoute});}
 const count=520,particles=new Float32Array(count*3);for(let i=0;i<count;i++){particles[i*3]=(random()-.5)*100;particles[i*3+1]=random()*35;particles[i*3+2]=(random()-.5)*90;}
 const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(particles,3));const rain=new T.Points(rainGeo,new T.PointsMaterial({size:.17,color:0xc6dce0,transparent:true,opacity:.55,depthWrite:false}));scene.add(rain);
 const workVehicles=[vehicle(0xb99560,true),vehicle(0xb4c6b1,true)];const workPeople=Array.from({length:4},()=>person(0xe4ba77));for(const g of [...workVehicles,...workPeople]){g.visible=false;scene.add(g);}
 const jobs={wetlands:[-20,0,22],levees:[9,0,18],warnings:[27,0,23],release:[7,0,-31],hold:[7,0,-31],schedule:[-24,0,-17],evacuate:[17,0,22],pumps:[11,0,19],floodplain:[-16,0,23],marketOpen:[29,0,-9],marketClosed:[23,0,-8],corridors:[23,0,5],reinforce:[10,0,24],absorb:[-17,0,24],community:[27,0,23],rebuild:[34,0,-18],riverbank:[-12,0,17],resilient:[24,0,30],reservoir:[-25,0,-21],electricPumps:[-19,0,-17],ration:[27,0,27],repairBridge:[11,0,-5],generator:[25,0,26],drainage:[9,0,16],mainRoute:[11,0,-5],mountainRoute:[39,0,24],supplies:[27,0,23]};
 let target=null,currentFlood=.45,currentWet=.35,clock=0,weather=.8,work=1,job=null;
 function apply(v,instant){
  const previous=target?.ids.at(-1);target=v;const id=v.ids.at(-1);if(previous!==id||instant){job=jobs[id]||null;work=instant?1:0;}
  for(const [id,g] of Object.entries(effects)){const on=!!v.flags[id];g.userData.target=on?1:0;if(instant){g.userData.growth=on?1:0;g.visible=on;g.scale.y=on?1:.001;}}
  if(instant){currentFlood=v.flood;currentWet=v.wet;weather=v.rain;}
 }
 function tick(dt,t,motion=true){
  if(!target)return;const speed=motion?1-Math.exp(-dt*2.8):1;
  currentFlood+=(target.flood-currentFlood)*speed;currentWet+=(target.wet-currentWet)*speed;weather+=(target.rain-weather)*speed;
  reshapeRiver(river,10+currentFlood*7,.07+currentFlood*.18);
  flood.scale.set(Math.max(.12,currentFlood*.8-(target.flags.levees?.27:0)-(target.flags.pumps?.16:0)),1,Math.max(.1,currentFlood));flood.material.opacity=Math.max(0,currentFlood-.33)*.55;
  for(const [id,g] of Object.entries(effects)){
   const a=g.userData; a.growth+=(a.target-a.growth)*speed;g.visible=a.growth>.012;g.scale.y=Math.max(.001,a.growth);
   if(id==='wetlands')g.scale.y=Math.max(.001,a.growth*(.7+currentWet*.35));
  }
  if(motion)clock+=dt;work=motion?Math.min(1,work+dt*.62):1;
  for(let i=0;i<workVehicles.length;i++){const g=workVehicles[i];g.visible=!!job;if(job){const a=Math.max(0,Math.min(1,work*1.4-i*.12)),ease=a*a*(3-2*a);g.position.set(27+(job[0]-27)*ease+i*1.5,.08,23+(job[2]-23)*ease);g.rotation.y=Math.atan2(27-job[0],23-job[2]);}}
  for(let i=0;i<workPeople.length;i++){const g=workPeople[i];g.visible=!!job&&work>.27;if(job){const a=Math.max(0,Math.min(1,(work-.27)*1.6));g.position.set(job[0]+(i-1.5)*.65,.06,job[2]+2*(1-a)+.8);g.rotation.y=Math.PI;g.userData.legs.forEach((l,j)=>l.rotation.x=motion&&work<1?Math.sin(clock*12+i+j*Math.PI)*.45:0);}}
  const traffic=target.traffic;
  for(let i=0;i<cars.length;i++){const a=cars[i];if(motion&&traffic>.15)a.t=(a.t+dt*(.024+traffic*.012))%1;const p=a.route.getPointAt(a.t),dir=a.route.getTangentAt(a.t);a.g.position.copy(p);if(a.route===crossRoute&&Math.abs(p.x)<11&&Math.abs(p.z+5)<3)a.g.position.y=1.65;a.g.rotation.y=Math.atan2(-dir.x,-dir.z);a.g.visible=i<Math.max(1,Math.round(traffic*8));}
  for(let i=0;i<people.length;i++){const a=people[i],r=target.evacuating?evacRoute:a.route;if(motion)a.t=(a.t+dt*(target.evacuating?.034:.014))%1;const p=r.getPointAt(a.t),d=r.getTangentAt(a.t);a.g.position.set(p.x+(i%3)*.38,p.y,p.z+.9);a.g.rotation.y=Math.atan2(d.x,d.z);a.g.userData.legs.forEach((l,j)=>l.rotation.x=motion?Math.sin(clock*9+i+j*Math.PI)*.35:0);}
  for(let i=0;i<flowSeeds.length;i++){const [a,b]=flowSeeds[i],z=-48+((a+clock*.025)%1)*96;dummy.position.set(riverX(z)+(b-.5)*(9+currentFlood*4),.11+currentFlood*.18,z);dummy.rotation.set(0,Math.sin(z*.15)*.15,0);dummy.updateMatrix();flow.setMatrixAt(i,dummy.matrix);}flow.instanceMatrix.needsUpdate=true;
  rain.visible=weather>.05&&motion;rain.material.opacity=weather*.65;
  if(rain.visible){for(let i=0;i<count;i++){particles[i*3+1]-=dt*(9+weather*9);particles[i*3]+=.7*dt;if(particles[i*3+1]<0){particles[i*3+1]=35;particles[i*3]=(random()-.5)*100;}}rainGeo.attributes.position.needsUpdate=true;}
  if(village)for(const id of ['mainRoute','mountainRoute','supplies']){const g=effects[id];if(g?.visible){const p=(id==='mountainRoute'?townRoute:crossRoute).getPointAt((clock*.03+.2)%1);g.position.set(p.x,p.y,p.z);}}
 }
 return {apply,tick,snapshot(){return {features:Object.fromEntries(Object.entries(effects).map(([k,g])=>[k,g.visible])),flood:currentFlood,weather,traffic:target?.traffic};}};
}
