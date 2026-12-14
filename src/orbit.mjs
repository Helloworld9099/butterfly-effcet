import * as T from 'three';
import {V,mat,mesh,box,cyl,orb,group,batch,stationModule,person,rng} from './models.mjs';
export function makeOrbit(scene){
 const random=rng(49),body=group(),effects={},crew=[],glow=mat(0x79b5bb,{emissive:0x458f9b,emissiveIntensity:.6});
 body.add(stationModule(18,2.0,0xc0c8c2));
 for(const [x,c] of [[-15,0x94b5aa],[15,0xc0c0b3]]){const g=stationModule(9,2.45,c);g.position.x=x;body.add(g);}
 const habitat=stationModule(9,2.7,0xb3c5c7,'z');habitat.position.z=10;body.add(habitat);
 const dock=stationModule(6,1.55,0x85989f,'z');dock.position.z=-8;body.add(dock);
 for(const x of [-7,7]){body.add(box(.4,.4,38,0xa9b5b6,x,0,0));for(const side of [-1,1]){const z=side*13;for(let j=0;j<5;j++)for(let i=0;i<4;i++)body.add(box(1.05,.12,1.45,(i+j)%2?0x416a92:0x35577e,x+(i-1.5)*1.1,.2,z+(j-2)*1.5));body.add(box(5,.13,.12,0x95abb2,x,.3,z-3.9),box(5,.13,.12,0x95abb2,x,.3,z+3.9));}}
 for(let x=-18;x<=18;x+=3)body.add(box(.4,.25,.4,glow,x,2.48,0));
 for(const x of [-12,-15,-18]){body.add(box(1.8,.12,2.0,0x93b69a,x,2.1,0),box(.08,.45,2.0,0xc9dcce,x,2.35,0));}
 const antenna=cyl(.03,.12,2.8,0xc7d2d0,0,3.4,-7);body.add(antenna);const dish=cyl(1.2,.22,.42,0xbccdcf,0,4.8,-7);body.add(dish);
 scene.add(batch(body));
 const earth=orb(47,0x396f89,0,-61,-28,4);earth.castShadow=false;const p=earth.geometry.clone();const pos=p.attributes.position,cols=new Float32Array(pos.count*3),c=new T.Color();for(let i=0;i<pos.count;i++){let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);c.set(Math.sin(x*.18)*Math.cos(z*.19)+Math.sin(y*.28+x*.12)>.8?0x6d967b:0x376c8c);cols.set([c.r,c.g,c.b],i*3);}p.setAttribute('color',new T.BufferAttribute(cols,3));earth.geometry=p;earth.material=new T.MeshStandardMaterial({vertexColors:true,roughness:1});scene.add(earth);
 const stars=new Float32Array(900);for(let i=0;i<300;i++){const a=random()*Math.PI*2,b=Math.acos(2*random()-1),r=220;stars.set([r*Math.sin(b)*Math.cos(a),r*Math.cos(b),r*Math.sin(b)*Math.sin(a)],i*3);}const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(stars,3));scene.add(new T.Points(sg,new T.PointsMaterial({color:0xd4e5e6,size:.7,sizeAttenuation:false})));
 function feature(id,g){g.visible=false;g.userData.amount=0;effects[id]=g;scene.add(g);return g;}
 const seal=group(-15,0,0);seal.add(box(7,.15,4.9,0xa5aeb1,0,2.4,0),box(.17,.15,5,0xc38b5b,0,2.52,0));feature('seal',seal);
 const eng=person(0xdfd8bb,true);feature('engineer',eng);
 const oxygen=group(0,3,11);for(let i=0;i<4;i++)oxygen.add(cyl(.32,.32,1.4,0x91b3ba,i*.8,0,0));feature('oxygen',oxygen);
 for(const [id,x,z,color] of [['dim',0,11,0x33464e],['cells',7,-8,0xd0ab6a],['labOff',15,0,0x3e5058],['coolant',15,0,0x6aa8b0],['labShutdown',15,0,0x556b75],['telemetry',0,-7,0x91c1c1]]){const g=group(x,2.7,z);g.add(box(3,.24,1.9,color));feature(id,g);}
 const beacon=group(0,4.9,-7);beacon.add(orb(.27,mat(0xe7c67e,{emissive:0xeb983e,emissiveIntensity:1.4})));feature('signal',beacon);
 const listen=group(0,4.7,-7);listen.add(cyl(.05,.08,2.4,0x8fa9ae));feature('listen',listen);
 const relay=group(0,0,-22);relay.add(box(1.2,.8,1.2,0xc4d1cb),box(3.6,.15,.75,0x537c9d));feature('relay',relay);
 feature('volunteers',person(0xc2d7d0,true));
 for(const id of ['lifeboats','holdOrbit','dock','stabilize','transfer']){const g=group(0,0,-26);g.add(stationModule(id==='dock'?6:3.5,1.0,id==='lifeboats'?0xcfa36a:0xe0ded2,'z'),box(2.8,.14,.5,0x557d9a,0,0,0));feature(id,g);}
 const gasGeo=new T.BufferGeometry(),gas=new Float32Array(120*3);gasGeo.setAttribute('position',new T.BufferAttribute(gas,3));const leak=new T.Points(gasGeo,new T.PointsMaterial({color:0xd6e6dc,size:.19,transparent:true,opacity:.55,depthWrite:false}));scene.add(leak);
 for(let i=0;i<6;i++){const p=person([0xe1e0d5,0xbecfd2,0xc6c2a6][i%3],true);scene.add(p);crew.push(p);}
 let target=null,clock=0,light=.7;
 function apply(v,instant){target=v;for(const [id,g] of Object.entries(effects)){g.userData.target=v.flags[id]?1:0;if(instant){g.userData.amount=g.userData.target;g.visible=!!g.userData.target;}}if(instant)light=v.light;}
 function tick(dt,t,motion=true){if(!target)return;const s=motion?1-Math.exp(-dt*1.8):1;if(motion)clock+=dt;light+=(target.light-light)*s;glow.emissiveIntensity=.15+light;
  for(const [id,g] of Object.entries(effects)){g.userData.amount+=(g.userData.target-g.userData.amount)*s;const a=g.userData.amount;g.visible=a>.01;g.scale.setScalar(Math.max(.01,a));
   if(id==='engineer')g.position.set(-4-10*a,2.6,1.4);
   if(id==='volunteers')g.position.set(4+10*a,2.7,1.6);
   if(id==='dock'||id==='transfer'||id==='stabilize'||id==='lifeboats'||id==='holdOrbit')g.position.z=-37+a*(id==='dock'||id==='transfer'?24:12);
   if(id==='relay')g.position.set(7*Math.sin(clock*.16),2,-23-a*5);
  }
  leak.visible=motion&&!target.flags.seal&&!target.flags.engineer;for(let i=0;i<120;i++){const k=(i/120+clock*.37)%1;gas.set([-15+Math.sin(i*1.7)*k*.6,2.1+k*4,2+k*4],i*3);}gasGeo.attributes.position.needsUpdate=true;
  for(let i=0;i<crew.length;i++){const g=crew[i],phase=clock*.1+i*1.1;g.position.set(Math.sin(phase)*7,2.25,Math.cos(phase)*1.15);g.rotation.y=phase;g.userData.legs.forEach((l,j)=>l.rotation.x=motion?Math.sin(clock*8+j*Math.PI+i)*.3:0);}
 }
 return {apply,tick,snapshot(){return {features:Object.fromEntries(Object.entries(effects).map(([k,g])=>[k,g.visible])),light};}};
}
