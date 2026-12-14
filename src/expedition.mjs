import * as T from 'three';
import {EXPEDITIONS,terrainHeight} from '../public/expedition-scenes.mjs';
import {box,cyl,orb,group,mesh,mat,batch,house,tree,vehicle,person,stationModule,rng} from './models.mjs';

const TWO_PI=Math.PI*2;
const sand=0xd0b38a, metal=0x75838a, dark=0x3e4d50, cream=0xd6c7ab, red=0xae6752, blue=0x68939f;
const snap=(n,step=.2)=>Math.round(n/step)*step;
const flat=(x,z)=>Math.hypot(x,z);
function groundMesh(theme,s){
 const geometry=new T.PlaneGeometry(116,112,104,100);geometry.rotateX(-Math.PI/2);
 const p=geometry.attributes.position,colors=new Float32Array(p.count*3),base=new T.Color(s.ground),accent=new T.Color(s.accent),tint=new T.Color(),snow=new T.Color(0xe9edef),shore=new T.Color(0xc5b08b);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=terrainHeight(theme,x,z);
  p.setY(i,y);const n=.22+.18*Math.sin(x*.22+z*.18+s.seed)+.13*Math.cos(z*.57-x*.41);
  tint.copy(base).lerp(accent,Math.max(0,Math.min(1,n)));
  if(s.shape==='alpine')tint.lerp(snow,Math.max(0,Math.min(.93,(y-7)/14)));
  if(s.shape==='polar')tint.lerp(snow,.5+.3*Math.sin(x*.11)**2);
  if(s.shape==='islands'&&y<1.6)tint.lerp(shore,.7);
  if(s.shape==='volcano'&&y>12)tint.lerp(accent,.65);
  if(s.shape==='forest'&&x<-12&&z<-9)tint.lerp(new T.Color(0x625749),.35);
  colors.set([tint.r,tint.g,tint.b],i*3);
 }
 p.needsUpdate=true;geometry.setAttribute('color',new T.BufferAttribute(colors,3));geometry.computeVertexNormals();
 const g=mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.96}));g.castShadow=false;return g;
}
function beam(a,b,width,color){
 const delta=new T.Vector3().subVectors(b,a),mid=new T.Vector3().addVectors(a,b).multiplyScalar(.5);
 const m=box(width,delta.length(),width,color,mid.x,mid.y,mid.z);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return m;
}
function waterPlane(s){const g=new T.PlaneGeometry(470,470);g.rotateX(-Math.PI/2);const m=mesh(g,new T.MeshStandardMaterial({color:s.water,roughness:.34,metalness:.12,transparent:true,opacity:.93}),0,0,0);m.castShadow=false;return m;}
function sitePath(theme,s,a,b){
 const len=Math.hypot(b.x-a.x,b.z-a.z),nx=(b.z-a.z)/len,nz=-(b.x-a.x)/len,N=Math.max(8,Math.ceil(len/1.5)),verts=[],indices=[],uv=[],supports=group(),seaward=s.shape==='islands'||s.shape==='volcano';
 const points=[];
 for(let i=0;i<=N;i++){
  const t=i/N,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
  const y0=terrainHeight(theme,x,z),y=seaward?Math.max(1.25,y0+.1):y0+.1;
  points.push(new T.Vector3(x,y,z));
  for(const sign of [-1,1]){
   const px=x+nx*1.05*sign,pz=z+nz*1.05*sign,ground=terrainHeight(theme,px,pz);
   verts.push(px,seaward?Math.max(1.25,ground+.105):ground+.105,pz);uv.push((sign+1)/2,t);
  }
  if(i<N){const k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);}
  if(seaward&&y0<.8&&i%3===0)supports.add(box(.4,Math.max(.4,y-y0),.4,metal,x,(y+y0)/2,z));
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
 // Double-sided because the strip orientation depends on its endpoints.
 const m=mesh(geo,mat(s.road,{side:T.DoubleSide}));m.castShadow=false;
 return {surface:m,supports};
}
function settlementBuilding(s,w=4,d=3.5,h=2.5,index=0){
 if(s.shape==='desert'||s.shape==='cavern'||s.shape==='polar'){
  const g=group(),wall=s.shape==='desert'?0xd6b991:s.shape==='polar'?0xcad8dd:0x9097a0,roof=s.shape==='polar'?0x849fae:s.shape==='desert'?0xaf805b:0x5a6570;
  g.add(box(w,h,d,wall,0,h/2,0),box(w+.25,.22,d+.25,roof,0,h+.11,0),box(.75,1.4,.08,dark,0,.7,d/2+.05));
  for(const x of [-w*.28,w*.28])g.add(box(.72,.65,.1,blue,x,h*.64,d/2+.08));
  if(s.shape==='polar')for(const x of [-w*.34,w*.34])g.add(box(.25,.4,d+.25,metal,x,-.05,0));
  if(s.shape==='cavern')g.add(box(w+.5,.2,.3,0xc9ac72,0,h+.28,d/2));
  if(s.shape==='desert')g.add(box(.65,.6,.65,cream,w*.3,h+.38,-d*.25));
  return g;
 }
 return house(w,d,h,index,s.shape==='islands');
}
function tent(color=cream){const g=group();g.add(box(3.3,.16,2.6,dark,0,.09,0));const r=cyl(0,2.05,2.2,color,0,1.25,0,4);r.rotation.y=Math.PI/4;r.scale.z=.85;g.add(r,box(.8,1,.08,0x827767,0,.65,1.05));return g;}
function mast(h=6){const g=group();for(const x of [-.55,.55])for(const z of [-.55,.55])g.add(beam(new T.Vector3(x,0,z),new T.Vector3(x*.35,h,z*.35),.12,metal));for(let y=1;y<h;y+=1.5)g.add(box(1.15,.12,1.15,metal,0,y,0));g.add(cyl(.06,.1,1.5,cream,0,h+.6,0),orb(.18,mat(0xe2ad55,{emissive:0xc66a32,emissiveIntensity:.6}),0,h+1.3,0));return g;}
function landmark(s,site,index){
 const g=group();
 const addBuilding=(x,z,w,d,h)=>{const b=settlementBuilding(s,w,d,h,index);b.position.set(x,0,z);g.add(b);};
 // Every site is a physical destination, not a pin or a label.
 switch(site.landmark){
  case 'housing':for(let k=0;k<4;k++)addBuilding((k%2-0.5)*4.6,(Math.floor(k/2)-.5)*4.4,3.5,3.2,2.3);break;
  case 'observatory':g.add(box(5,.3,5,metal,0,.15,0),cyl(2,2,2.3,cream,0,1.4,0,16));{const dome=orb(2,0xabbcc0,0,2.55,0,2);dome.scale.y=.6;g.add(dome,mast(4));}break;
  case 'tower':g.add(mast(7));addBuilding(2.4,1.2,3,2.4,2);break;
  case 'power':for(let i=0;i<3;i++)g.add(box(1.25,1.1,2.5,0xc0ac75,-2+i*2,.55,0),cyl(.12,.14,1.7,metal,-2+i*2,1.3,.8));g.add(mast(4));break;
  case 'water':for(let i=0;i<2;i++)g.add(cyl(1.25,1.25,2.3,blue,-1.5+i*3,1.15,-.4,16),cyl(1.35,1.35,.16,metal,-1.5+i*3,2.32,-.4,16));g.add(box(5,.24,.3,metal,0,.5,1.6),box(1.3,.95,1.2,cream,0,.48,2.2));break;
  case 'clinic':addBuilding(0,0,5.6,4.1,2.7);g.add(box(1.4,.22,.13,red,0,2.25,2.12),box(.23,1.3,.13,red,0,2.25,2.12));break;
  case 'shelter':for(const x of [-2,2]){const t=tent(s.shape==='polar'?0xc7d8df:cream);t.position.x=x;g.add(t);}g.add(box(1.2,.75,.8,0x9f8869,0,.38,2));break;
  case 'module':{const m=stationModule(7,1.8,0xb6c4c6);m.position.y=2;g.add(m,box(8,.35,3.8,metal,0,.3,0));break;}
  case 'depot':addBuilding(0,-1.1,6,3.5,2.6);for(let j=0;j<5;j++)g.add(box(.85,.65,.85,0xaa8c60,-2+j,.34,1.8));break;
  case 'harbor':addBuilding(0,-1.5,5.7,3.1,2.5);g.add(box(6,.35,2.5,0x9d8f75,0,.17,1.3));for(let j=0;j<5;j++)g.add(cyl(.12,.16,.65,metal,-2+j,.32,2.5,8));break;
  case 'crossing':g.add(box(7,.24,3.2,s.road,0,.2,0));for(let i=-3;i<=3;i+=2)for(const z of [-1.5,1.5])g.add(box(.14,1,.14,cream,i,.65,z));break;
  case 'runway':g.add(box(7,.13,5,s.road,0,.08,0));for(let j=-3;j<=3;j+=2)g.add(box(.12,.06,1.1,cream,j,.18,0));g.add(mast(3));break;
  case 'farm':g.add(box(7,.15,5,0x8e7454,0,.08,0));for(let x=-3;x<=3;x+=.8)g.add(box(.25,.24,4.6,0x8f9b60,x,.26,0));break;
  case 'forest':for(let k=0;k<7;k++){const t=tree(.7+(k%3)*.2,s.shape!=='islands');const a=k*TWO_PI/7;t.position.set(Math.cos(a)*2.6,0,Math.sin(a)*2.6);g.add(t);}break;
  default:addBuilding(0,0,4.8,3.8,2.6);
 }
 g.add(box(.7,.4,.7,0xa28e72,-3,.2,2.4),cyl(.05,.08,1.8,dark,3,.9,2.3,7),box(.3,.12,.3,cream,3,1.86,2.3));
 return g;
}
function response(kind,profile){
 const g=group();
 switch(kind){
  case 'signal':g.add(mast(4.5));break;
  case 'repair':for(const x of [-1.4,1.4])for(const z of [-1,1])g.add(box(.14,3,.14,0xd3b77a,x,1.5,z));g.add(box(3.1,.16,.2,0xd3b77a,0,2.75,1),box(3.1,.16,.2,0xd3b77a,0,2.75,-1),box(1.5,.7,1.2,metal,0,.35,0));break;
  case 'supply':for(let i=0;i<6;i++)g.add(box(.75,.55,.7,i%2?0xbd9f73:0x9e835f,(i%3-1)*.8,.3+Math.floor(i/3)*.48,0));break;
  case 'evacuate':case 'transport':{const v=vehicle(kind==='evacuate'?0xb6c2b3:0xc1a16e,true);g.add(v);if(kind==='evacuate')for(let k=0;k<3;k++){const p=person(cream);p.position.set(1.1+k*.4,0,.8);g.add(p);}break;}
  case 'route':for(let i=0;i<5;i++)g.add(box(.12,.05,.75,cream,(i-2)*.65,.08,0),box(.09,.75,.09,red,(i-2)*.65,.38,1.05));break;
  case 'barrier':for(let i=0;i<4;i++)g.add(box(.72,.55,.65,0xb8a78d,(i-1.5)*.75,.28,0),box(.67,.1,.72,red,(i-1.5)*.75,.6,0));break;
  case 'power':for(let i=0;i<2;i++)g.add(box(1.4,.95,1.1,0xc8aa66,(i-.5)*1.6,.48,0),cyl(.11,.11,.45,dark,(i-.5)*1.6,1.02,0));break;
  case 'water':for(let i=0;i<3;i++)g.add(cyl(.52,.52,1.4,blue,(i-1)*1.16,.7,0,12),cyl(.57,.57,.12,metal,(i-1)*1.16,1.4,0,12));break;
  case 'medical':{const t=tent(0xe0ded0);g.add(t,box(.88,.14,.08,red,0,1.2,1.1),box(.15,.86,.08,red,0,1.2,1.1));break;}
  case 'shelter':g.add(tent(profile.shape==='polar'?0xd4e2e6:cream));break;
  case 'hazard':for(let i=0;i<6;i++){const b=box(.5+(i%3)*.2,.3,.6,0x756058,(i-2.5)*.4,.2,Math.sin(i)*.5);b.rotation.y=i*.8;g.add(b);}g.add(orb(.8,0x5c5b56,0,.4,0));break;
  default:g.add(box(1,.5,1,cream,0,.25,0));
 }
 return g;
}
export function makeExpedition(scene,theme){
 const s=EXPEDITIONS[theme],random=rng(s.seed),base=group(),features={},all=s.effects.flat(),sites=new Map(s.sites.map(p=>[p.id,p]));
 const ground=groundMesh(theme,s);scene.add(ground);
 if(s.shape!=='volcano'&&s.shape!=='islands'){const g=new T.PlaneGeometry(470,470,1,1);g.rotateX(-Math.PI/2);const outskirts=mesh(g,new T.MeshStandardMaterial({color:s.ground,roughness:1}),0,-2.6,0);outskirts.castShadow=false;scene.add(outskirts);}
 const sea=s.shape==='volcano'||s.shape==='islands'?waterPlane(s):null;if(sea)scene.add(sea);
 let detailCount=0;
 // Distinct topology, connections, and locally authored buildings.
 const connected=[s.sites[0]],remaining=s.sites.slice(1);
 while(remaining.length){let best=Infinity,from,to,index;for(const a of connected)remaining.forEach((b,i)=>{const d=Math.hypot(b.x-a.x,b.z-a.z);if(d<best){best=d;from=a;to=b;index=i;}});const road=sitePath(theme,s,from,to);scene.add(road.surface);base.add(road.supports);connected.push(to);remaining.splice(index,1);}
 for(let i=0;i<s.sites.length;i++){const p=s.sites[i],g=landmark(s,p,i);g.position.set(p.x,terrainHeight(theme,p.x,p.z),p.z);base.add(g);detailCount++;}
 // Scatter detailed props only on dry ground, clear of decision destinations.
 const wooded=s.shape==='forest'||s.shape==='alpine'||s.shape==='islands'||s.shape==='volcano';
 const minDetail=s.shape==='forest'?380:s.shape==='alpine'?280:220;
 for(let i=0,tries=0;i<minDetail&&tries<minDetail*8;tries++){
  const x=(random()-.5)*108,z=(random()-.5)*103,y=terrainHeight(theme,x,z);
  if((sea&&y<.65)||s.sites.some(p=>Math.hypot(x-p.x,z-p.z)<6.8))continue;
  const size=snap(.45+random()*.75),g=group(x,y,z),r=random();
  if(wooded&&r<.68&&!(s.shape==='volcano'&&y>13)&&!(s.shape==='alpine'&&y>14)){
   g.add(tree(size,s.shape==='forest'||s.shape==='alpine'));
  }else if(s.shape==='polar'){
   const o=orb(size,s.ground,0,size*.24,0,1);o.scale.set(1.6,.4,1.1);g.add(o);
  }else if(s.shape==='desert'){
   if(r<.65){const o=orb(size,s.accent,0,size*.38,0,1);o.scale.set(1.8,.65,1.25);g.add(o);}else g.add(cyl(.06,.16,.85,0x7e8660,0,.42,0,7),orb(.23,0x859b66,0,.7,0,1));
  }else if(s.shape==='cavern'){
   g.add(cyl(.08,size*.7,size*3.2,s.accent,0,size*1.6,0,7));
   if(r>.5)g.add(orb(size*.65,0x77717f,.7,.2,0,0));
  }else{
   const o=orb(size*.6,s.accent,0,size*.25,0,1);o.scale.set(1.4,.65,1);g.add(o);if(r>.55)for(let k=0;k<3;k++)g.add(cyl(.02,.07,.28,0x859164,(k-1)*.16,.14,0,5));
  }
  g.rotation.y=random()*TWO_PI;base.add(g);detailCount++;i++;
 }
 // Unique geographic landmarks give each overview its own silhouette.
 if(s.shape==='volcano'){const crater=orb(2.6,0x392e2d,0,terrainHeight(theme,0,-13)+.2,-13,2);crater.scale.set(1.6,.12,1.2);base.add(crater);for(let k=0;k<8;k++){const a=k*TWO_PI/8;const x=Math.cos(a)*4,z=-13+Math.sin(a)*4;base.add(orb(.55,0xa66d43,x,terrainHeight(theme,x,z)+.14,z,0));}}
 if(s.shape==='polar'){for(let k=0;k<6;k++){const x=-42+k*3.8,z=-5+Math.sin(k)*2;const o=orb(1.2,0x87b5cc,x,terrainHeight(theme,x,z)+.18,z,1);o.scale.set(1.8,.25,.55);base.add(o);}}
 if(s.shape==='desert'){for(let k=0;k<8;k++){const x=44+Math.sin(k)*4,z=-29+k*6;const o=orb(1.8,0x986746,x,terrainHeight(theme,x,z)+.7,z,1);o.scale.set(1.7,1.1,.8);base.add(o);}}
 if(s.shape==='alpine'){for(const side of [-1,1])for(let k=0;k<9;k++){const x=side*(43+random()*6),z=-45+k*10;const o=cyl(0,3.2,8,0xcbd2d3,x,terrainHeight(theme,x,z)+3.7,z,5);base.add(o);}}
 if(s.shape==='cavern'){for(let k=0;k<10;k++){const a=k*TWO_PI/10,x=Math.cos(a)*44,z=Math.sin(a)*40,h=4+random()*5;base.add(cyl(.7,2.2,h,0x5c5865,x,terrainHeight(theme,x,z)+h/2,z,6));}}
 scene.add(batch(base));
 const particles=250,positions=new Float32Array(particles*3),seeds=[];
 for(let i=0;i<particles;i++){seeds.push([random(),random(),random()]);positions.set([(random()-.5)*95,random()*45,(random()-.5)*90],i*3);}
 const weatherGeo=new T.BufferGeometry();weatherGeo.setAttribute('position',new T.BufferAttribute(positions,3));
 const color=s.weather==='snow'?0xf1f5f5:s.weather==='rain'?0xc3d9df:s.weather==='ash'?0x776e6b:0xc2a17d;
 const weather=new T.Points(weatherGeo,new T.PointsMaterial({color,size:s.weather==='snow'?.24:.18,transparent:true,opacity:.4,depthWrite:false}));scene.add(weather);
 let target=null,clock=0,currentWeather=.2,currentWater=0;
 function apply(v,instant){
  target=v;
  for(const e of all){
   const on=!!v.flags[e.id];
   if(on&&!features[e.id]){
    const site=sites.get(e.site),g=response(e.kind,s);
    // Responses occupy a dry staging pad adjacent to their original location.
    const options=[[3.9,3.5],[-3.9,3.5],[3.9,-3.5],[-3.9,-3.5]];
    const [dx,dz]=options.find(([a,b])=>!sea||terrainHeight(theme,site.x+a,site.z+b)>1.2)||[0,0];
    const x=site.x+dx,z=site.z+dz;
    g.position.set(x,Math.max(sea?1.25:-Infinity,terrainHeight(theme,x,z))+.06,z);
    g.userData.growth=0;g.userData.target=1;g.visible=false;scene.add(g);features[e.id]=g;
   }
   const g=features[e.id];if(!g)continue;g.userData.target=on?1:0;
   if(instant){g.userData.growth=on?1:0;g.visible=on;g.scale.y=on?1:.001;}
  }
  if(instant){currentWeather=v.rain;currentWater=s.shape==='islands'?v.flood*.65:0;}
 }
 function tick(dt,t,motion=true){
  if(!target)return;
  const ease=motion?1-Math.exp(-dt*2.8):1;currentWeather+=(target.rain-currentWeather)*ease;currentWater+=((s.shape==='islands'?target.flood*.65:0)-currentWater)*ease;
  if(sea)sea.position.y=currentWater;
  for(const g of Object.values(features)){g.userData.growth+=(g.userData.target-g.userData.growth)*ease;g.visible=g.userData.growth>.015;g.scale.y=Math.max(.001,g.userData.growth);}
  if(motion)clock+=dt;
  weather.visible=motion&&currentWeather>.08;weather.material.opacity=Math.min(.66,.13+currentWeather*.5);
  if(weather.visible){for(let i=0;i<particles;i++){const [a,b,c]=seeds[i];const y=(a*45+clock*(s.weather==='rain'?-15:s.weather==='snow'?-2.8:-1.4))%45;positions.set([((b*100+clock*(s.weather==='dust'?8:2))%100)-50,(y+45)%45, c*100-50],i*3);}weatherGeo.attributes.position.needsUpdate=true;}
 }
 return {apply,tick,snapshot(){return {terrainShape:s.shape,siteCount:s.sites.length,detailCount,features:Object.fromEntries(all.map(e=>[e.id,!!features[e.id]?.visible])),weather:currentWeather,waterLevel:currentWater};}};
}
