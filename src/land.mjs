import * as T from 'three';
import {V,mat,mesh,box,cyl,orb,group,batch,house,tree,vehicle,person,road,bridge,rng} from './models.mjs';
import {riverX,NODES,EDGES,TOWN,CROSS,EVAC,nearestNode,shortestRoute,isBridge,safeRoadPoint} from './river-roads.mjs';
const ramp=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
function ribbon(width,level,color,material){
 const verts=[],idx=[],uv=[];for(let i=0;i<=280;i++){const z=-210+i*1.5,x=riverX(z),a=.24*Math.sin(z*.59),b=.21*Math.cos(z*.47);verts.push(x-width/2+a,level,z,x+width/2+b,level,z);uv.push(0,i/280,1,i/280);if(i<280){const j=i*2;idx.push(j,j+2,j+1,j+1,j+2,j+3);}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();const m=mesh(geo,material||mat(color,{side:T.DoubleSide}));m.castShadow=false;return m;
}
function reshapeRiver(m,width,level){const p=m.geometry.attributes.position;for(let i=0;i<=280;i++){const z=-210+i*1.5,x=riverX(z);p.setXYZ(i*2,x-width/2+.24*Math.sin(z*.59),level,z);p.setXYZ(i*2+1,x+width/2+.21*Math.cos(z*.47),level,z);}p.needsUpdate=true;m.geometry.computeBoundingSphere();}
function terrain(){
 const g=new T.PlaneGeometry(440,440,180,180);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=new Float32Array(p.count*3);const tint=new T.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),dist=Math.abs(x-riverX(z));let y=dist<6.5?-.75*(1-dist/6.5):0;
  if(Math.abs(x)>45)y+=Math.min(32,(Math.abs(x)-45)*.18)*(.65+.35*Math.sin(z*.055));if(Math.abs(z)>45&&dist>14)y+=Math.min(18,(Math.abs(z)-45)*.10);
  p.setY(i,y);tint.set(dist<8?0xb0ab83:(x<0?0x8d9d73:0x9da88a));tint.multiplyScalar(.91+.08*Math.sin(x*.27+z*.31)+.05*Math.cos(x*.8-z*.63));c.set([tint.r,tint.g,tint.b],i*3);
 }
 g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();return mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
}

