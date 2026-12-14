import * as T from 'three';
import {box,cyl,orb,group,mesh,mat,batch,house,tree,vehicle,rng} from './models.mjs';
const landY=(x,z)=>Math.max(0,Math.abs(x)-36)*.15+Math.max(0,Math.abs(z)-35)*.11;
function windmill(){
 const g=group();g.add(cyl(1.65,2.15,5,0xd6c3a1,0,2.5,0,12),cyl(0,2,1.6,0x8d5d43,0,5.8,0,12),box(.8,1.5,.1,0x645c49,0,.75,1.93));
 const rotor=group(0,4.3,1.8);for(let i=0;i<4;i++){const arm=group();arm.rotation.z=i*Math.PI/2;arm.add(box(.15,3.3,.15,0x82674f,0,1.65,0),box(.8,2.1,.1,0xe6d7b7,.35,2.05,.02));rotor.add(arm);}g.add(rotor);return {g,rotor};
}
export function makeMillbrook(scene){
 const r=rng(714),base=group(),features={};
 const plane=new T.PlaneGeometry(240,240,100,100);plane.rotateX(-Math.PI/2);const p=plane.attributes.position,colors=new Float32Array(p.count*3),a=new T.Color(0xa7ae78),b=new T.Color(0xc8ba85),c=new T.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,landY(x,z));c.copy(a).lerp(b,.3+.25*Math.sin(x*.16+z*.14)+.15*Math.cos(x*.41-z*.33));colors.set([c.r,c.g,c.b],i*3);}plane.setAttribute('color',new T.BufferAttribute(colors,3));plane.computeVertexNormals();scene.add(mesh(plane,new T.MeshStandardMaterial({vertexColors:true,roughness:1})));
 const lake=new T.CircleGeometry(1,48);lake.rotateX(-Math.PI/2);lake.scale(10,1,7);const pond=mesh(lake,mat(0x789e9d,{roughness:.35}),-22,.08,-30);scene.add(pond);
 // The small agricultural hamlet is laid out around a mill and a single creek.
 const creek=box(4,.04,73,0x719c9d,0,.07,0);base.add(creek,box(9,.3,4.2,0x9c8a6a,0,.25,4),box(65,.09,2.5,0xb7a489,0,.07,4),box(2.4,.09,56,0xb7a489,-13,.07,-9),box(2.4,.09,34,0xb7a489,20,.07,3));
 for(let k=0;k<4;k++){const x=-30+(k%2)*10,z=-15+Math.floor(k/2)*12;base.add(box(8.8,.1,9.5,0x9e784e,x,.06,z));for(let j=0;j<8;j++)for(let l=0;l<8;l++){if(r()<.12)continue;const o=orb(.2,k%2?0xc6b454:0x80954f,x-3.7+j,z===0?.25:.25,z-3.6+l);o.scale.y=1.6;base.add(o);}}
 for(const [x,z] of [[-9,13],[-8,20],[10,-12],[10,-5],[26,0],[28,18]]){const h=house(4.2,3.7,2.6,1);h.position.set(x,0,z);base.add(h);}
 const hospital=house(6,4.6,3.3,2);hospital.position.set(22,0,13);base.add(hospital,box(1.1,.2,.1,0xa96049,22,2.7,15.36),box(.2,1.1,.1,0xa96049,22,2.7,15.36));
 for(let i=0;i<100;i++){const x=(r()-.5)*94,z=(r()-.5)*85;if(Math.abs(x)<5||Math.abs(z-4)<3||Math.abs(x+13)<2||Math.abs(x-20)<2||x<-15&&x>-36&&z>-25&&z<10||Math.hypot(x+22,z+30)<13||Math.hypot(x+20,z+10)<8||Math.hypot(x-22,z-13)<8)continue;const t=tree(.6+Math.round(r()*4)*.2,i%3===0);t.position.set(x,landY(x,z),z);base.add(t);}
 scene.add(batch(base));const {g:mill,rotor}=windmill();mill.position.set(-12,0,-10);scene.add(mill);
 function feat(id,g,x,z){g.position.set(x,.12,z);g.visible=false;g.userData.amount=0;scene.add(g);features[id]=g;}
 const water=group();for(let i=0;i<6;i++)water.add(box(.3,.04,7,0x89b3b1,-3+i*1.1,.1,0));feat('reservoir',water,-25,-15);
 const pump=group();pump.add(box(1.5,1.1,1.4,0x78928a,0,.55,0),box(5,.15,.16,0x7fa9a8,-2,.25,0));feat('electricPumps',pump,-18,-10);
 const ration=group();for(let i=0;i<4;i++)ration.add(cyl(.35,.4,.8,0x8b9d9d,i*.8,.4,0));feat('ration',ration,-9,10);
 const repair=group();repair.add(box(8.5,.13,.8,0xd2b48a,0,.31,0));feat('repairBridge',repair,0,4);
 const gen=group();gen.add(box(1.9,1.1,1.3,0xc4a56d,0,.55,0),cyl(.1,.1,1.7,0x7b7568,.5,.85,0));feat('generator',gen,25,10);
 const drain=group();drain.add(box(.28,.08,8,0x8fb0a3,0,.09,0));feat('drainage',drain,-2,14);
 for(const [id,x,z] of [['mainRoute',8,4],['mountainRoute',20,-9],['supplies',20,10]])feat(id,vehicle(id==='supplies'?0xc1a46e:0x84988a,true),x,z);
 let v=null,clock=0;
 return {apply(next,instant){v=next;for(const [id,g] of Object.entries(features)){g.userData.target=next.flags[id]?1:0;if(instant){g.userData.amount=g.userData.target;g.visible=!!g.userData.target;g.scale.y=g.visible?1:.001;}}},tick(dt,t,motion){if(motion){clock+=dt;rotor.rotation.z=clock*.36;}const k=motion?1-Math.exp(-dt*3):1;for(const g of Object.values(features)){g.userData.amount+=(g.userData.target-g.userData.amount)*k;g.visible=g.userData.amount>.015;g.scale.y=Math.max(.001,g.userData.amount);}},snapshot(){return {terrainShape:'millbrook',features:Object.fromEntries(Object.entries(features).map(([id,g])=>[id,g.visible]))};}};
}