export function makeLand(scene,theme){
 const random=rng(theme==='village'?31:18),village=theme==='village',staticModels=group(),moving=[],people=[],cars=[],effects={};
 scene.add(terrain(),ribbon(17,-.04,0xbdb89a));
 const pixels=new Uint8Array(128*128*4);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=(y*128+x)*4,a=Math.sin(x*.18+y*.31+Math.sin(x*.1)*2),b=Math.sin(y*.63+x*.037),n=205+Math.round(17*a+9*b);pixels.set([n,n,n,255],i);}const waterTexture=new T.DataTexture(pixels,128,128,T.RGBAFormat);waterTexture.wrapS=waterTexture.wrapT=T.RepeatWrapping;waterTexture.minFilter=T.LinearFilter;waterTexture.magFilter=T.LinearFilter;waterTexture.repeat.set(1.5,14);waterTexture.needsUpdate=true;
 const river=ribbon(12,.12,0x508c93,new T.MeshStandardMaterial({color:0x61919a,map:waterTexture,roughness:.36,metalness:.13,side:T.DoubleSide}));scene.add(river);
 const channel=new T.Shape();for(const [i,p] of [[-16,19],[-11,19],[-6,21],[-2,23],[-2,25],[-6,27],[-12,29],[-18,28]].entries()){const x=p[0]+2,z=24-p[1];if(i===0)channel.moveTo(x,z);else channel.lineTo(x,z);}channel.closePath();const channelGeo=new T.ShapeGeometry(channel);channelGeo.rotateX(-Math.PI/2);const marshWater=mesh(channelGeo,new T.MeshStandardMaterial({color:0x6c9996,roughness:.45,transparent:true,opacity:.7,depthWrite:false,side:T.DoubleSide}),-2,.22,24);marshWater.castShadow=false;marshWater.visible=false;scene.add(marshWater);
 let spread=0;
 // The city is deliberately laid out in legible districts, connected by real roads.
 for(const [a,b] of EDGES){const [x,z]=NODES[a],[xx,zz]=NODES[b];if(a==='-15,-5'&&b==='15,-5')continue;staticModels.add(road(Math.abs(xx-x)?Math.abs(xx-x)-2.9:2.9,Math.abs(zz-z)?Math.abs(zz-z)-2.9:2.9,(x+xx)/2,(z+zz)/2));}
 staticModels.add(bridge());
 for(const [x,z] of Object.values(NODES))staticModels.add(road(2.9,2.9,x,z));
 for(const side of [-1,1]){const a=V(side*11.5,1.64,-5),b=V(side*15,.10,-5),d=b.clone().sub(a),r=box(d.length(),.20,3.2,0x68736c,(a.x+b.x)/2,(a.y+b.y)/2-.1,-5);r.rotation.z=Math.atan2(d.y,d.x)+(side<0?Math.PI:0);staticModels.add(r);}
 for(let z=-24;z<=29;z+=7.2)for(const x of [19,31]){
  if(Math.abs(z+5)<4||Math.abs(z-12)<4||Math.abs(z-23)<4&&x===31)continue;
  const g=house(3.9+random()*.6,4.3,2.7+random()*.6,Math.floor(random()*5));g.position.set(x+(random()-.5)*.8,.05,z);g.rotation.y=random()>.5?Math.PI:0;staticModels.add(g);
 }
 // A civic market, emergency depot, and a working dam have distinct silhouettes.
 staticModels.add(box(10,.12,8,0xbeb39a,29,.12,-10));
 for(let x=25;x<=33;x+=4){const stall=group(x,.12,-9);stall.add(box(2.5,.7,1.5,0x8f765b,0,.4,0),box(.12,2,.12,0x6d6657,-1.05,1,0),box(.12,2,.12,0x6d6657,1.05,1,0),box(2.6,.16,1.8,0xd1a16f,0,2,0));staticModels.add(stall);}
 const civic=house(6.5,5,4,1);civic.position.set(28,0,23);staticModels.add(civic,box(1.4,.34,.07,0xe6e7d4,28,2.9,25.57),box(.34,1.4,.07,0xe6e7d4,28,2.9,25.58));
 const dam=group(0,0,-34);dam.add(box(17,.5,2.8,0x939d93,0,0,0),box(17,1.05,2.4,0x939d93,0,2.85,0));for(const x of [-7.5,-4.5,-1.5,1.5,4.5,7.5])dam.add(box(.48,3.6,2.75,0xc0c3b0,x,1.65,0));for(const x of [-6,-3,0,3,6])dam.add(box(2.44,1.70,.24,0x465d61,x,1.05,1.11));dam.add(box(17.5,.26,2.95,0xbfc2b2,0,3.6,0));staticModels.add(dam);
 // Crop beds, irrigation channels, fences, sheds and forest edges.
 for(let k=0;k<4;k++){const x=-31+(k%2)*10,z=-24+Math.floor(k/2)*15;staticModels.add(box(8,.13,11,0x927b55,x,.06,z));for(let j=0;j<7;j++)staticModels.add(box(.7,.19,10.5,k%2?0xa8aa5e:0x74894f,x-3+j,z===0?.13:.16,z));}
 const barn=house(5.5,6,3.9,0);barn.position.set(-33,0,-7);staticModels.add(barn);
 for(let i=0;i<80;i++){const x=random()>.5?-39-random()*8:43+random()*6,z=-43+random()*86;const t=tree(.75+random()*.65,random()>.35);t.position.set(x,Math.max(0,(Math.abs(x)-41)*.10),z);staticModels.add(t);}
 for(let i=0;i<20;i++){const z=-30+random()*58,x=riverX(z)+9.4+random()*1.6;if(Math.abs(z+5)<4||Math.abs(x-15)<2.1)continue;const t=tree(.55+random()*.4);t.position.set(x,0,z);staticModels.add(t);}
 for(const x of [13,37])for(let z=-30;z<35;z+=10){staticModels.add(cyl(.06,.09,2.2,0x566760,x,1.1,z,6),box(.33,.13,.33,0xe5d4a7,x,2.22,z));}
 // The wetland is visible from the beginning, with irregular pools and a viewing deck.
 const marshBase=group();
 for(const [x,z,rx,rz] of [[-15,21,6.2,8.2],[-24,25,4.1,5.0],[-13,32,3.7,4.2]]){const g=new T.CircleGeometry(1,32);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=1;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),r=1+.12*Math.sin(a*5)+.06*Math.cos(a*9);p.setX(i,p.getX(i)*rx*r);p.setZ(i,p.getZ(i)*rz*r);}p.needsUpdate=true;g.computeVertexNormals();const pool=mesh(g,mat(0x587f76,{roughness:.46}),x,.12,z);pool.castShadow=false;marshBase.add(pool);}
 for(let i=0;i<155;i++){const z=13+random()*25,x=-29+random()*20;if(Math.abs(x-riverX(z))<7.2)continue;const h=.3+Math.round(random()*5)*.12;for(let k=0;k<3;k++){const r=cyl(.018,.055,h,k===1?0x9e9f68:0x657f50,x+(k-1)*.13,h/2,z,5);r.rotation.z=(k-1)*.15;marshBase.add(r);}}
 marshBase.add(box(8,.16,1.6,0xa89875,-27,.66,21),box(3.5,.18,3.4,0xa89875,-23,.67,21));for(let x=-30;x<=-22;x+=2)marshBase.add(box(.15,.65,.15,0x766f5a,x,.32,20.4),box(.15,.65,.15,0x766f5a,x,.32,21.6));
 staticModels.add(marshBase);
 for(let k=0;k<4;k++){const x=-31+(k%2)*10,z=-24+Math.floor(k/2)*15;for(let j=0;j<6;j++)for(let l=0;l<9;l++){if(random()<.17)continue;const plant=orb(.20,k%2?0xb8b467:0x67834e,x-3+j*.97,.26,z-4.6+l*1.05,0);plant.scale.y=1.2;staticModels.add(plant);}for(const sign of [-1,1])for(let j=0;j<=5;j++)staticModels.add(box(.09,.62,.09,0x8b8066,x+sign*4.1,.31,z-5+j*2));}
 for(let i=0;i<220;i++){const x=(random()-.5)*102,z=(random()-.5)*90;if(Math.abs(x-riverX(z))<9||Object.values(NODES).some(([a,b])=>Math.hypot(x-a,z-b)<4))continue;if(x>0&&[15,23,39].some(a=>Math.abs(x-a)<2.4)||x>0&&[-29,-5,12,33].some(b=>Math.abs(z-b)<2.4)||x<0&&([-35,-15].some(a=>Math.abs(x-a)<2.4)||[-29,-5,33].some(b=>Math.abs(z-b)<2.4)))continue;if(x>10&&x<38&&z>-30&&z<33||x<-15&&z<-3&&z>-31||x<0&&z>12&&x>-30)continue;const g=orb(.22+Math.round(random()*3)*.12,i%3?0x7b8b62:0x9b967b,x,.16,z,0);g.scale.set(1.5,.45,1);staticModels.add(g);}
 for(const x of [15,23,39])for(let z=-27;z<33;z+=3.5)if(Math.abs(z+5)>2&&Math.abs(z-12)>2)staticModels.add(box(.075,.015,.9,0xc5bda5,x,.105,z));
 for(const [x,z] of [[39,-29],[39,33],[-35,-29],[-27,33]])staticModels.add(box(3.4,.12,3.5,0x8f8d79,x,.06,z),box(.12,1.7,.12,0x626e64,x+2,.85,z),box(.75,.35,.12,0xd4c6a2,x+2,1.55,z));
 scene.add(batch(staticModels));
 function feature(id,g){g.visible=false;g.userData.growth=0;g.userData.target=0;effects[id]=g;scene.add(g);return g;}
 function addBatch(id,g){return feature(id,batch(g));}
 // Every decision has a corresponding persistent world object or movement change.
 const marsh=group();for(let i=0;i<50;i++){const x=-16-random()*12,z=14+random()*22;for(let j=0;j<3;j++){const reed=cyl(.035,.11,.5+random()*.7,0x849d5c,x+j*.23,.35,z,5);reed.rotation.z=(random()-.5)*.35;marsh.add(reed);}if(i%6===0)marsh.add(orb(.55,0x6b935d,x,.28,z,1));}addBatch('wetlands',marsh);
 const levee=group();for(let z=-27;z<27;z+=3){if(Math.abs(z+5)<3)continue;levee.add(box(1.25,1.05,2.8,0xa89d83,riverX(z)+8,.53,z),box(1.55,.14,2.9,0xc6b99c,riverX(z)+8,1.13,z));}addBatch('levees',levee);
 const high=group();for(let z=-24;z<31;z+=4)high.add(box(1.4,.75,3.65,0xbeb2a0,riverX(z)+9,.44,z));addBatch('reinforce',high);
 const warns=group();for(const [x,z] of [[11,11],[23,12],[39,12],[27,23]]){warns.add(cyl(.09,.12,2.4,0x595f5d,x,1.2,z),orb(.24,mat(0xf3b35d,{emissive:0xd86528,emissiveIntensity:.9}),x,2.5,z,1));}addBatch('warnings',warns);
 const gate=group();for(let x=-6;x<=6;x+=3)gate.add(box(2.34,2.10,.24,0x6b7f7d,x,1.34,-32.48));addBatch('hold',gate);
 const release=group();for(let x=-5;x<=5;x+=2.5)release.add(box(1.7,.15,5,0x8dc6c5,x,.29,-29.4));addBatch('release',release);
 const sched=group();for(let i=0;i<4;i++)sched.add(box(8.3,.03,.35,0x7aaba9,-31+(i%2)*10,.20,-24+Math.floor(i/2)*15));addBatch('schedule',sched);
 const evacuation=group();for(let i=0;i<6;i++)evacuation.add(box(1.45,1.25,1.7,0xe1d6ae,28+(i%3)*2,.7,28+Math.floor(i/3)*2));addBatch('evacuate',evacuation);
 const pumps=group();for(const z of [9,19,27]){pumps.add(box(1.6,.75,1.2,0x6b9090,10,.45,z),cyl(.18,.18,2.4,0x646d68,8.8,.5,z));pumps.children.at(-1).rotation.z=Math.PI/2;}addBatch('pumps',pumps);
 const floodplain=group();{const g=new T.CircleGeometry(1,36);g.rotateX(-Math.PI/2);const a=g.attributes.position;for(let i=1;i<a.count;i++){const t=Math.atan2(a.getZ(i),a.getX(i));a.setX(i,a.getX(i)*7*(1+.1*Math.sin(t*5)));a.setZ(i,a.getZ(i)*10*(1+.1*Math.sin(t*5)));}g.computeVertexNormals();floodplain.add(mesh(g,mat(0x79a5a0,{transparent:true,opacity:.65,depthWrite:false}),-15,.18,24));}addBatch('floodplain',floodplain);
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
 const flow=new T.InstancedMesh(new T.BoxGeometry(.035,.015,.75),mat(0xa6c9c2,{transparent:true,opacity:.25}),85);flow.castShadow=false;scene.add(flow);
 const dummy=new T.Object3D();const flowSeeds=Array.from({length:85},()=>[random(),random()]);
 const townRoute=TOWN,crossRoute=CROSS,evacRoute=EVAC;
 for(let i=0;i<8;i++){const g=vehicle([0xb7a27c,0x8da6a4,0xd1bca0,0x9e7763][i%4],i%3===0);scene.add(g);cars.push({g,t:i/8,route:i%2?townRoute:crossRoute});}
 for(let i=0;i<18;i++){const g=person([0xe0c69c,0x97aeb1,0xb69c86,0x869b76][i%4]);scene.add(g);people.push({g,t:i/18,route:i%2?townRoute:evacRoute});}
 const count=520,particles=new Float32Array(count*3);for(let i=0;i<count;i++){particles[i*3]=(random()-.5)*100;particles[i*3+1]=random()*35;particles[i*3+2]=(random()-.5)*90;}
 const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(particles,3));const rain=new T.Points(rainGeo,new T.PointsMaterial({size:.17,color:0xc6dce0,transparent:true,opacity:.55,depthWrite:false}));scene.add(rain);
 const workVehicles=[vehicle(0xb99560,true),vehicle(0xb4c6b1,true)];const workPeople=Array.from({length:4},()=>person(0xe4ba77));for(const g of [...workVehicles,...workPeople]){g.visible=false;scene.add(g);}
 const jobs={wetlands:[-20,0,22],levees:[9,0,18],warnings:[27,0,23],release:[7,0,-31],hold:[7,0,-31],schedule:[-24,0,-17],evacuate:[17,0,22],pumps:[11,0,19],floodplain:[-16,0,23],marketOpen:[29,0,-9],marketClosed:[23,0,-8],corridors:[23,0,5],reinforce:[10,0,24],absorb:[-17,0,24],community:[27,0,23],rebuild:[34,0,-18],riverbank:[-12,0,17],resilient:[24,0,30],reservoir:[-25,0,-21],electricPumps:[-19,0,-17],ration:[27,0,27],repairBridge:[11,0,-5],generator:[25,0,26],drainage:[9,0,16],mainRoute:[11,0,-5],mountainRoute:[39,0,24],supplies:[27,0,23]};
 let target=null,currentFlood=.45,currentWet=.35,clock=0,weather=.8,work=1,job=null,workRoute=null;
 function apply(v,instant){
  const previous=target?.ids.at(-1);target=v;const id=v.ids.at(-1);if(previous!==id||instant){job=jobs[id]||null;workRoute=job?shortestRoute('23,33',nearestNode(job[0],job[2])):null;work=instant?1:0;}
  for(const [id,g] of Object.entries(effects)){const on=!!v.flags[id];g.userData.target=on?1:0;if(instant){g.userData.growth=on?1:0;g.visible=on;g.scale.y=on?1:.001;}}
  if(instant){currentFlood=v.flood;currentWet=v.wet;weather=v.rain;spread=v.flags.wetlands||v.flags.floodplain||v.flags.absorb?1:0;}
 }
 function dry(x,z){if(!safeRoadPoint(x,z,currentFlood))return false;if(isBridge(x,z))return true;return !(flood.material.opacity>.10&&Math.abs(x-13)<8.5*flood.scale.x+.5&&Math.abs(z-18)<14.5*flood.scale.z+.5);}
 function placeAgent(g,p){g.position.set(p.x,p.y,p.z);g.rotation.y=Math.atan2(-p.dx,-p.dz);}
 function tick(dt,t,motion=true){
  if(!target)return;const speed=motion?1-Math.exp(-dt*2.8):1;
  currentFlood+=(target.flood-currentFlood)*speed;currentWet+=(target.wet-currentWet)*speed;weather+=(target.rain-weather)*speed;
  reshapeRiver(river,10+currentFlood*7,.07+currentFlood*.18);
  const wetTarget=target.flags.wetlands||target.flags.floodplain||target.flags.absorb?1:0;spread+=(wetTarget-spread)*speed;marshWater.visible=spread>.02;marshWater.scale.x=Math.max(.001,spread);marshWater.material.opacity=.5+spread*.2;
  flood.scale.set(Math.max(.12,currentFlood*.8-(target.flags.levees?.27:0)-(target.flags.pumps?.16:0)),1,Math.max(.1,currentFlood));flood.material.opacity=Math.max(0,currentFlood-.33)*.55;
  for(const [id,g] of Object.entries(effects)){
   const a=g.userData; a.growth+=(a.target-a.growth)*speed;g.visible=a.growth>.012;g.scale.y=Math.max(.001,a.growth);
   if(id==='wetlands')g.scale.y=Math.max(.001,a.growth*(.7+currentWet*.35));
  }
  if(motion)clock+=dt;waterTexture.offset.y=clock*.025;work=motion?Math.min(1,work+dt*.62):1;
  for(let i=0;i<workVehicles.length;i++){const g=workVehicles[i];g.visible=!!workRoute;if(workRoute){const p=workRoute.at(Math.max(0,Math.min(1,work*1.1-i*.13)));placeAgent(g,p);g.visible=dry(p.x,p.z);}}
  for(let i=0;i<workPeople.length;i++){const g=workPeople[i];g.visible=!!job&&work>.27;if(job){const p=workRoute.at(Math.max(0,Math.min(1,(work-.27)*1.6-i*.03)));placeAgent(g,p);g.visible=g.visible&&dry(p.x,p.z);g.userData.legs.forEach((l,j)=>l.rotation.x=motion&&work<1?Math.sin(clock*12+i+j*Math.PI)*.45:0);}}
  const traffic=target.traffic;
  for(let i=0;i<cars.length;i++){const a=cars[i];if(motion&&traffic>.15)a.t=(a.t+dt*(.024+traffic*.012))%1;const p=a.route.at(a.t);placeAgent(a.g,p);a.g.visible=i<Math.max(1,Math.round(traffic*8))&&dry(p.x,p.z);}
  for(let i=0;i<people.length;i++){const a=people[i],r=target.evacuating?evacRoute:a.route;if(motion)a.t=(a.t+dt*(target.evacuating?.034:.014))%1;const p=r.at(a.t);placeAgent(a.g,p);a.g.visible=dry(p.x,p.z);a.g.userData.legs.forEach((l,j)=>l.rotation.x=motion?Math.sin(clock*9+i+j*Math.PI)*.35:0);}
  for(let i=0;i<flowSeeds.length;i++){const [a,b]=flowSeeds[i],z=-48+((a+clock*.025)%1)*96;dummy.position.set(riverX(z)+(b-.5)*(9+currentFlood*4),.11+currentFlood*.18,z);dummy.rotation.set(0,Math.sin(z*.15)*.15,0);dummy.scale.set(1,1,.4+b*1.8);dummy.updateMatrix();flow.setMatrixAt(i,dummy.matrix);}flow.instanceMatrix.needsUpdate=true;
  rain.visible=weather>.05&&motion;rain.material.opacity=weather*.65;
  if(rain.visible){for(let i=0;i<count;i++){particles[i*3+1]-=dt*(9+weather*9);particles[i*3]+=.7*dt;if(particles[i*3+1]<0){particles[i*3+1]=35;particles[i*3]=(random()-.5)*100;}}rainGeo.attributes.position.needsUpdate=true;}
  if(village)for(const id of ['mainRoute','mountainRoute','supplies']){const g=effects[id];if(g?.visible){const p=(id==='mountainRoute'?townRoute:crossRoute).at((clock*.03+.2)%1);placeAgent(g,p);g.visible=dry(p.x,p.z);}}
 }
 return {apply,tick,snapshot(){return {features:Object.fromEntries(Object.entries(effects).map(([k,g])=>[k,g.visible])),flood:currentFlood,marshSpread:spread,weather,traffic:target?.traffic,unsafeAgents:[...cars.map(a=>a.g),...workVehicles,...people.map(a=>a.g),...workPeople].filter(g=>g.visible&&!dry(g.position.x,g.position.z)).length};}};
}
